import { existsSync, readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { POLA_JAWABAN, POLA_TOPICS } from '../data/polaJawaban';
import { STRATEGI_TIU, TRIK_TIU } from '../data/trikTiu';
import { VIDEO_MATERI, videoFor } from '../data/videoMateri';
import { approxEqual, evaluateExpression, loadMath } from '../domain/numeric';
import { STRATEGI, TEMPO, TEMPO_DETIK, TRIK_GROUPS, TRIK_TOPICS } from '../domain/trik';
import { CHAPTER_LABELS, fmtClock, fmtLength, fmtMB, fmtSpeed, publicVideoUrl, videoPath, videoRef, VIDEOS, videoState } from '../domain/video';
import { dataHash, stableJson } from '../domain/videoHash';

beforeAll(loadMath);

const TOPIC_GROUP_NUMERIC = new Set(TRIK_GROUPS.find(([g]) => g === 'Numerik')?.[1]);

/** The data a video shows: a TIU type's Tips & Trik, Strategi umum, or a Pola Jawaban topic's entries (as scripts/video/manifest.mjs reads it). */
const videoData = (v: (typeof VIDEO_MATERI)[number]) =>
  v.subtest === 'TIU'
    ? v.topic === STRATEGI
      ? STRATEGI_TIU
      : TRIK_TIU.find((x) => x.topic === v.topic)
    : POLA_JAWABAN.filter((e) => e.subtest === v.subtest && e.topic === v.topic);

/** Sums written in a script line, e.g. "28 + 11 = 39", "6² + 1 = 37": both sides numbers and operators. */
const TERM = String.raw`\d+(?:²|\s*[+×÷−-]\s*\d+)*(?:²)?`;
const SUM = new RegExp(`(${TERM})\\s*=\\s*(${TERM})`, 'g');
const value = (s: string) => evaluateExpression(s.replace(/²/g, '^2').replace(/−/g, '-'));

describe('Video Pembahasan', () => {
  it('belongs to a question type the app has, once each, with a poster and a captions file', () => {
    const ids = new Set<string>();
    for (const v of VIDEO_MATERI) {
      expect(ids.has(v.id), v.id).toBe(false);
      ids.add(v.id);
      if (v.subtest === 'TIU') expect([...TRIK_TOPICS, STRATEGI], v.id).toContain(v.topic);
      else expect(POLA_TOPICS[v.subtest], v.id).toContain(v.topic);
      expect(v.id.startsWith(`${v.subtest.toLowerCase()}-`), v.id).toBe(true);
      expect(videoFor(v.subtest, v.topic)).toBe(v);
      expect(existsSync(`public/${v.poster}`), v.poster).toBe(true);
      expect(readFileSync(`public/${v.captions}`, 'utf8')).toMatch(/^WEBVTT\n/);
      expect(v.file).toMatch(new RegExp(`^${v.id}\\.v\\d+\\.mp4$`));
    }
    // Every TIU type has its video, and Strategi umum too; so has every topic of Pola Jawaban, TWK and TKP.
    for (const t of [...TRIK_TOPICS, STRATEGI]) expect(videoFor('TIU', t), t).toBeDefined();
    for (const t of [...POLA_TOPICS.TWK, ...POLA_TOPICS.TKP]) expect(videoFor(POLA_TOPICS.TWK.includes(t) ? 'TWK' : 'TKP', t), t).toBeDefined();
    expect(videoFor('TKP', 'Bukan topik')).toBeUndefined();
  });

  it('is listed for links as the page plays it, and each link opens the page at a chapter', () => {
    const byId = (a: { id: string }, b: { id: string }) => a.id.localeCompare(b.id);
    expect([...VIDEOS].sort(byId)).toEqual(VIDEO_MATERI.map(({ id, subtest, topic, durationSec }) => ({ id, subtest, topic, durationSec })).sort(byId));
    expect(videoRef('TIU', 'Deret Angka')?.id).toBe('tiu-deret-angka');
    expect(videoRef('TWK', 'Pancasila')).toBeUndefined();
    expect(videoPath(videoRef('TIU', 'Pekerjaan & Kran')!, 'Cara cepat')).toBe('/trik?topik=Pekerjaan%20%26%20Kran&bab=Cara%20cepat');
    expect(videoPath(videoRef('TIU', STRATEGI)!)).toBe('/trik?bab=Hook');
    expect(videoPath(videoRef('TKP', 'Jejaring Kerja')!)).toBe('/pola?topik=Jejaring%20Kerja&bab=Hook');
    // The links from explanations, Laporan Skor and Drill Kilat go to this chapter.
    for (const v of VIDEO_MATERI.filter((x) => x.subtest === 'TIU'))
      expect(
        v.chapters.some((c) => c.label === 'Cara cepat'),
        v.id,
      ).toBe(true);
  });

  it('fits the template: at most 2 minutes, chapters in order inside the video, a script for each', () => {
    for (const v of VIDEO_MATERI) {
      expect(v.durationSec, v.id).toBeGreaterThan(0);
      expect(v.durationSec, v.id).toBeLessThanOrEqual(120);
      // Under 50 MB, the Free plan's limit for one file (and what one play costs on a phone).
      expect(v.bytes, v.id).toBeLessThan(50 * 1024 * 1024);
      expect(v.chapters[0], v.id).toEqual({ at: 0, label: 'Hook' });
      const labels = v.chapters.map((c) => c.label);
      expect(labels, v.id).toEqual(CHAPTER_LABELS.filter((l) => labels.includes(l)));
      for (let i = 1; i < v.chapters.length; i++) expect(v.chapters[i].at, `${v.id} ${v.chapters[i].label}`).toBeGreaterThan(v.chapters[i - 1].at);
      expect(v.chapters.at(-1)!.at, v.id).toBeLessThan(v.durationSec);
      for (const c of v.chapters) expect(v.naskah[c.label]?.length, `${v.id}: naskah ${c.label}`).toBeGreaterThan(0);
      expect(
        Object.keys(v.naskah).every((l) => labels.includes(l as never)),
        v.id,
      ).toBe(true);
    }
  });

  it('adds up every sum in the script, gives the answers the tricks check, and names the time target', () => {
    // TIU only: a Pola Jawaban video has no sums or tricks; its test is the next one.
    for (const v of VIDEO_MATERI.filter((x) => x.subtest === 'TIU' && x.topic !== STRATEGI)) {
      const text = Object.values(v.naskah).flat().join('\n');
      // The line that lists the options is not worked through: a decoy such as "28 × 45 = 35 × 34" is meant to be false.
      const worked = Object.values(v.naskah)
        .flat()
        .filter((l) => !l.startsWith('Pilihan:'))
        .join('\n');
      const sums = [...worked.matchAll(SUM)];
      // A numeric type works its example through in sums; a verbal one (Silogisme) has none.
      if (TOPIC_GROUP_NUMERIC.has(v.topic)) expect(sums.length, v.id).toBeGreaterThan(0);
      for (const [, a, b] of sums) {
        const x = value(a),
          y = value(b);
        expect(x, `${v.id}: ${a}`).not.toBeNull();
        expect(y, `${v.id}: ${b}`).not.toBeNull();
        expect(approxEqual(x!, y!), `${v.id}: ${a} = ${b}`).toBe(true);
      }
      // Each trick with a checked answer that the video works through ends on that answer.
      const t = TRIK_TIU.find((x) => x.topic === v.topic)!;
      const shown = t.trik.filter((k) => k.check?.length && k.check.some((c) => text.includes(c.expression.replace(/\s*\*\s*/g, ' × ').replace(/\^2/g, '²'))));
      if (t.trik.some((k) => k.check?.length)) expect(shown.length, `${v.id}: the tricks it shows`).toBeGreaterThan(0);
      // A verbal type has no sums: its example must end on the try-it question's key, option and wording.
      if (!TOPIC_GROUP_NUMERIC.has(v.topic) && t.coba) {
        const key = t.coba.options['ABCDE'.indexOf(t.coba.answer)].replace(/\.$/, '').toLowerCase();
        expect(text.toLowerCase(), `${v.id}: coba key`).toContain(`opsi ${t.coba.answer.toLowerCase()}: ${key}`);
      }
      for (const k of shown) for (const c of k.check!) expect(text, `${v.id}: ${k.id}`).toContain(`= ${c.answer}`);
      expect(text, `${v.id}: time target`).toContain(`${TEMPO_DETIK[TEMPO[v.topic]]} detik`);
    }
  });

  it('works a Pola Jawaban topic through its own examples: the options as the page lists them, the answer it gives', () => {
    for (const v of VIDEO_MATERI.filter((x) => x.subtest !== 'TIU')) {
      const entries = POLA_JAWABAN.filter((e) => e.subtest === v.subtest && e.topic === v.topic);
      const text = Object.values(v.naskah).flat().join('\n');
      // The opening question is the topic's first example, with every option.
      const hook = (v.naskah.Hook ?? []).join('\n');
      const [first] = entries;
      for (const o of first.example.options) expect(hook, `${v.id}: option ${o.label}`).toContain(`(${o.label}) ${o.text.replace(/\.$/, '')}`);
      // Each form of question the script names ends on the page's answer.
      const shown = entries.filter((e) => text.includes(e.title));
      expect(shown[0], v.id).toBe(first);
      for (const e of shown) expect(text, `${v.id}: ${e.id}`).toContain(`opsi ${e.example.answer}`);
    }
  });

  it('was rendered from the data the page shows now', () => {
    for (const v of VIDEO_MATERI) {
      const now = dataHash(videoData(v));
      expect(
        v.dataHash,
        `${v.subtest === 'TIU' ? 'Trik' : 'Pola Jawaban'} ${v.topic} berubah setelah video dirender: render ulang video (video/<slug>/build.sh, lalu scripts/video/manifest.mjs), ` +
          `atau ubah dataHash di src/data/videoRender.json menjadi "${now}" bila perubahannya tidak menyentuh isi video.`,
      ).toBe(now);
    }
  });

  it('fingerprints data by its content, not by the order of its keys', () => {
    expect(stableJson({ b: 1, a: [2, { d: 3, c: undefined }] })).toBe('{"a":[2,{"d":3}],"b":1}');
    expect(dataHash({ a: 1, b: 2 })).toBe(dataHash({ b: 2, a: 1 }));
    expect(dataHash({ a: 1 })).not.toBe(dataHash({ a: 2 }));
    expect(dataHash('x')).toMatch(/^[0-9a-f]{8}$/);
  });

  it('plays free videos for everyone online, premium ones for subscribers, and otherwise offers the script', () => {
    const free = { access: 'free' as const },
      premium = { access: 'premium' as const };
    expect(videoState(free, { saas: true, paid: false, online: true })).toBe('ready');
    expect(videoState(free, { saas: false, paid: false, online: true })).toBe('ready');
    expect(videoState(free, { saas: true, paid: false, online: false })).toBe('offline');
    expect(videoState(premium, { saas: true, paid: true, online: true })).toBe('ready');
    expect(videoState(premium, { saas: true, paid: false, online: true })).toBe('premium');
    expect(videoState(premium, { saas: false, paid: false, online: true })).toBe('account');
    expect(videoState(premium, { saas: true, paid: true, online: false })).toBe('offline');
    expect(publicVideoUrl('tiu-deret-angka.v1.mp4')).toMatch(/^https:\/\/[a-z]+\.supabase\.co\/storage\/v1\/object\/public\/video\/tiu-deret-angka\.v1\.mp4$/);
  });

  it('labels length, size and speed the Indonesian way', () => {
    expect(fmtClock(107.5)).toBe('1:47');
    expect(fmtClock(9)).toBe('0:09');
    expect(fmtLength(107.5)).toBe('1 menit 47 detik');
    expect(fmtLength(60)).toBe('1 menit');
    expect(fmtLength(42)).toBe('42 detik');
    expect(fmtMB(11_772_385)).toBe('11,8 MB');
    expect(fmtSpeed(1.25)).toBe('1,25×');
    expect(fmtSpeed(1)).toBe('1×');
  });
});
