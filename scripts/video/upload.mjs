// Uploads the rendered Video Pembahasan files to Supabase Storage (#177): every video in src/data/videoRender.json
// whose file is not in its bucket yet goes up from video/<slug>/<slug>-app.mp4 (free: `video`, premium:
// `video-premium`). Run after scripts/video/manifest.mjs:
//
//   SUPABASE_SECRET_KEY=sb_secret_… node scripts/video/upload.mjs                       every missing file
//   SUPABASE_SECRET_KEY=sb_secret_… node scripts/video/upload.mjs tkp-jejaring-kerja    only these videos
//   node scripts/video/upload.mjs --dry-run                                             what is missing, no key needed
//
// The key is the project's secret key (Dashboard → Project Settings → API Keys → Secret keys) or the legacy
// service_role key. Keep it out of the repository and out of the shell history where you can. Behind a proxy
// that adds the key itself, give any placeholder and set NODE_USE_ENV_PROXY=1 so fetch goes through the proxy.
//
// File names carry a version (….v2.mp4), so a file already in the bucket is never replaced: when a video changes,
// manifest.mjs gives it the next version, and this uploads the new name.
import { existsSync, readFileSync, statSync } from 'node:fs';

const args = process.argv.slice(2);
const dry = args.includes('--dry-run');
const only = args.filter((a) => !a.startsWith('--'));
const ORIGIN = (process.env.SUPABASE_URL ?? /VIDEO_ORIGIN = '([^']+)'/.exec(readFileSync('src/domain/video.ts', 'utf8'))[1]).replace(/\/$/, '');
const KEY = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!KEY && !dry) {
  console.error('Set SUPABASE_SECRET_KEY (or SUPABASE_SERVICE_ROLE_KEY), or run with --dry-run.');
  process.exit(1);
}
// A legacy key is a JWT and goes in both headers; a new secret key (sb_secret_…) goes in `apikey` only.
const auth = KEY ? { apikey: KEY, ...(KEY.startsWith('eyJ') ? { authorization: `Bearer ${KEY}` } : {}) } : {};

const render = JSON.parse(readFileSync('src/data/videoRender.json', 'utf8'));
const materi = readFileSync('src/data/videoMateri.ts', 'utf8');
const videos = Object.entries(render)
  .filter(([id]) => !only.length || only.includes(id))
  .map(([id, v]) => {
    const access = new RegExp(`id: '${id}',[\\s\\S]*?access: '(\\w+)'`).exec(materi)?.[1];
    if (!access) throw new Error(`${id} is in videoRender.json but not in src/data/videoMateri.ts.`);
    // TIU types live in video/<type>/ (video/deret-angka), Pola Jawaban topics under their id (video/twk-integritas).
    const slug = id.startsWith('tiu-') ? id.slice(4) : id;
    const path = `video/${slug}/${slug}-app.mp4`;
    if (!existsSync(path)) throw new Error(`${path} is missing: render it with sh video/${slug}/build.sh.`);
    if (statSync(path).size !== v.bytes) throw new Error(`${path} is not the file videoRender.json records (${v.bytes} bytes): run manifest.mjs again.`);
    return { id, file: v.file, bytes: v.bytes, path, bucket: access === 'premium' ? 'video-premium' : 'video' };
  });
const unknown = only.filter((id) => !render[id]);
if (unknown.length) throw new Error(`Not in videoRender.json: ${unknown.join(', ')}`);

async function call(url, init) {
  const res = await fetch(url, { ...init, headers: { ...auth, ...init.headers } });
  const text = await res.text();
  if (!res.ok) throw new Error(`${init.method} ${url.replace(ORIGIN, '')}: ${res.status} ${text.slice(0, 200)}`);
  return text ? JSON.parse(text) : null;
}
/** The files already in a bucket, name → size. */
async function listed(bucket) {
  const out = new Map();
  for (let offset = 0; ; offset += 1000) {
    const page = await call(`${ORIGIN}/storage/v1/object/list/${bucket}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ prefix: '', limit: 1000, offset }),
    });
    for (const o of page) if (o.id) out.set(o.name, o.metadata?.size);
    if (page.length < 1000) return out;
  }
}

const buckets = [...new Set(videos.map((v) => v.bucket))];
const have = dry && !KEY ? new Map(buckets.map((b) => [b, new Map()])) : new Map(await Promise.all(buckets.map(async (b) => [b, await listed(b)])));
const todo = videos.filter((v) => !have.get(v.bucket).has(v.file));
const mb = (n) => `${(n / 1e6).toFixed(1)} MB`;
if (!KEY) console.log('No key: the buckets were not read, so every video is listed.');
console.log(`${videos.length} videos, ${videos.length - todo.length} already in their bucket, ${todo.length} to upload (${mb(todo.reduce((s, v) => s + v.bytes, 0))}).`);
if (dry) {
  for (const v of todo) console.log(`  ${v.bucket}/${v.file}  ${mb(v.bytes)}  ← ${v.path}`);
  process.exit(0);
}
let failed = 0;
for (const v of todo) {
  try {
    await call(`${ORIGIN}/storage/v1/object/${v.bucket}/${encodeURIComponent(v.file)}`, {
      method: 'POST',
      // A versioned name never changes, so browsers and the CDN may keep it for a year.
      headers: { 'content-type': 'video/mp4', 'cache-control': 'max-age=31536000', 'x-upsert': 'false' },
      body: readFileSync(v.path),
    });
    console.log(`  uploaded ${v.bucket}/${v.file}  ${mb(v.bytes)}`);
  } catch (e) {
    failed++;
    console.error(`  FAILED ${v.bucket}/${v.file}: ${e.message}`);
  }
}
// Check what the bucket now holds against what the app will ask for.
for (const b of buckets) {
  const now = await listed(b);
  for (const v of videos.filter((x) => x.bucket === b)) {
    const problem = !now.has(v.file) ? 'MISSING' : now.get(v.file) !== v.bytes ? `WRONG SIZE (${now.get(v.file)} bytes, expected ${v.bytes})` : '';
    if (problem) {
      console.error(`  ${problem} ${b}/${v.file}`);
      failed++;
    }
  }
}
console.log(failed ? `${failed} problem(s).` : `All ${videos.length} videos are in their bucket.`);
process.exit(failed ? 1 : 0);
