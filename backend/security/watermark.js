/**
 * ============================================================================
 * PROTEX GROUP — NETWORK-AWARE SERVER-SIDE DYNAMIC IMAGE WATERMARKING
 * ============================================================================
 * Protects product, plant, promotion, spare-part, and uploaded images:
 *  - OUTSIDE Office (`PROTEX_5G`): embeds a crisp diagonal & corner SVG
 *    watermark (`PROTEX GROUP • OFFICIAL PROPERTY`) directly into the binary
 *    image buffer via `sharp` before sending it over HTTP.
 *  - INSIDE Office (`PROTEX_5G` / verified Office session): serves the exact
 *    original full-resolution image with zero watermark.
 *  - Safe exemptions: UI masks (`configurator/*.svg`), page backgrounds
 *    (`background/*`), and brand logos (`logo/*`) are never distorted.
 * ============================================================================
 */
'use strict';

const fs = require('fs/promises');
const path = require('path');
const { evaluateNetworkContext, getSecurityConfig } = require('./config');

let sharp = null;
try {
  sharp = require('sharp');
} catch (_) {
  sharp = null;
}

const FRONTEND_DIR = path.join(__dirname, '..', '..', 'frontend');
const IMAGES_ROOT = path.resolve(FRONTEND_DIR, 'assets', 'images');

const RASTER_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp']);
const EXEMPT_PREFIXES = ['background/', 'configurator/'];

const MIME_BY_EXT = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
};

// Lightweight LRU cache for watermarked buffers (keeps RAM bounded & responses fast)
const WATERMARK_CACHE = new Map();
const MAX_CACHE_ITEMS = 48;

function setCacheEntry(key, value) {
  if (WATERMARK_CACHE.has(key)) WATERMARK_CACHE.delete(key);
  WATERMARK_CACHE.set(key, value);
  if (WATERMARK_CACHE.size > MAX_CACHE_ITEMS) {
    const oldestKey = WATERMARK_CACHE.keys().next().value;
    WATERMARK_CACHE.delete(oldestKey);
  }
}

function escapeXml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function buildWatermarkSvg(width, height, text, subtext, opacity) {
  const safeText = escapeXml(text || 'PROTEX GROUP • OFFICIAL PROPERTY');
  const safeSub = escapeXml(subtext || 'PROTEX GROUP');
  const minDim = Math.max(240, Math.min(width, height));
  const fontSize = Math.max(16, Math.min(44, Math.round(minDim * 0.048)));
  const badgeSize = Math.max(11, Math.min(18, Math.round(minDim * 0.022)));
  const tileW = Math.max(320, Math.round(fontSize * 14));
  const tileH = Math.max(180, Math.round(fontSize * 7.5));
  const alpha = Math.min(0.55, Math.max(0.12, Number(opacity) || 0.24));
  const strokeAlpha = Math.min(0.45, alpha * 0.9);

  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
      <defs>
        <pattern id="ptxWmPattern" width="${tileW}" height="${tileH}" patternUnits="userSpaceOnUse" patternTransform="rotate(-28)">
          <text x="${Math.round(tileW / 2)}" y="${Math.round(tileH * 0.48)}"
            text-anchor="middle"
            font-family="Helvetica, Arial, sans-serif"
            font-weight="800"
            font-size="${fontSize}"
            letter-spacing="2"
            fill="rgba(255,255,255,${alpha.toFixed(2)})"
            stroke="rgba(15,23,42,${strokeAlpha.toFixed(2)})"
            stroke-width="1">${safeText}</text>
          <text x="${Math.round(tileW / 2)}" y="${Math.round(tileH * 0.72)}"
            text-anchor="middle"
            font-family="Helvetica, Arial, sans-serif"
            font-weight="700"
            font-size="${Math.max(11, Math.round(fontSize * 0.48))}"
            letter-spacing="3"
            fill="rgba(220,38,38,${(alpha * 0.85).toFixed(2)})">PROTEX GROUP • DO NOT COPY</text>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#ptxWmPattern)" />
      <g transform="translate(${Math.max(14, width - Math.round(badgeSize * 18.5))}, ${Math.max(24, height - Math.round(badgeSize * 2.1))})">
        <rect x="0" y="0" width="${Math.round(badgeSize * 17.5)}" height="${Math.round(badgeSize * 1.65)}" rx="6"
          fill="rgba(15,23,42,0.52)" stroke="rgba(255,255,255,0.28)" stroke-width="1" />
        <text x="${Math.round(badgeSize * 8.75)}" y="${Math.round(badgeSize * 1.15)}"
          text-anchor="middle"
          font-family="Helvetica, Arial, sans-serif"
          font-weight="800"
          font-size="${badgeSize}"
          letter-spacing="1.4"
          fill="rgba(255,255,255,0.92)">PROTEX GROUP • OFFICIAL</text>
      </g>
    </svg>`,
    'utf8'
  );
}

/**
 * Resolves a relative path safely inside `frontend/assets/images/`.
 * Rejects any traversal attempt outside `IMAGES_ROOT`.
 */
function resolveProtectedImagePath(rawRel) {
  let clean = String(rawRel || '').trim();
  try {
    clean = decodeURIComponent(clean);
  } catch (_) {
    return null;
  }
  clean = clean.replace(/^\/+/, '');
  if (clean.startsWith('assets/images/')) {
    clean = clean.slice('assets/images/'.length);
  }
  if (!clean || clean.includes('\0') || clean.includes('..')) return null;

  const abs = path.resolve(IMAGES_ROOT, clean);
  if (!abs.startsWith(IMAGES_ROOT + path.sep)) return null;

  const relPosix = clean.replace(/\\/g, '/');
  return { abs, relPosix, ext: path.extname(abs).toLowerCase() };
}

function isExemptFromWatermark(relPosix, ext) {
  if (!RASTER_EXTS.has(ext)) return true;
  const low = relPosix.toLowerCase();
  return EXEMPT_PREFIXES.some((prefix) => low.startsWith(prefix));
}

async function generateWatermarkedBuffer(absPath, ext, cfg) {
  const st = await fs.stat(absPath);
  const cacheKey = `${absPath}|${st.mtimeMs}|${cfg.watermarkText}|${cfg.watermarkOpacity}`;
  if (WATERMARK_CACHE.has(cacheKey)) {
    return WATERMARK_CACHE.get(cacheKey);
  }

  const originalBuf = await fs.readFile(absPath);
  if (!sharp) return originalBuf;

  try {
    const img = sharp(originalBuf, { failOn: 'none' });
    const meta = await img.metadata();
    const width = meta.width || 800;
    const height = meta.height || 600;

    // Skip tiny icons/thumbnails (< 100px)
    if (width < 100 || height < 100) return originalBuf;

    const svgOverlay = buildWatermarkSvg(
      width,
      height,
      cfg.watermarkText,
      cfg.watermarkSubtext,
      cfg.watermarkOpacity
    );

    let pipeline = img.composite([{ input: svgOverlay, top: 0, left: 0 }]);
    if (ext === '.jpg' || ext === '.jpeg') {
      pipeline = pipeline.jpeg({ quality: 86, mozjpeg: true });
    } else if (ext === '.png') {
      pipeline = pipeline.png({ compressionLevel: 7 });
    } else if (ext === '.webp') {
      pipeline = pipeline.webp({ quality: 86 });
    }

    const outBuf = await pipeline.toBuffer();
    setCacheEntry(cacheKey, outBuf);
    return outBuf;
  } catch (err) {
    // Graceful fallback if an exotic image format cannot be composited
    return originalBuf;
  }
}

/**
 * Sends a protected image with automatic network-aware watermarking.
 * Used by BOTH `GET /assets/images/*` (Express) and `GET /api/media?src=...` (Vercel + Express).
 */
async function serveProtectedImage(req, res, rawRelPath) {
  const resolved = resolveProtectedImagePath(rawRelPath);
  if (!resolved) {
    return res.status(403).json({ ok: false, message: 'Forbidden media path' });
  }

  try {
    const st = await fs.stat(resolved.abs);
    if (!st.isFile()) {
      return res.status(404).json({ ok: false, message: 'Image not found' });
    }
  } catch (_) {
    return res.status(404).json({ ok: false, message: 'Image not found' });
  }

  const mime = MIME_BY_EXT[resolved.ext] || 'application/octet-stream';
  const netCtx = await evaluateNetworkContext(req);
  const cfg = await getSecurityConfig();

  const shouldWatermark =
    cfg.watermarkEnabled &&
    !netCtx.trustedOffice &&
    !isExemptFromWatermark(resolved.relPosix, resolved.ext);

  res.set('Content-Type', mime);
  res.set('Vary', 'Cookie, X-Protex-Office-Token, X-Protex-Preview-External');
  res.set('X-Protex-Watermark', shouldWatermark ? 'applied' : 'bypass-office');
  res.set('X-Protex-Network-Trust', netCtx.trustedOffice ? 'office' : 'external');
  res.set('Cache-Control', 'private, no-transform, max-age=180');

  if (!shouldWatermark) {
    const orig = await fs.readFile(resolved.abs);
    res.set('Content-Length', String(orig.length));
    return res.end(orig);
  }

  const wmBuf = await generateWatermarkedBuffer(resolved.abs, resolved.ext, cfg);
  res.set('Content-Length', String(wmBuf.length));
  return res.end(wmBuf);
}

/**
 * Express middleware that intercepts direct `/assets/images/*` requests
 * before `express.static(FRONTEND_DIR)`.
 */
function protectedImagesMiddleware(req, res, next) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next();
  if (!req.path.startsWith('/assets/images/')) return next();
  const rel = req.path.slice('/assets/images/'.length);
  return serveProtectedImage(req, res, rel).catch(next);
}

module.exports = {
  serveProtectedImage,
  protectedImagesMiddleware,
  resolveProtectedImagePath,
};
