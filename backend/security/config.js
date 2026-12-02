/**
 * ============================================================================
 * PROTEX GROUP — CENTRAL SECURITY & OFFICE NETWORK (`PROTEX_5G`) CONFIG
 * ============================================================================
 * Developer-friendly central configuration for:
 *  1. Trusted Office Network (`PROTEX_5G`) IP / CIDR Subnet matching
 *  2. Office Network Verification Token (HttpOnly signed cookie for dynamic ISP IPs)
 *  3. Server-Side Dynamic Watermark policy
 *  4. Security Headers & CSP origins
 *
 * Environment overrides (optional, ideal for Vercel / Production):
 *  - PROTEX_OFFICE_IPS="203.0.113.10,203.0.113.11"
 *  - PROTEX_OFFICE_SUBNETS="192.168.1.0/24,10.0.0.0/8"
 *  - PROTEX_OFFICE_ACCESS_KEY="PROTEX_5G_OFFICE_2026"
 *  - PROTEX_OFFICE_SIGN_SECRET="<random-secret>"
 *  - PROTEX_TRUST_LOCALHOST="true" | "false"
 * ============================================================================
 */
'use strict';

const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');

const DATA_DIR = path.join(__dirname, '..', 'data');
const TMP_DATA_DIR = path.join('/tmp', 'protex-cms-data');
const CONFIG_FILE = 'security-config.json';

const OFFICE_COOKIE_NAME = 'ptx_office_trust';
const OFFICE_COOKIE_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours per verified office device

const DEFAULT_CONFIG = {
  officeNetworkName: 'PROTEX_5G',
  trustedIps: ['127.0.0.1', '::1'],
  trustedSubnets: ['192.168.0.0/16', '10.0.0.0/8', '172.16.0.0/12'],
  officeAccessKey: process.env.PROTEX_OFFICE_ACCESS_KEY || 'PROTEX_5G_OFFICE_2026',
  watermarkEnabled: true,
  watermarkText: 'PROTEX GROUP • OFFICIAL PROPERTY',
  watermarkSubtext: 'หจก.โพรเทคส์ แอคเซสโซรี อินดัสเตรียล',
  watermarkOpacity: 0.24,
};

let cachedConfig = null;
let cachedConfigAt = 0;
const CONFIG_CACHE_TTL_MS = 10_000;

function parseCsvEnv(val) {
  return String(val || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

async function readJsonSafe(filePath) {
  try {
    const raw = await fs.readFile(filePath, 'utf8');
    return JSON.parse(raw);
  } catch (_) {
    return null;
  }
}

async function getSecurityConfig(forceReload = false) {
  if (!forceReload && cachedConfig && Date.now() - cachedConfigAt < CONFIG_CACHE_TTL_MS) {
    return cachedConfig;
  }

  const [tmpCfg, diskCfg] = await Promise.all([
    readJsonSafe(path.join(TMP_DATA_DIR, CONFIG_FILE)),
    readJsonSafe(path.join(DATA_DIR, CONFIG_FILE)),
  ]);

  const fileCfg =
    tmpCfg && diskCfg
      ? Number(tmpCfg._serverUpdatedAt || 0) >= Number(diskCfg._serverUpdatedAt || 0)
        ? tmpCfg
        : diskCfg
      : tmpCfg || diskCfg || {};

  const envIps = parseCsvEnv(process.env.PROTEX_OFFICE_IPS);
  const envSubnets = parseCsvEnv(process.env.PROTEX_OFFICE_SUBNETS);

  const merged = {
    ...DEFAULT_CONFIG,
    ...fileCfg,
    trustedIps: [...new Set([...(fileCfg.trustedIps || DEFAULT_CONFIG.trustedIps), ...envIps])],
    trustedSubnets: [...new Set([...(fileCfg.trustedSubnets || DEFAULT_CONFIG.trustedSubnets), ...envSubnets])],
    officeAccessKey: process.env.PROTEX_OFFICE_ACCESS_KEY || fileCfg.officeAccessKey || DEFAULT_CONFIG.officeAccessKey,
  };

  cachedConfig = merged;
  cachedConfigAt = Date.now();
  return merged;
}

async function saveSecurityConfig(patch) {
  const current = await getSecurityConfig(true);
  const next = {
    ...current,
    ...patch,
    trustedIps: Array.isArray(patch.trustedIps)
      ? patch.trustedIps.map((s) => String(s).trim()).filter(Boolean)
      : current.trustedIps,
    trustedSubnets: Array.isArray(patch.trustedSubnets)
      ? patch.trustedSubnets.map((s) => String(s).trim()).filter(Boolean)
      : current.trustedSubnets,
    officeNetworkName: String(patch.officeNetworkName || current.officeNetworkName || 'PROTEX_5G').trim(),
    watermarkText: String(patch.watermarkText || current.watermarkText || DEFAULT_CONFIG.watermarkText).trim(),
    watermarkSubtext: String(patch.watermarkSubtext || current.watermarkSubtext || DEFAULT_CONFIG.watermarkSubtext).trim(),
    watermarkEnabled: patch.watermarkEnabled !== undefined ? Boolean(patch.watermarkEnabled) : current.watermarkEnabled,
    watermarkOpacity:
      patch.watermarkOpacity !== undefined
        ? Math.min(0.65, Math.max(0.08, Number(patch.watermarkOpacity) || 0.24))
        : current.watermarkOpacity,
    updatedAt: new Date().toISOString(),
    _serverUpdatedAt: Date.now(),
  };

  const json = `${JSON.stringify(next, null, 2)}\n`;
  try {
    await fs.mkdir(TMP_DATA_DIR, { recursive: true });
    await fs.writeFile(path.join(TMP_DATA_DIR, CONFIG_FILE), json, 'utf8');
  } catch (_) {}
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(path.join(DATA_DIR, CONFIG_FILE), json, 'utf8');
  } catch (_) {}

  cachedConfig = next;
  cachedConfigAt = Date.now();
  return next;
}

function getClientIp(req) {
  const xff = req.headers && (req.headers['x-forwarded-for'] || req.headers['x-real-ip']);
  let raw = '';
  if (typeof xff === 'string' && xff.trim()) {
    raw = xff.split(',')[0].trim();
  } else {
    raw = (req.socket && req.socket.remoteAddress) || (req.connection && req.connection.remoteAddress) || '';
  }
  // Normalize IPv4-mapped IPv6 addresses (e.g. ::ffff:192.168.1.5 -> 192.168.1.5)
  if (raw.startsWith('::ffff:')) raw = raw.slice(7);
  return raw.trim();
}

function ipv4ToInt(ip) {
  const parts = String(ip || '').split('.');
  if (parts.length !== 4) return null;
  let num = 0;
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) return null;
    const n = Number(part);
    if (n < 0 || n > 255) return null;
    num = (num << 8) | n;
  }
  return num >>> 0;
}

function isIpInCidr(ip, cidr) {
  const [range, bitsStr] = String(cidr || '').split('/');
  const bits = Number(bitsStr);
  const ipInt = ipv4ToInt(ip);
  const rangeInt = ipv4ToInt(range);
  if (ipInt === null || rangeInt === null || !Number.isInteger(bits) || bits < 0 || bits > 32) {
    return false;
  }
  const mask = bits === 0 ? 0 : (~0 << (32 - bits)) >>> 0;
  return (ipInt & mask) === (rangeInt & mask);
}

function parseCookiesHeader(req) {
  const header = (req.headers && req.headers.cookie) || '';
  const out = {};
  header.split(';').forEach((part) => {
    const idx = part.indexOf('=');
    if (idx > 0) {
      const k = part.slice(0, idx).trim();
      const v = part.slice(idx + 1).trim();
      try {
        out[k] = decodeURIComponent(v);
      } catch (_) {
        out[k] = v;
      }
    }
  });
  return out;
}

function getSigningSecret() {
  return process.env.PROTEX_OFFICE_SIGN_SECRET || process.env.PROTEX_ADMIN_SECRET || 'ptx-office-5g-trust-2026-secret';
}

function createOfficeTrustToken(networkName = 'PROTEX_5G') {
  const issuedAt = Date.now();
  const expiresAt = issuedAt + OFFICE_COOKIE_TTL_MS;
  const payload = `office:${networkName}:${issuedAt}:${expiresAt}`;
  const sig = crypto.createHmac('sha256', getSigningSecret()).update(payload).digest('hex');
  return {
    token: Buffer.from(`${payload}:${sig}`).toString('base64url'),
    issuedAt,
    expiresAt,
  };
}

function verifyOfficeTrustToken(token) {
  if (!token || typeof token !== 'string') return { ok: false };
  try {
    const decoded = Buffer.from(token, 'base64url').toString('utf8');
    const parts = decoded.split(':');
    if (parts.length !== 5 || parts[0] !== 'office') return { ok: false };
    const [, networkName, issuedAtStr, expiresAtStr, sig] = parts;
    const expiresAt = Number(expiresAtStr) || 0;
    if (Date.now() > expiresAt) return { ok: false, expired: true };
    const payload = `office:${networkName}:${issuedAtStr}:${expiresAtStr}`;
    const expected = crypto.createHmac('sha256', getSigningSecret()).update(payload).digest('hex');
    const sigBuf = Buffer.from(sig, 'utf8');
    const expBuf = Buffer.from(expected, 'utf8');
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return { ok: false };
    }
    return { ok: true, networkName, expiresAt };
  } catch (_) {
    return { ok: false };
  }
}

/**
 * Resolves whether the incoming request belongs to the trusted `PROTEX_5G` Office network.
 * Supports `?previewExternal=1` or header `X-Protex-Preview-External: 1` for safe testing
 * of the external watermark/anti-copy mode even while developing on localhost.
 */
async function evaluateNetworkContext(req) {
  const cfg = await getSecurityConfig();
  const ip = getClientIp(req);
  const cookies = parseCookiesHeader(req);
  const query = req.query || {};

  // Explicit external-visitor simulation mode (for QA / testing watermark from office/localhost)
  const forceExternal =
    query.previewExternal === '1' ||
    query.wm === '1' ||
    (req.headers && req.headers['x-protex-preview-external'] === '1');

  if (forceExternal) {
    return {
      trustedOffice: false,
      reason: 'preview-external',
      networkName: cfg.officeNetworkName,
      watermarkEnabled: cfg.watermarkEnabled,
      watermarkText: cfg.watermarkText,
      ip,
    };
  }

  // 1. Check signed Office Trust Cookie or Header (verified via PROTEX_5G office key)
  const officeToken = (req.headers && req.headers['x-protex-office-token']) || cookies[OFFICE_COOKIE_NAME] || '';
  const tokenCheck = verifyOfficeTrustToken(officeToken);
  if (tokenCheck.ok) {
    return {
      trustedOffice: true,
      reason: 'office-token',
      networkName: cfg.officeNetworkName,
      watermarkEnabled: cfg.watermarkEnabled,
      watermarkText: cfg.watermarkText,
      expiresAt: tokenCheck.expiresAt,
      ip,
    };
  }

  // 2. Check Trusted Office IP exact match (respecting PROTEX_TRUST_LOCALHOST=false if explicitly disabled)
  const allowLocalhost = process.env.PROTEX_TRUST_LOCALHOST !== 'false';
  const isLoopback = ip === '127.0.0.1' || ip === '::1';
  if (ip && (!isLoopback || allowLocalhost)) {
    if (cfg.trustedIps.includes(ip)) {
      return {
        trustedOffice: true,
        reason: 'trusted-ip',
        networkName: cfg.officeNetworkName,
        watermarkEnabled: cfg.watermarkEnabled,
        watermarkText: cfg.watermarkText,
        ip,
      };
    }
    for (const subnet of cfg.trustedSubnets) {
      if (isIpInCidr(ip, subnet)) {
        return {
          trustedOffice: true,
          reason: 'trusted-subnet',
          networkName: cfg.officeNetworkName,
          watermarkEnabled: cfg.watermarkEnabled,
          watermarkText: cfg.watermarkText,
          ip,
        };
      }
    }
  }

  return {
    trustedOffice: false,
    reason: 'external',
    networkName: cfg.officeNetworkName,
    watermarkEnabled: cfg.watermarkEnabled,
    watermarkText: cfg.watermarkText,
    ip,
  };
}

module.exports = {
  OFFICE_COOKIE_NAME,
  OFFICE_COOKIE_TTL_MS,
  DEFAULT_CONFIG,
  getSecurityConfig,
  saveSecurityConfig,
  getClientIp,
  parseCookiesHeader,
  createOfficeTrustToken,
  verifyOfficeTrustToken,
  evaluateNetworkContext,
};
