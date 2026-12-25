import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { FIGURAL_EXTRA, MATERI_SKD, SUBTEST_AIM, type SubMateri } from '../data/materiSkd';
import { MATERI_NILAI } from '../data/materiNilai';
import { polaPath } from '../domain/pola';
import { MATERI_TWK } from '../data/materiTwk';
import { db, useSettings } from '../db';
import { SUBTEST_NAMES } from '../domain/blueprint';
import { kamusPath, KAMUS_TOPICS, type KamusTopic } from '../domain/kamus';
import { trikPath } from '../domain/trik';
import { SUBTESTS, type Subtest } from '../domain/types';
import { topicMastery, type TopicMastery } from '../engine/analytics';
import { startGeneration } from '../engine/generator';
import { createRemedialSet } from '../engine/sets';
import { PageHeader, Tabs } from '../components/ui';
import { subtestClass } from '../components/subtest';
import { VideoLink } from '../components/VideoLink';
import { videoRef } from '../domain/video';

/** Questions in a "Latihan" set made from one sub-material. */
const PRACTICE_SIZE = 10;
/** Below this share of the maximum a topic counts as weak, as on Progres Belajar. */
const WEAK = 0.6;

const DECK_TITLES: Record<string, string> = {
  pancasila: 'Pancasila',
  pembukaan: 'Pembukaan UUD 1945',
  ...Object.fromEntries(MATERI_TWK.map((d) => [`materi-${d.id}`, d.name])),
  ...Object.fromEntries(MATERI_NILAI.map((d) => [`materi-${d.id}`, d.name])),
};

const SCORING: Record<Subtest, string> = {
  TWK: 'Benar 5, salah atau kosong 0',
  TIU: 'Benar 5, salah atau kosong 0',
  TKP: 'Setiap pilihan bernilai 1 sampai 5, kosong 0',
};

/** The active sub-test tab is underlined in the sub-test's colour. */
const TAB_ACCENT: Record<Subtest, string> = {
  TWK: 'border-twk dark:border-twk',
  TIU: 'border-tiu dark:border-tiu',
  TKP: 'border-tkp dark:border-tkp',
};
const BAR: Record<Subtest, string> = { TWK: 'bg-twk', TIU: 'bg-tiu', TKP: 'bg-tkp' };

/** Mastery of a sub-material: its topics' shares, weighted by questions answered; undefined before any. */
function materiMastery(m: SubMateri, mastery: Map<string, TopicMastery>): { pct: number; n: number } | undefined {
  const ts = m.topics.map((t) => mastery.get(`${m.subtest}|${t}`)).filter((x): x is TopicMastery => !!x && x.n > 0);
  const n = ts.reduce((s, t) => s + t.n, 0);
  return n ? { pct: ts.reduce((s, t) => s + t.pct * t.n, 0) / n, n } : undefined;
}

/**
 * Kisi-kisi SKD: what each SKD sub-test measures (the sub-materials and aims of the newest SKD
 * grid, src/data/materiSkd.ts), which app topics train each one, the learner's mastery, and a
 * practice set per sub-material. The decree's number and year are not shown (product owner).
 */
export default function Kisi() {
  const settings = useSettings();
  const nav = useNavigate();
  const [params, setParams] = useSearchParams();
  const sub = SUBTESTS.find((s) => s === params.get('sub')) ?? 'TWK';
  const [busy, setBusy] = useState('');
  const attempts = useLiveQuery(
    () =>
      db.attempts
        .orderBy('startedAt')
        .filter((a) => !!a.result)
        .toArray(),
    [],
  );
  if (!attempts) return null;
  const mastery = new Map(topicMastery(attempts).map((t) => [`${t.subtest}|${t.topic}`, t]));

  async function practise(m: SubMateri) {
    setBusy(m.id);
    try {
      const perTopic = Math.max(2, Math.ceil(PRACTICE_SIZE / m.topics.length));
      const set = await createRemedialSet(
        m.topics.map((topic) => ({ subtest: m.subtest, topic })),
        perTopic,
        [],
        `Latihan ${m.subtest} ${m.group ? `${m.group.replace('Kemampuan ', '')} ` : ''}${m.name.toLowerCase()}`,
      );
      if (set.batches.length) void startGeneration(set.id);
      nav(`/sets/${set.id}`);
    } finally {
      setBusy('');
    }
  }

  const list = MATERI_SKD.filter((m) => m.subtest === sub);
  const groups = [...new Set(list.map((m) => m.group ?? ''))];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Kisi-kisi SKD"
        description="Apa yang diukur setiap sub-tes menurut ketentuan terbaru, topik latihannya di aplikasi, dan seberapa jauh Anda sudah menguasainya."
      />

      <section className="overflow-x-auto" aria-labelledby="struktur-title">
        <h2 id="struktur-title" className="sr-only">
          Struktur ujian
        </h2>
        <table className="w-full text-[15px]">
          <thead>
            <tr className="border-b-2 border-navy text-left text-xs text-slate-600 dark:border-slate-400 dark:text-slate-400">
              <th className="py-2 pr-3 font-semibold">Sub-tes</th>
              <th className="pr-3 text-right font-semibold">Soal</th>
              <th className="pr-3 text-right font-semibold">Nilai maks.</th>
              <th className="pr-6 text-right font-semibold">Ambang batas</th>
              <th className="font-semibold">Penilaian</th>
            </tr>
          </thead>
          <tbody className="rows">
            {SUBTESTS.map((s) => (
              <tr key={s} className="border-b border-slate-200 dark:border-slate-800">
                <td className="py-3 pr-3">
                  <span className={`st ${subtestClass(s)}`}>{s}</span>{' '}
                  <span className="ml-1 text-[14px] text-slate-700 dark:text-slate-300">{SUBTEST_NAMES[s].replace(/^Tes /, '')}</span>
                </td>
                <td className="pr-3 text-right tabular-nums">{settings.counts[s]}</td>
                <td className="pr-3 text-right tabular-nums">{settings.counts[s] * 5}</td>
                <td className="pr-6 text-right font-extrabold tabular-nums">{settings.passing[s]}</td>
                <td className="text-sm text-slate-700 dark:text-slate-300">{SCORING[s]}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Durasi {settings.durationMinutes} menit. Angka ini bisa diubah di{' '}
          <Link className="text-brand-600 underline underline-offset-2 dark:text-brand-300" to="/settings">
            Pengaturan
          </Link>
          .
        </p>
      </section>

      <Tabs
        label="Sub-tes"
        tabs={SUBTESTS.map(
          (s) =>
            [
              s,
              <>
                <span className={`st mr-2 text-[13px] ${subtestClass(s)}`}>{s}</span>
                <span className="max-sm:sr-only">{SUBTEST_NAMES[s].replace(/^Tes /, '')}</span>
              </>,
            ] as const,
        )}
        value={sub}
        accent={(s) => TAB_ACCENT[s]}
        onChange={(s) => setParams(s === 'TWK' ? {} : { sub: s }, { replace: true })}
      />

      <div role="tabpanel" aria-labelledby={`tab-${sub}`} className="space-y-5">
        <p className="text-[15px] text-slate-700 dark:text-slate-300">
          {SUBTEST_AIM} materi berikut. {sub === 'TWK' && 'Selain hafal konsep, Anda perlu bisa memakainya dalam studi kasus.'}
          {sub === 'TKP' &&
            'Setiap pilihan jawaban punya skor 1 sampai 5; yang dinilai adalah sikap dan tindakan yang paling tepat sebagai ASN. Jumlah soal per aspek mengikuti kisi-kisi dan dibagi sebanding agar total tetap sesuai jumlah soal TKP.'}
        </p>
        {groups.map((g) => (
          <section key={g || sub} className="space-y-3" aria-label={g || `Materi ${sub}`}>
            {g && <h2 className="pt-2 text-[15px]">{g}</h2>}
            <div className="rows border-b border-slate-200 dark:border-slate-800">
              {list
                .filter((m) => (m.group ?? '') === g)
                .map((m) => (
                  <MateriCard key={m.id} m={m} mastery={mastery} busy={busy === m.id} disabled={!!busy} onPractise={() => void practise(m)} />
                ))}
            </div>
          </section>
        ))}
        {sub === 'TIU' && (
          <p className="muted text-xs">
            Latihan tambahan: {FIGURAL_EXTRA.slice(0, -1).join(', ')}, dan {FIGURAL_EXTRA[FIGURAL_EXTRA.length - 1]} tidak termasuk kisi-kisi SKD, sehingga tidak dimasukkan ke set
            baru. Tetap bisa dicoba di{' '}
            <Link className="underline" to="/lab">
              Lab Pola
            </Link>
            .
          </p>
        )}
      </div>

      <p className="muted text-xs">
        Sub-materi, jumlah soal, dan bentuk soal mengikuti kisi-kisi SKD terbaru; set SKD Lengkap membagi soal per topik sesuai jumlah itu. Soal dan materi pendukung di aplikasi
        disusun sendiri, bukan materi resmi BKN.
      </p>
    </div>
  );
}

function MateriCard({ m, mastery, busy, disabled, onPractise }: { m: SubMateri; mastery: Map<string, TopicMastery>; busy: boolean; disabled: boolean; onPractise: () => void }) {
  const total = materiMastery(m, mastery);
  const kamus = (m.links?.kamus ?? []).filter((t): t is KamusTopic => (KAMUS_TOPICS as readonly string[]).includes(t));
  const decks = m.links?.kartu ?? [];
  const weak = !!total && total.pct < WEAK;
  return (
    <article className="grid items-center gap-x-8 gap-y-3 py-5 md:grid-cols-[minmax(0,1fr)_12rem] xl:grid-cols-[minmax(0,1fr)_12rem_17rem]" aria-labelledby={`materi-${m.id}`}>
      <div className="min-w-0 space-y-1">
        <h3 id={`materi-${m.id}`} className="text-[17px] font-extrabold">
          {m.name.charAt(0).toUpperCase() + m.name.slice(1)}
        </h3>
        <p className="text-[15px] leading-relaxed text-slate-700 dark:text-slate-300">{m.aim}</p>
        <p className="text-sm text-slate-700 dark:text-slate-300">
          <span className="font-semibold tabular-nums">{m.count} soal.</span> Bentuk soal: {m.form}
        </p>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Topik latihan:{' '}
          {m.topics.map((t, i) => {
            const x = mastery.get(`${m.subtest}|${t}`);
            const pct = x && x.n > 0 ? Math.round(x.pct * 100) : undefined;
            return (
              <span key={t}>
                {i > 0 && ', '}
                <span
                  className="border-b border-dotted border-slate-400 text-navy dark:border-slate-500 dark:text-slate-100"
                  title={pct === undefined ? 'Belum dicoba' : `Penguasaan ${pct}% dari ${x!.n} soal`}
                >
                  {t}
                </span>
                {pct !== undefined && <span className={`sr-only`}> ({pct}%)</span>}
                {videoRef(m.subtest, t) && (
                  <>
                    {' '}
                    <VideoLink subtest={m.subtest} topic={t}>
                      Video<span className="sr-only"> {t}</span>
                    </VideoLink>
                  </>
                )}
              </span>
            );
          })}
        </p>
      </div>
      <div className="text-[13px]">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-slate-600 dark:text-slate-400">Penguasaan</span>
          <b className={`tabular-nums ${weak ? 'text-red-700 dark:text-red-300' : ''}`}>
            {total ? `${Math.round(total.pct * 100)}%, ${total.n} soal` : 'belum dicoba'}
            {weak && <span className="sr-only">, lemah</span>}
          </b>
        </div>
        <div aria-hidden className="mt-1.5 h-1.5 rounded-full bg-slate-200 dark:bg-slate-700">
          {total && <div className={`h-full rounded-full ${BAR[m.subtest]}`} style={{ width: `${Math.max(2, total.pct * 100)}%` }} />}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2 md:col-span-2 xl:col-span-1 xl:justify-end">
        {decks.map((d) => (
          <Link key={d} className="btn" to={`/kartu?dek=${d}`} aria-label={decks.length === 1 ? `Kartu hafalan: ${DECK_TITLES[d] ?? d}` : undefined}>
            {decks.length === 1 ? 'Kartu hafalan' : `Kartu: ${DECK_TITLES[d] ?? d}`}
          </Link>
        ))}
        {kamus.map((t) => (
          <Link key={t} className="btn" to={kamusPath(t)}>
            Kamus: {t}
          </Link>
        ))}
        {m.links?.trik && (
          <Link className="btn" to={trikPath(m.links.trik)}>
            Tips & trik
          </Link>
        )}
        {m.links?.pola && (
          <Link className="btn" to={polaPath(m.links.pola)}>
            Pola jawaban
          </Link>
        )}
        {m.links?.lab && (
          <Link className="btn" to="/lab">
            Lab Pola
          </Link>
        )}
        <button className="btn btn-primary" disabled={disabled} onClick={onPractise}>
          {busy ? 'Menyiapkan…' : `Latihan ${PRACTICE_SIZE} soal`}
        </button>
      </div>
    </article>
  );
}
