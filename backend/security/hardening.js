/**
 * ============================================================================
 * PROTEX GROUP — ZERO-LEAK SECURITY HARDENING MODULE
 * ============================================================================
 * Provides modular, reusable security middleware:
 *  1. HTTP Security Headers + tuned Content-Security-Policy (CSP)
 *  2. Direct sensitive file & Path Traversal blocker (.env, backend/data/*, ../)
 *  3. Recursive Input Sanitizer (XSS, Script Injection, Prototype Pollution)
 *  4. Sliding-Window Rate Limiter (Admin login brute-force + public form anti-spam)
 *  5. Server-Side Admin Audit Logger (append-only JSONL)
 * ============================================================================
 */
'use strict';

const fs = require('fs/promises');
const path = require('path');
const { getClientIp } = require('./config');

const DATA_DIR = path.join(__dirname, '..', 'data');
const TMP_DATA_DIR = path.join('/tmp', 'protex-cms-data');
const AUDIT_FILE = 'admin-audit.jsonl';

/* --------------------------------------------------------------------------
 * 1. HTTP Security Headers & Content-Security-Policy (CSP)
 * -------------------------------------------------------------------------- */
const CSP_DIRECTIVES = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://unpkg.com https://cdnjs.cloudflare.com https://code.iconify.design",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://unpkg.com",
  "img-src 'self' data: blob: https://*.appwrite.io https://tile.openstreetmap.org https://*.tile.openstreetmap.org https://unpkg.com https://api.iconify.design https://api.simplesvg.com https://api.unisvg.com",
  "font-src 'self' data: https://fonts.gstatic.com",
  "connect-src 'self' https://nominatim.openstreetmap.org https://api.iconify.design https://api.simplesvg.com https://api.unisvg.com",
  "media-src 'self' blob: data:",
  "frame-src 'self' https://www.youtube-nocookie.com https://www.youtube.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

function securityHeadersMiddleware(req, res, next) {
  res.set('X-Content-Type-Options', 'nosniff');
  res.set('X-Frame-Options', 'DENY');
  res.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(self), payment=(), usb=()');
  res.set('X-DNS-Prefetch-Control', 'off');
  res.set('Content-Security-Policy', CSP_DIRECTIVES);

  // Admin HTML & Admin APIs must never be cached on shared/public machines
  const reqPath = String(req.path || '').toLowerCase();
  if (reqPath === '/admin' || reqPath === '/admin.html' || reqPath.startsWith('/api/admin')) {
    res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.set('Pragma', 'no-cache');
    res.set('Expires', '0');
    res.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
  }

  next();
}

/* --------------------------------------------------------------------------
 * 2. Path Traversal & Direct Sensitive File Access Blocker
 * -------------------------------------------------------------------------- */
const BLOCKED_PATH_PATTERNS = [
  /(^|\/)\.\.(\/|$)/, // Path traversal ../
  /%2e%2e/i, // Encoded ..
  /%252e/i, // Double-encoded .
  /%00/, // Null byte injection
  /(^|\/)\.env(\.|$)/i, // .env, .env.local, .env.production
  /(^|\/)\.(git|vercel|agent|agents|claude|impeccable)(\/|$)/i,
  /(^|\/)backend(\/|$)/i, // Never expose backend source or backend/data directly
  /(^|\/)api\/index\.js$/i,
  /\.(log|bak|sql|sqlite|db|jsonl|pem|key|crt|sh|yml|yaml)$/i,
  /(^|\/)data\/(orders|quotations|job-applications|security-config|admin-users|admin-audit|inquiries)\.json$/i,
  /(^|\/)package(-lock)?\.json$/i,
  /(^|\/)vercel\.json$/i,
];

function blockSensitiveFilesMiddleware(req, res, next) {
  const rawUrl = String(req.url || '');
  let decodedPath = String(req.path || '');
  try {
    decodedPath = decodeURIComponent(decodedPath);
  } catch (_) {
    return res.status(400).json({ ok: false, message: 'Invalid request path' });
  }

  for (const rx of BLOCKED_PATH_PATTERNS) {
    if (rx.test(rawUrl) || rx.test(decodedPath)) {
      return res.status(403).json({
        ok: false,
        code: 'FORBIDDEN_RESOURCE',
        message: 'Access denied',
      });
    }
  }
  next();
}

/* --------------------------------------------------------------------------
 * 3. Recursive Input Sanitizer (XSS / Script Injection / Prototype Pollution)
 * -------------------------------------------------------------------------- */
const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function sanitizeString(value, isDataUrlField = false) {
  if (typeof value !== 'string') return value;
  // Preserve legitimate base64 image data URLs (validated separately by MIME regex)
  if (isDataUrlField && /^data:image\/(png|jpeg|jpg|webp|svg\+xml);base64,/i.test(value)) {
    return value;
  }
  return value
    .replace(/\u0000/g, '')
    .replace(/<\s*\/?\s*(script|iframe|object|embed|applet|meta|link)\b[^>]*>/gi, '')
    .replace(/\b(on[a-z]{2,18})\s*=\s*(['"`]).*?\2/gi, '')
    .replace(/javascript\s*:/gi, '');
}

function sanitizeDeep(input, keyName = '', depth = 0) {
  if (depth > 12 || input === null || input === undefined) return input;
  const isImageField = /dataUrl|image|portfolioImage|poster|cover|logo/i.test(keyName);

  if (typeof input === 'string') {
    return sanitizeString(input, isImageField);
  }
  if (Array.isArray(input)) {
    return input.map((item) => sanitizeDeep(item, keyName, depth + 1));
  }
  if (typeof input === 'object') {
    const clean = {};
    for (const [k, v] of Object.entries(input)) {
      if (DANGEROUS_KEYS.has(k)) continue;
      clean[k] = sanitizeDeep(v, k, depth + 1);
    }
    return clean;
  }
  return input;
}

function sanitizeInputMiddleware(req, res, next) {
  if (req.body && typeof req.body === 'object') {
    req.body = sanitizeDeep(req.body);
  }
  if (req.query && typeof req.query === 'object') {
    req.query = sanitizeDeep(req.query);
  }
  next();
}

/* --------------------------------------------------------------------------
 * 4. Sliding-Window Rate Limiter
 * -------------------------------------------------------------------------- */
function createRateLimiter({ windowMs = 15 * 60 * 1000, max = 20, keyPrefix = 'rl', message = 'ส่งคำขอถี่เกินไป กรุณารอสักครู่แล้วลองใหม่' } = {}) {
  const buckets = new Map();

  // Periodic lightweight cleanup to avoid unbounded memory growth
  const cleanupTimer = setInterval(() => {
    const now = Date.now();
    for (const [k, entry] of buckets.entries()) {
      if (now >= entry.resetAt) buckets.delete(k);
    }
  }, Math.min(windowMs, 5 * 60 * 1000));
  if (typeof cleanupTimer.unref === 'function') cleanupTimer.unref();

  return (req, res, next) => {
    const ip = getClientIp(req) || 'unknown';
    const key = `${keyPrefix}:${ip}`;
    const now = Date.now();
    let entry = buckets.get(key);

    if (!entry || now >= entry.resetAt) {
      entry = { count: 0, resetAt: now + windowMs };
      buckets.set(key, entry);
    }

    entry.count += 1;
    const remaining = Math.max(0, max - entry.count);
    res.set('X-RateLimit-Limit', String(max));
    res.set('X-RateLimit-Remaining', String(remaining));

    if (entry.count > max) {
      const retryAfterSec = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
      res.set('Retry-After', String(retryAfterSec));
      return res.status(429).json({
        ok: false,
        code: 'RATE_LIMITED',
        retryAfterSec,
        message,
      });
    }
    next();
  };
}

/* --------------------------------------------------------------------------
 * 5. Server-Side Admin Audit Logger
 * -------------------------------------------------------------------------- */
async function recordAdminAudit(req, action, details = {}) {
  const entry = {
    ts: new Date().toISOString(),
    action: String(action || 'unknown'),
    method: req ? req.method : 'SYSTEM',
    path: req ? req.path : '',
    ip: req ? getClientIp(req) : '',
    ua: req && req.headers ? String(req.headers['user-agent'] || '').slice(0, 140) : '',
    ...details,
  };
  const line = `${JSON.stringify(entry)}\n`;
  try {
    await fs.mkdir(TMP_DATA_DIR, { recursive: true });
    await fs.appendFile(path.join(TMP_DATA_DIR, AUDIT_FILE), line, 'utf8');
  } catch (_) {}
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.appendFile(path.join(DATA_DIR, AUDIT_FILE), line, 'utf8');
  } catch (_) {}
}

async function readRecentAdminAudits(limit = 50) {
  const readLines = async (p) => {
    try {
      const raw = await fs.readFile(p, 'utf8');
      return raw
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean)
        .map((l) => {
          try {
            return JSON.parse(l);
          } catch (_) {
            return null;
          }
        })
        .filter(Boolean);
    } catch (_) {
      return [];
    }
  };

  const [tmpLogs, diskLogs] = await Promise.all([
    readLines(path.join(TMP_DATA_DIR, AUDIT_FILE)),
    readLines(path.join(DATA_DIR, AUDIT_FILE)),
  ]);

  const seen = new Set();
  const merged = [];
  for (const item of [...tmpLogs, ...diskLogs]) {
    const key = `${item.ts}|${item.action}|${item.ip}|${item.path}`;
    if (seen.has(key)) continue;
    seen.add(key);
    merged.push(item);
  }
  merged.sort((a, b) => String(b.ts).localeCompare(String(a.ts)));
  return merged.slice(0, limit);
}

module.exports = {
  CSP_DIRECTIVES,
  securityHeadersMiddleware,
  blockSensitiveFilesMiddleware,
  sanitizeDeep,
  sanitizeInputMiddleware,
  createRateLimiter,
  recordAdminAudit,
  readRecentAdminAudits,
};
