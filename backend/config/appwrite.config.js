/**
 * ============================================================================
 * PROTEX GROUP — APPWRITE CONNECTION CONFIG (`backend/config/appwrite.config.js`)
 * ============================================================================
 * ไฟล์แยกสำหรับตั้งค่าการเชื่อมต่อ Appwrite Cloud (แพ็กเกจ Free 2 GB Storage)
 *
 * วิธีใช้งาน (เลือกได้ 2 วิธี):
 *  1) แนะนำสำหรับ Production (Vercel): ตั้งค่าใน Vercel → Settings → Environment Variables
 *     หรือในไฟล์ `.env.local` ที่รูทโปรเจกต์ (ปลอดภัย ไม่ถูก push ขึ้น GitHub)
 *  2) สำหรับทดสอบบนเครื่อง: กรอกค่าตรงในช่อง fallback ด้านล่างได้เลย
 * ============================================================================
 */
'use strict';

module.exports = {
  // 1. Endpoint ของ Appwrite (Singapore แนะนำสำหรับไทย: https://sgp.cloud.appwrite.io/v1)
  endpoint: process.env.APPWRITE_ENDPOINT || 'https://sgp.cloud.appwrite.io/v1',

  // 2. Project ID (จาก Appwrite Console → Settings → Project ID)
  projectId: process.env.APPWRITE_PROJECT_ID || '',

  // 3. Storage Bucket ID (จาก Appwrite Console → Storage → Bucket ที่สร้างไว้)
  bucketId: process.env.APPWRITE_BUCKET_ID || '',

  // 4. Server API Key (Scope: files.read + files.write) — แนะนำใส่ผ่าน Env ไม่ commit ขึ้น GitHub
  apiKey: process.env.APPWRITE_API_KEY || '',

  // 5. ซิงก์ข้อมูล CMS (โปรโมชั่น/แพล้นท์/อะไหล่/งาน) ลง Bucket เดียวกันอัตโนมัติ (ฟรี 100%)
  syncData: process.env.APPWRITE_SYNC_DATA !== 'false',
};
