// نسخ احتياطي لكل ملفات Supabase Storage إلى مجلد محلي (بيتشغّل من GitHub Actions).
// بيحتاج متغيرين بيئة فقط: SUPABASE_URL و SUPABASE_SERVICE_ROLE_KEY (من Secrets — مبيتطبعوش أبدًا).
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const URL_ = process.env.SUPABASE_URL, KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!URL_ || !KEY) { console.error('ناقص SUPABASE_URL أو SUPABASE_SERVICE_ROLE_KEY'); process.exit(1); }
const H = { apikey: KEY, Authorization: `Bearer ${KEY}` };
const OUT = process.argv[2] || 'storage-backup';

async function list(bucket, prefix = '') {
  const out = []; let offset = 0;
  for (;;) {
    const r = await fetch(`${URL_}/storage/v1/object/list/${bucket}`, {
      method: 'POST', headers: { ...H, 'Content-Type': 'application/json' },
      body: JSON.stringify({ prefix, limit: 100, offset, sortBy: { column: 'name', order: 'asc' } }),
    });
    if (!r.ok) throw new Error(`list ${bucket}/${prefix}: ${r.status}`);
    const rows = await r.json();
    for (const it of rows) {
      if (it.id === null) out.push(...await list(bucket, prefix ? `${prefix}/${it.name}` : it.name)); // مجلد
      else out.push(prefix ? `${prefix}/${it.name}` : it.name);
    }
    if (rows.length < 100) break;
    offset += 100;
  }
  return out;
}

const bres = await fetch(`${URL_}/storage/v1/bucket`, { headers: H });
if (!bres.ok) throw new Error(`buckets: ${bres.status}`);
const buckets = (await bres.json()).map((b) => b.name);
let n = 0, failed = 0;
for (const b of buckets) {
  for (const path of await list(b)) {
    try {
      const r = await fetch(`${URL_}/storage/v1/object/${b}/${path.split('/').map(encodeURIComponent).join('/')}`, { headers: H });
      if (!r.ok) throw new Error(String(r.status));
      const dst = join(OUT, b, path); mkdirSync(dirname(dst), { recursive: true });
      writeFileSync(dst, Buffer.from(await r.arrayBuffer())); n++;
    } catch (e) { failed++; console.error('فشل:', b, path, e.message); }
  }
}
console.log(`تم نسخ ${n} ملف من ${buckets.length} bucket (فشل: ${failed})`);
if (failed) process.exitCode = 2;
