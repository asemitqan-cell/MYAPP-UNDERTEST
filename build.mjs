// بناء بسيط: بيختم نسخة الـService Worker وروابط ?v= بهاش المحتوى، وبيصغّر JS/CSS (لو esbuild متثبّت).
// الاستخدام:  node scripts/build.mjs            -> بيطلّع مجلد dist/ جاهز للرفع
//             node scripts/build.mjs --stamp-only -> بيختم النسخة في نفس الملفات (من غير نسخ)
import { readFileSync, writeFileSync, readdirSync, mkdirSync, copyFileSync, rmSync, existsSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, extname } from 'node:path';

const ROOT = process.cwd();
const OUT = join(ROOT, 'dist');
const stampOnly = process.argv.includes('--stamp-only');
const SKIP_DIRS = new Set(['node_modules', 'dist', '.git', '.github', 'scripts', '.cache', '.npm', '.config', '.local', '.npm-global']);
const SKIP_EXT = new Set(['.sql', '.md', '.ts', '.yml', '.mjs', '.zip']);
const SKIP_FILES = new Set(['package.json', 'package-lock.json', 'horizon-inline-js-check.yml']);
const PUBLIC_DOT = new Set(['.htaccess']);

const sha = (buf) => createHash('sha256').update(buf).digest('hex').slice(0, 8);
const files = readdirSync(ROOT).filter((f) => statSync(join(ROOT, f)).isFile());
const walk = (dir, base = '') => readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
  if (e.isDirectory()) return SKIP_DIRS.has(e.name) ? [] : walk(join(dir, e.name), join(base, e.name));
  return [join(base, e.name)];
});
const all = walk(ROOT).filter((f) => !SKIP_EXT.has(extname(f)) && !SKIP_FILES.has(f) && (!f.startsWith('.') || PUBLIC_DOT.has(f)) && f !== '_headers' || f === '_headers');

// 1) هاش لكل ملف ثابت (js/css/svg/png/webmanifest)
const hashes = {};
for (const f of all) if (/\.(js|css|svg|png|webmanifest)$/.test(f)) hashes[f] = sha(readFileSync(join(ROOT, f)));
const BUILD = sha(Buffer.from(Object.values(hashes).join('|')));

const stampHtml = (html) => html.replace(/((?:src|href)=["'])([^"'?#]+\.(?:js|css|svg|png|webmanifest))(?:\?v=[^"']*)?(["'])/g,
  (m, a, p, c) => (hashes[p] ? `${a}${p}?v=${hashes[p]}${c}` : m));
const stampSw = (js) => js.replace(/const V='hz-[^']*'/, `const V='hz-${BUILD}'`);

if (stampOnly) {
  for (const f of ['index.html', 'admin.html']) if (existsSync(f)) writeFileSync(f, stampHtml(readFileSync(f, 'utf8')));
  writeFileSync('sw.js', stampSw(readFileSync('sw.js', 'utf8')));
  console.log('stamped build', BUILD);
  process.exit(0);
}

rmSync(OUT, { recursive: true, force: true });
let esbuild = null;
try { esbuild = await import('esbuild'); } catch { console.log('esbuild مش متثبّت — هنسخ الملفات من غير تصغير (npm i علشان التصغير)'); }

for (const f of all) {
  const src = join(ROOT, f), dst = join(OUT, f);
  mkdirSync(join(dst, '..'), { recursive: true });
  const ext = extname(f);
  if (f === 'sw.js') { writeFileSync(dst, stampSw(readFileSync(src, 'utf8'))); continue; }
  if (ext === '.html') { writeFileSync(dst, stampHtml(readFileSync(src, 'utf8'))); continue; }
  if (esbuild && ext === '.js' && !/\.min\.js$/.test(f)) {
    const r = await esbuild.transform(readFileSync(src, 'utf8'), { minify: true, target: 'es2019', legalComments: 'none' });
    writeFileSync(dst, r.code); continue;
  }
  if (esbuild && ext === '.css') {
    const r = await esbuild.transform(readFileSync(src, 'utf8'), { loader: 'css', minify: true });
    writeFileSync(dst, r.code); continue;
  }
  copyFileSync(src, dst);
}
console.log(`dist/ جاهز — build ${BUILD}، ${all.length} ملف`);
