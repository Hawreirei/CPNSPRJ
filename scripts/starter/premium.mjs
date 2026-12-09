// The questions of the subscriber-only sets (scripts/starter/set{k}-*.json, k > 2) stay out of this
// public repository (.gitignore) and are kept in the Supabase table bundle_sources, which only the
// service role can read. Pull them before building, push them after changing them:
//
//   SUPABASE_SERVICE_ROLE_KEY=… node scripts/starter/premium.mjs pull
//   SUPABASE_SERVICE_ROLE_KEY=… node scripts/starter/premium.mjs push
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const DIR = 'scripts/starter';
const PREMIUM = /^set([3-9]|[1-9][0-9])-(twk|tiu|tkp)\.json$/;
const url = `${process.env.SUPABASE_URL ?? process.env.VITE_SUPABASE_URL ?? 'https://aehnismvyxgihmsftane.supabase.co'}/rest/v1/bundle_sources`;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!key) throw new Error('SUPABASE_SERVICE_ROLE_KEY belum diisi.');
const headers = { apikey: key, 'Content-Type': 'application/json' };

const mode = process.argv[2];
if (mode === 'pull') {
  const res = await fetch(`${url}?select=file,content&order=file`, { headers });
  if (!res.ok) throw new Error(`pull gagal: ${res.status} ${await res.text()}`);
  const rows = await res.json();
  for (const { file, content } of rows) writeFileSync(`${DIR}/${file}`, JSON.stringify(content, null, 2) + '\n');
  console.log(`${rows.length} berkas ditarik ke ${DIR}`);
} else if (mode === 'push') {
  const rows = readdirSync(DIR)
    .filter((f) => PREMIUM.test(f))
    .map((file) => ({ file, content: JSON.parse(readFileSync(`${DIR}/${file}`, 'utf8')), updated_at: new Date().toISOString() }));
  const res = await fetch(url, {
    method: 'POST',
    headers: { ...headers, Prefer: 'resolution=merge-duplicates,return=minimal' },
    body: JSON.stringify(rows),
  });
  if (!res.ok) throw new Error(`push gagal: ${res.status} ${await res.text()}`);
  console.log(`${rows.length} berkas dikirim ke bundle_sources`);
} else {
  throw new Error('Pakai: node scripts/starter/premium.mjs pull|push');
}
