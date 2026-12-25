// Writes what a rendered Video Pembahasan is into src/data/videoRender.json (#177): its file name in the
// bucket, length, size, chapters, and the fingerprint of the data it shows. Run after `sh video/<slug>/build.sh`:
//
//   node scripts/video/manifest.mjs <id> <slug> <topic>
//   node scripts/video/manifest.mjs tiu-deret-angka deret-angka "Deret Angka"
//
// Reads video/<slug>/<slug>-app.mp4 (ffprobe) and video/<slug>/events.json (the chapters the page marked).
// A new file (other size or other data) gets the next version in its name, so caches never serve the old
// one. Then upload the file it names to the Supabase bucket (free: `video`, premium: `video-premium`).
// Node 22 runs the TypeScript sources directly (type stripping), like scripts/changelog.mjs.
import { execFileSync } from 'node:child_process';
import { readFileSync, statSync, writeFileSync } from 'node:fs';

const [id, slug, topic] = process.argv.slice(2);
if (!id || !slug || !topic) {
  console.error('Usage: node scripts/video/manifest.mjs <id> <slug> <topic>');
  process.exit(1);
}
const { STRATEGI_TIU, TRIK_TIU } = await import('../../src/data/trikTiu.ts');
const { POLA_JAWABAN } = await import('../../src/data/polaJawaban.ts');
const { dataHash } = await import('../../src/domain/videoHash.ts');

// The data a video shows, as src/__tests__/video.test.ts fingerprints it: a Pola Jawaban topic (id twk-… or tkp-…)
// shows its entries, Strategi umum shows STRATEGI_TIU, a TIU type its Tips & Trik.
const pola = /^(twk|tkp)-/.exec(id)?.[1].toUpperCase();
const data = pola
  ? POLA_JAWABAN.filter((e) => e.subtest === pola && e.topic === topic)
  : topic === 'Strategi umum'
    ? STRATEGI_TIU
    : TRIK_TIU.find((t) => t.topic === topic);
if (!data || (pola && !data.length)) throw new Error(`No ${pola ? `Pola Jawaban ${pola}` : 'Tips & Trik TIU'} topic "${topic}".`);
const mp4 = `video/${slug}/${slug}-app.mp4`;
const durationSec = +(+execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', mp4], { encoding: 'utf8' }).trim()).toFixed(1);
const bytes = statSync(mp4).size;
const ev = JSON.parse(readFileSync(`video/${slug}/events.json`, 'utf8')).ev;
const chapters = ev.filter((e) => e.type === 'chapter').map((e) => ({ at: Math.round(e.t * 10) / 10, label: e.name }));
if (!chapters.length) throw new Error(`video/${slug}/events.json has no chapters: the page must mark them (window.CHAPTERS).`);

const path = 'src/data/videoRender.json';
const all = JSON.parse(readFileSync(path, 'utf8'));
const hash = dataHash(data);
const old = all[id];
const version = !old ? 1 : old.bytes === bytes && old.dataHash === hash ? +old.file.match(/\.v(\d+)\.mp4$/)[1] : +old.file.match(/\.v(\d+)\.mp4$/)[1] + 1;
const file = `${id}.v${version}.mp4`;
all[id] = { file, durationSec, bytes, chapters, dataHash: hash, renderedAt: new Date().toISOString().slice(0, 10) };
writeFileSync(path, `${JSON.stringify(all, null, 2)}\n`);
console.log(`${path}: ${id} → ${file}, ${durationSec} s, ${(bytes / 1e6).toFixed(1)} MB, ${chapters.length} chapters, data ${hash}`);
console.log(`Upload ${mp4} to the Supabase bucket as ${file}.`);
