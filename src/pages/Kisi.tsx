import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { FIGURAL_EXTRA, MATERI_SKD, SUBTEST_AIM, type SubMateri } from '../data/materiSkd';
import { MATERI_TWK } from '../data/materiTwk';
import { db, useSettings } from '../db';
import { SUBTEST_NAMES } from '../domain/blueprint';
import { kamusPath, KAMUS_TOPICS, type KamusTopic } from '../domain/kamus';
import { SUBTESTS, type Subtest } from '../domain/types';
import { topicMastery, type TopicMastery } from '../engine/analytics';
import { startGeneration } from '../engine/generator';
import { createRemedialSet } from '../engine/sets';
import { Badge, PageHeader, ProgressBar, Tabs } from '../components/ui';
import { subtestClass } from '../components/subtest';

/** Questions in a "Latihan" set made from one sub-material. */
const PRACTICE_SIZE = 10;
/** Below this share of the maximum a topic counts as weak, as on Progres Belajar. */
const WEAK = 0.6;

const DECK_TITLES: Record<string, string> = {
  pancasila: 'Pancasila',
  pembukaan: 'Pembukaan UUD 1945',
  ...Object.fromEntries(MATERI_TWK.map((d) => [`materi-${d.id}`, d.name])),
};

const SCORING: Record<Subtest, string> = {
  TWK: 'Benar 5, salah atau kosong 0.',
  TIU: 'Benar 5, salah atau kosong 0.',
  TKP: 'Setiap pilihan bernilai 1 sampai 5, kosong 0.',
};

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
        description="Apa yang diukur setiap sub-tes SKD menurut ketentuan terbaru, topik latihannya di aplikasi, dan penguasaan Anda. Latihan mengambil soal dari Bank Soal dulu; yang kurang dibuat dengan AI."
      />

      <section className="card overflow-x-auto" aria-labelledby="struktur-title">
        <h2 id="struktur-title" className="mb-2">
          Struktur ujian
        </h2>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-left text-xs text-slate-600 dark:border-slate-800 dark:text-slate-400">
              <th className="py-2 pr-3">Sub-tes</th>
              <th className="pr-3 text-right">Soal</th>
              <th className="pr-3 text-right">Nilai maks.</th>
              <th className="pr-3 text-right">Ambang batas</th>
              <th>Penilaian</th>
            </tr>
          </thead>
          <tbody>
            {SUBTESTS.map((s) => (
              <tr key={s} className="border-t border-slate-200 first:border-t-0 dark:border-slate-800">
                <td className="py-2.5 pr-3">
                  <span className={`st ${subtestClass(s)}`}>{s}</span> <span className="text-[13px] text-slate-600 dark:text-slate-400">{SUBTEST_NAMES[s]}</span>
                </td>
                <td className="pr-3 text-right tabular-nums">{settings.counts[s]}</td>
                <td className="pr-3 text-right tabular-nums">{settings.counts[s] * 5}</td>
                <td className="pr-3 text-right font-extrabold tabular-nums">{settings.passing[s]}</td>
                <td className="text-xs">{SCORING[s]}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="muted mt-2 text-xs">
          Durasi {settings.durationMinutes} menit. Jumlah soal, durasi, dan ambang batas mengikuti{' '}
          <Link className="underline" to="/settings">
            Pengaturan
          </Link>
          .
        </p>
      </section>

      <Tabs
        label="Sub-tes"
        tabs={SUBTESTS.map((s) => [s, `${s}, ${SUBTEST_NAMES[s]}`] as const)}
        value={sub}
        onChange={(s) => setParams(s === 'TWK' ? {} : { sub: s }, { replace: true })}
      />

      <div role="tabpanel" aria-labelledby={`tab-${sub}`} className="space-y-5">
        <p className="text-sm">
          {SUBTEST_AIM} materi berikut. {sub === 'TWK' && 'Artinya, selain hafal konsep, Anda perlu bisa menerapkannya dalam studi kasus.'}
          {sub === 'TKP' &&
            'Setiap pilihan jawaban punya skor 1 sampai 5; yang dinilai adalah sikap dan tindakan yang paling tepat sebagai ASN. Jumlah soal per aspek mengikuti kisi-kisi dan dibagi sebanding agar total tetap sesuai jumlah soal TKP.'}
        </p>
        {groups.map((g) => (
          <section key={g || sub} className="space-y-3" aria-label={g || `Materi ${sub}`}>
            {g && <h2 className="text-[15px]">{g}</h2>}
            <div className="grid items-start gap-4 lg:grid-cols-2">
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
  return (
    <article className="card space-y-3" aria-labelledby={`materi-${m.id}`}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 id={`materi-${m.id}`} className="text-base font-extrabold">
            {m.name.charAt(0).toUpperCase() + m.name.slice(1)}
          </h3>
          <p className="muted text-xs font-semibold tabular-nums">{m.count} soal</p>
        </div>
        {total ? (
          <span className="text-sm tabular-nums">
            {Math.round(total.pct * 100)}% {total.pct < WEAK && <Badge tone="red">lemah</Badge>}
          </span>
        ) : (
          <span className="muted text-xs">belum dicoba</span>
        )}
      </div>
      {total && <ProgressBar value={total.pct} max={1} tone={total.pct < WEAK ? 'red' : 'green'} />}
      <p className="text-sm leading-relaxed">
        <span className="font-semibold">Tujuan:</span> {m.aim}
      </p>
      <p className="text-sm leading-relaxed">
        <span className="font-semibold">Bentuk soal:</span> {m.form}
      </p>
      <p className="text-[13px] text-slate-600 dark:text-slate-400">
        Topik latihan:{' '}
        {m.topics.map((t, i) => {
          const x = mastery.get(`${m.subtest}|${t}`);
          return (
            <span key={t}>
              {i > 0 && ', '}
              <span className="font-semibold text-navy dark:text-slate-100">{t}</span>
              {x && x.n > 0 && <span className={`tabular-nums ${x.pct < WEAK ? 'text-red-700 dark:text-red-300' : ''}`}> ({Math.round(x.pct * 100)}%)</span>}
            </span>
          );
        })}
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <button className="btn btn-sm btn-primary" disabled={disabled} onClick={onPractise}>
          {busy ? 'Menyiapkan…' : `Latihan ${PRACTICE_SIZE} soal`}
        </button>
        {m.links?.kartu?.map((d) => (
          <Link key={d} className="btn btn-sm" to={`/kartu?dek=${d}`}>
            Kartu: {DECK_TITLES[d] ?? d}
          </Link>
        ))}
        {kamus.map((t) => (
          <Link key={t} className="btn btn-sm" to={kamusPath(t)}>
            Kamus: {t}
          </Link>
        ))}
        {m.links?.lab && (
          <Link className="btn btn-sm" to="/lab">
            Lab Pola
          </Link>
        )}
      </div>
    </article>
  );
}
