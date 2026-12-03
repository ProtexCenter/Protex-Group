'use strict';
const fs = require('fs');
const path = require('path');

if (!process.env.APPWRITE_API_KEY) {
  try {
    const envPath = path.join(__dirname, '..', '..', '.env.local');
    if (fs.existsSync(envPath)) {
      const lines = fs.readFileSync(envPath, 'utf8').split('\n');
      for (const line of lines) {
        const m = /^\s*(APPWRITE_[A-Z0-9_]+)\s*=\s*(.+?)\s*$/.exec(line);
        if (m && !process.env[m[1]]) {
          process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
        }
      }
    }
  } catch (_) { }
}

module.exports = {
  endpoint: process.env.APPWRITE_ENDPOINT || 'https://sgp.cloud.appwrite.io/v1',
  projectId: process.env.APPWRITE_PROJECT_ID || '6af2e5a000218106d920',
  bucketId: process.env.APPWRITE_BUCKET_ID || '6b1122500039fbb54934',
  apiKey: process.env.APPWRITE_API_KEY || '',
  syncData: process.env.APPWRITE_SYNC_DATA !== 'false',
};
