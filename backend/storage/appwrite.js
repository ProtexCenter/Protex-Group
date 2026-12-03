/**
 * ============================================================================
 * PROTEX GROUP — APPWRITE CLOUD FREE-TIER STORAGE ADAPTER (`appwrite.js`)
 * ============================================================================
 * 100% Free-Tier compatible (Appwrite Cloud Free: 2 GB Storage, no credit card).
 * Uses Node.js built-in `fetch`, `FormData`, and `Blob` (zero extra dependencies).
 *
 * Required Environment Variables (set in `.env.local` or Vercel Project Settings):
 *   APPWRITE_ENDPOINT="https://sgp.cloud.appwrite.io/v1"   (or https://cloud.appwrite.io/v1)
 *   APPWRITE_PROJECT_ID="<your-project-id>"
 *   APPWRITE_BUCKET_ID="<your-bucket-id>"
 *   APPWRITE_API_KEY="<server-api-key-with-files.read-and-files.write>"
 *
 * Optional:
 *   APPWRITE_SYNC_DATA="true" (default true when configured — also persists CMS
 *                              JSON collections in the same free bucket so edits
 *                              on Vercel survive serverless cold starts!)
 * ============================================================================
 */
'use strict';

const crypto = require('crypto');

function getAppwriteConfig() {
  const endpoint = String(process.env.APPWRITE_ENDPOINT || 'https://cloud.appwrite.io/v1')
    .trim()
    .replace(/\/+$/, '');
  const projectId = String(process.env.APPWRITE_PROJECT_ID || '').trim();
  const bucketId = String(process.env.APPWRITE_BUCKET_ID || '').trim();
  const apiKey = String(process.env.APPWRITE_API_KEY || '').trim();
  const syncData = process.env.APPWRITE_SYNC_DATA !== 'false';

  const enabled = Boolean(endpoint && projectId && bucketId && apiKey);
  return { enabled, endpoint, projectId, bucketId, apiKey, syncData };
}

function isAppwriteConfigured() {
  return getAppwriteConfig().enabled;
}

function makeFileId(prefix = 'img') {
  const cleanPrefix = String(prefix || 'img')
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '')
    .slice(0, 8) || 'img';
  const rand = crypto.randomBytes(8).toString('hex');
  return `${cleanPrefix}_${rand}`.slice(0, 36);
}

function buildPublicViewUrl(cfg, fileId) {
  return `${cfg.endpoint}/storage/buckets/${encodeURIComponent(cfg.bucketId)}/files/${encodeURIComponent(fileId)}/view?project=${encodeURIComponent(cfg.projectId)}`;
}

/**
 * Uploads an image Buffer to Appwrite Cloud Storage (Free Tier) and returns
 * its permanent public CDN view URL.
 */
async function uploadImageToAppwrite({ buffer, filename = 'image.jpg', mimeType = 'image/jpeg', prefix = 'img' }) {
  const cfg = getAppwriteConfig();
  if (!cfg.enabled) return null;

  const fileId = makeFileId(prefix);
  const form = new FormData();
  form.append('fileId', fileId);
  form.append('file', new Blob([buffer], { type: mimeType }), filename);

  const res = await fetch(
    `${cfg.endpoint}/storage/buckets/${encodeURIComponent(cfg.bucketId)}/files`,
    {
      method: 'POST',
      headers: {
        'X-Appwrite-Project': cfg.projectId,
        'X-Appwrite-Key': cfg.apiKey,
      },
      body: form,
    }
  );

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Appwrite upload failed (${res.status}): ${errText.slice(0, 200)}`);
  }

  const created = await res.json();
  const finalId = created.$id || fileId;
  return {
    fileId: finalId,
    url: buildPublicViewUrl(cfg, finalId),
    provider: 'appwrite',
    size: buffer.length,
  };
}

/**
 * Deletes an Appwrite file if the URL belongs to our configured Appwrite bucket.
 */
async function deleteAppwriteImageIfOwned(imageUrl) {
  const cfg = getAppwriteConfig();
  if (!cfg.enabled || !imageUrl) return false;
  const rx = new RegExp(`/storage/buckets/${cfg.bucketId}/files/([a-zA-Z0-9._-]+)/view`, 'i');
  const m = rx.exec(String(imageUrl));
  if (!m) return false;
  const fileId = m[1];
  try {
    await fetch(
      `${cfg.endpoint}/storage/buckets/${encodeURIComponent(cfg.bucketId)}/files/${encodeURIComponent(fileId)}`,
      {
        method: 'DELETE',
        headers: {
          'X-Appwrite-Project': cfg.projectId,
          'X-Appwrite-Key': cfg.apiKey,
        },
      }
    );
    return true;
  } catch (_) {
    return false;
  }
}

/* ---------------- Optional Free-Tier CMS JSON Persistence in Same Bucket ---------------- */
function getCollectionFileId(name) {
  const safe = String(name || '')
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '-');
  return `cms_${safe}`.slice(0, 36);
}

const APPWRITE_JSON_CACHE = new Map();
const APPWRITE_JSON_TTL_MS = 8000;

async function readCollectionFromAppwrite(name) {
  const cfg = getAppwriteConfig();
  if (!cfg.enabled || !cfg.syncData) return null;

  const cached = APPWRITE_JSON_CACHE.get(name);
  if (cached && Date.now() - cached.at < APPWRITE_JSON_TTL_MS) {
    return JSON.parse(JSON.stringify(cached.data));
  }

  const fileId = getCollectionFileId(name);
  try {
    const res = await fetch(
      `${cfg.endpoint}/storage/buckets/${encodeURIComponent(cfg.bucketId)}/files/${encodeURIComponent(fileId)}/download`,
      {
        method: 'GET',
        headers: {
          'X-Appwrite-Project': cfg.projectId,
          'X-Appwrite-Key': cfg.apiKey,
        },
      }
    );
    if (!res.ok) return null;
    const text = await res.text();
    const parsed = JSON.parse(text);
    APPWRITE_JSON_CACHE.set(name, { data: parsed, at: Date.now() });
    return parsed;
  } catch (_) {
    return null;
  }
}

async function writeCollectionToAppwrite(name, data) {
  const cfg = getAppwriteConfig();
  if (!cfg.enabled || !cfg.syncData) return false;

  const fileId = getCollectionFileId(name);
  const jsonBuf = Buffer.from(`${JSON.stringify(data, null, 2)}\n`, 'utf8');

  // Delete previous snapshot (ignore 404), then upload fresh snapshot with deterministic fileId
  await fetch(
    `${cfg.endpoint}/storage/buckets/${encodeURIComponent(cfg.bucketId)}/files/${encodeURIComponent(fileId)}`,
    {
      method: 'DELETE',
      headers: {
        'X-Appwrite-Project': cfg.projectId,
        'X-Appwrite-Key': cfg.apiKey,
      },
    }
  ).catch(() => {});

  const form = new FormData();
  form.append('fileId', fileId);
  form.append('file', new Blob([jsonBuf], { type: 'application/json' }), `${name}.json`);

  const res = await fetch(
    `${cfg.endpoint}/storage/buckets/${encodeURIComponent(cfg.bucketId)}/files`,
    {
      method: 'POST',
      headers: {
        'X-Appwrite-Project': cfg.projectId,
        'X-Appwrite-Key': cfg.apiKey,
      },
      body: form,
    }
  );

  if (res.ok) {
    APPWRITE_JSON_CACHE.set(name, { data: JSON.parse(JSON.stringify(data)), at: Date.now() });
    return true;
  }
  return false;
}

async function checkAppwriteHealth() {
  const cfg = getAppwriteConfig();
  if (!cfg.enabled) {
    return {
      configured: false,
      connected: false,
      endpoint: cfg.endpoint,
      message: 'ยังไม่ได้ตั้งค่า Environment Variables ของ Appwrite (APPWRITE_PROJECT_ID, APPWRITE_BUCKET_ID, APPWRITE_API_KEY)',
    };
  }
  try {
    const res = await fetch(
      `${cfg.endpoint}/storage/buckets/${encodeURIComponent(cfg.bucketId)}`,
      {
        method: 'GET',
        headers: {
          'X-Appwrite-Project': cfg.projectId,
          'X-Appwrite-Key': cfg.apiKey,
        },
      }
    );
    if (!res.ok) {
      return {
        configured: true,
        connected: false,
        endpoint: cfg.endpoint,
        bucketId: cfg.bucketId,
        status: res.status,
        message: `เชื่อมต่อ Appwrite ไม่สำเร็จ (HTTP ${res.status}) กรุณาตรวจสอบ Project ID, Bucket ID และ API Key`,
      };
    }
    const bucket = await res.json();
    return {
      configured: true,
      connected: true,
      endpoint: cfg.endpoint,
      bucketId: cfg.bucketId,
      bucketName: bucket.name || cfg.bucketId,
      syncData: cfg.syncData,
      message: 'เชื่อมต่อ Appwrite Cloud Storage (Free Tier) พร้อมใช้งานแล้ว',
    };
  } catch (err) {
    return {
      configured: true,
      connected: false,
      endpoint: cfg.endpoint,
      message: 'ไม่สามารถติดต่อเซิร์ฟเวอร์ Appwrite ได้ในขณะนี้',
    };
  }
}

module.exports = {
  getAppwriteConfig,
  isAppwriteConfigured,
  uploadImageToAppwrite,
  deleteAppwriteImageIfOwned,
  readCollectionFromAppwrite,
  writeCollectionToAppwrite,
  checkAppwriteHealth,
};
