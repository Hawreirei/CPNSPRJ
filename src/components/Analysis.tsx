import { Link } from 'react-router-dom';
import { SUBTEST_NAMES } from '../domain/blueprint';
import type { Attempt, Question } from '../domain/types';
import { calibration, fmtSec, likelyGuesses, MIN_FLAGGED, MIN_TIMED, recommendations, timing, tkpPattern, topicStats } from '../engine/analytics';
import { drillPath, drillSummary, fmtDurasi, tempoRows, trikPath } from '../domain/trik';
import { isCorrect } from '../domain/scoring';
import { ProgressBar, SubtestBadge } from './ui';
import { isGraded } from '../domain/examPackage';
import { VideoLink } from './VideoLink';

/** Up to three concrete next steps for one attempt, each linking to where to act on it. */
export function Recommendations({ a, questions }: { a: Attempt; questions: Question[] }) {
  const recs = recommendations(a, questions);
  if (!recs.length) return null;
  return (
    <section className="card space-y-2 border-brand-500">
      <h2>Saran untuk latihan berikutnya</h2>
      <ol className="list-decimal space-y-2 pl-5 text-sm">
        {recs.map((r) => (
          <li key={r.kind}>
            {r.text}{' '}
            {r.practiceTopics && (
              <Link
                className="whitespace-nowrap text-brand-600 dark:text-brand-300 underline"
                to={`/simulation?set=${a.setId}&mode=practice&topics=${encodeURIComponent(r.practiceTopics.join('|'))}`}
              >
                Latih sekarang
              </Link>
            )}
            {r.to && (
              <Link className="whitespace-nowrap text-brand-600 dark:text-brand-300 underline" to={r.to}>
                Buka Buku Kesalahan
              </Link>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}

export function TimingCard({ a, questions, practice }: { a: Attempt; questions: Question[]; practice: boolean }) {
  const t = timing(a, questions);
  const slowest = t.flatMap((s) => s.slow).sort((x, y) => y.ms - x.ms);
  return (
    <section className="card space-y-2">
      <h2>Waktu</h2>
      {practice && <p className="muted text-xs">Latihan: waktu dihitung sampai menjawab, tanpa waktu membaca pembahasan.</p>}
      {!t.length ? (
        <p className="muted text-sm">Belum ada data waktu untuk percobaan ini.</p>
      ) : (
        <>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-slate-500 dark:text-slate-400">
                <th className="py-1 pr-2">Sub-tes</th>
                <th className="pr-2 text-right">Rata-rata/soal</th>
                <th className="pr-2 text-right">Soal lama</th>
                <th className="text-right">Di soal salah</th>
              </tr>
            </thead>
            <tbody>
              {t.map((s) => (
                <tr key={s.subtest} className="border-t border-slate-100 dark:border-slate-800">
                  <td className="py-1.5 pr-2">
                    <SubtestBadge subtest={s.subtest} />
                  </td>
                  <td className="pr-2 text-right tabular-nums">{fmtSec(s.avgMs)}</td>
                  <td className="pr-2 text-right tabular-nums">{s.timed >= MIN_TIMED ? s.slow.length : '—'}</td>
                  <td className="text-right tabular-nums">{isGraded(s.subtest) ? '—' : fmtSec(s.wastedMs)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="muted text-xs">"Soal lama": lebih dari 2× rata-rata sub-tesnya (butuh minimal {MIN_TIMED} soal berwaktu).</p>
          {slowest.length > 0 && (
            <>
              <div className="text-sm font-medium">Paling lama:</div>
              <ul className="space-y-1 text-sm">
                {slowest.slice(0, 5).map((r) => (
                  <li key={r.questionId} className="flex justify-between gap-2">
                    <span className="truncate">
                      No. {r.index + 1} · {r.topic}
                    </span>
                    <span className="shrink-0 tabular-nums">{fmtSec(r.ms)}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </>
      )}
    </section>
  );
}

/** Bars are drawn to this many seconds, or to the slowest type when it is slower. */
const TEMPO_SCALE_S = 180;

/**
 * TIU: average time per question type against the type's target (Tips & Trik TIU), from the time
 * recorded per question. Types over their target link to their tricks and video. Shown when TIU was timed.
 */
export function TempoCard({ a, questions }: { a: Attempt; questions: Question[] }) {
  const rows = tempoRows(topicStats(a, questions));
  if (!rows.length) return null;
  const scale = Math.max(TEMPO_SCALE_S, ...rows.map((r) => r.avgMs / 1000));
  const pos = (s: number) => `${(s / scale) * 100}%`;
  return (
    <section className="card" aria-labelledby="tempo-title">
      <h2 id="tempo-title">TIU: waktu per tipe soal</h2>
      <p className="muted mt-1 text-xs">Rata-rata waktu per soal dibanding target tipe itu (garis tegak). Target hanya saran, bukan aturan resmi.</p>
      <table className="mt-2 w-full text-sm">
        <thead>
          <tr className="text-left text-xs text-slate-500 dark:text-slate-400">
            <th className="py-1 pr-3 font-semibold">Tipe soal</th>
            <th className="pr-3 text-right font-semibold">Benar</th>
            <th className="font-semibold">Rata-rata waktu</th>
            <th className="w-0">
              <span className="sr-only">Tindak lanjut</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.topic} className="border-t border-slate-100 dark:border-slate-800">
              <td className="py-1.5 pr-3">{r.topic}</td>
              <td className="pr-3 text-right tabular-nums">
                {r.correct}/{r.total}
              </td>
              <td className="min-w-36 py-1.5 sm:min-w-56">
                <div className="flex items-center gap-2">
                  <span aria-hidden className="relative h-2 flex-1 rounded-full bg-slate-200 dark:bg-slate-700">
                    <span className={`absolute inset-y-0 left-0 rounded-full ${r.over ? 'bg-amber-500' : 'bg-tiu'}`} style={{ width: pos(r.avgMs / 1000) }} />
                    <span className="absolute -inset-y-1 w-0.5 rounded bg-navy dark:bg-slate-100" style={{ left: pos(r.target) }} />
                  </span>
                  <span className="w-28 shrink-0 text-xs tabular-nums">
                    {fmtDurasi(r.avgMs)}
                    <span className="sr-only">, target {r.target} detik</span>
                  </span>
                </div>
              </td>
              <td className="pl-2 text-right text-xs whitespace-nowrap">
                {r.over ? (
                  <span className="flex flex-col items-end gap-0.5">
                    <a className="text-brand-600 underline dark:text-brand-300" href={`#${trikPath(r.topic)}`}>
                      Pelajari trik<span className="sr-only"> {r.topic}</span>
                    </a>
                    <VideoLink subtest="TIU" topic={r.topic} bab="Cara cepat">
                      Video<span className="sr-only"> {r.topic}</span>
                    </VideoLink>
                    <a className="text-brand-600 underline dark:text-brand-300" href={`#${drillPath(r.topic)}`}>
                      Drill Kilat<span className="sr-only"> {r.topic}</span>
                    </a>
                  </span>
                ) : (
                  <span className="text-lulus">sesuai target</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

/** Drill Kilat's result: right answers, average time against the target, and each question's time. */
export function DrillCard({ a, questions }: { a: Attempt; questions: Question[] }) {
  const d = drillSummary(a, questions, isCorrect);
  if (!d) return null;
  const answered = d.perQuestion.filter((p) => p.answered).length;
  const scale = Math.max(d.target * 2, ...d.perQuestion.map((p) => p.ms / 1000));
  const pos = (s: number) => `${(s / scale) * 100}%`;
  return (
    <section className="card space-y-4" aria-labelledby="drill-title">
      <div className="flex flex-wrap items-end gap-x-4 gap-y-2">
        <h2 id="drill-title" className="mr-auto">
          Hasil Drill Kilat · {d.topic}
        </h2>
        <Link className="btn btn-sm" to={trikPath(d.topic)}>
          Lihat trik {d.topic}
        </Link>
      </div>
      <dl className="grid gap-3 sm:grid-cols-3">
        {[
          ['Benar', `${d.correct}/${d.total}`],
          ['Rata-rata waktu', answered ? `${fmtDurasi(d.avgMs)} · target ${d.target} detik` : 'belum ada jawaban'],
          ['Dalam target', `${d.inTime} dari ${answered} soal`],
        ].map(([k, v]) => (
          <div key={k} className="rounded-xl bg-slate-50 px-3.5 py-2.5 dark:bg-slate-800/60">
            <dt className="muted text-xs">{k}</dt>
            <dd className="text-lg font-extrabold tabular-nums">{v}</dd>
          </div>
        ))}
      </dl>
      {d.avgMs > d.target * 1000 && (
        <p className="rounded-lg bg-kuning-pucat px-3 py-2 text-sm text-navy dark:bg-tanah dark:text-tanah-teks" role="note" aria-label="Saran video">
          Rata-rata Anda lewat dari target. Lihat cara cepatnya, lalu ulangi drill ini. <VideoLink subtest="TIU" topic={d.topic} bab="Cara cepat" />
        </p>
      )}
      <div>
        <h3 className="text-sm font-bold">Waktu per soal</h3>
        <p className="muted text-xs">Garis tegak: target {d.target} detik.</p>
        <ol className="mt-2 space-y-1.5">
          {d.perQuestion.map((p) => (
            <li key={p.index} className="grid grid-cols-[3.5rem_minmax(0,1fr)_9.5rem] items-center gap-2 text-sm">
              <span>Soal {p.index + 1}</span>
              <span aria-hidden className="relative h-2 rounded-full bg-slate-200 dark:bg-slate-700">
                <span className={`absolute inset-y-0 left-0 rounded-full ${p.over ? 'bg-amber-500' : 'bg-tiu'}`} style={{ width: pos(p.ms / 1000) }} />
                <span className="absolute -inset-y-1 w-0.5 rounded bg-navy dark:bg-slate-100" style={{ left: pos(d.target) }} />
              </span>
              <span className="text-xs tabular-nums">
                {p.ms ? fmtDurasi(p.ms) : '—'} ·{' '}
                {!p.answered ? 'kosong' : p.correct ? <span className="text-lulus">benar</span> : <span className="text-red-700 dark:text-red-300">salah</span>}
                {p.over && <span className="sr-only">, lewat target</span>}
              </span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function UnsureCard({ a, questions }: { a: Attempt; questions: Question[] }) {
  const cal = calibration(a, questions);
  const guesses = likelyGuesses(a, questions);
  const pct = (n: number, d: number) => `${Math.round((n / d) * 100)}%`;
  return (
    <section className="card space-y-2">
      <h2>Ragu-ragu dan tebakan</h2>
      {!cal ? (
        <p className="muted text-sm">
          Butuh minimal {MIN_FLAGGED} jawaban bertanda ragu-ragu dan {MIN_FLAGGED} tanpa tanda untuk membandingkannya.
        </p>
      ) : (
        <>
          <div className="space-y-1 text-sm">
            <div className="flex justify-between">
              <span>Ditandai ragu, benar</span>
              <span className="tabular-nums">
                {cal.flaggedCorrect}/{cal.flagged} ({pct(cal.flaggedCorrect, cal.flagged)})
              </span>
            </div>
            <ProgressBar value={cal.flaggedCorrect} max={cal.flagged} />
            <div className="flex justify-between">
              <span>Tanpa tanda, benar</span>
              <span className="tabular-nums">
                {cal.unflaggedCorrect}/{cal.unflagged} ({pct(cal.unflaggedCorrect, cal.unflagged)})
              </span>
            </div>
            <ProgressBar value={cal.unflaggedCorrect} max={cal.unflagged} />
          </div>
          <p className="text-sm">
            {cal.verdict === 'akurat'
              ? 'Tanda ragu Anda akurat: soal-soal itu memang lebih sering salah.'
              : cal.verdict === 'terlalu-hati'
                ? 'Anda cenderung terlalu hati-hati: soal yang ditandai ragu hampir sama sering benarnya.'
                : 'Tanda ragu Anda sebagian tepat.'}
          </p>
        </>
      )}
      {guesses.length > 0 && (
        <p className="text-sm">
          <b>{guesses.length}</b> jawaban benar diberikan jauh lebih cepat dari biasanya tanpa tanda ragu (No.{' '}
          {guesses
            .slice(0, 6)
            .map((g) => g.index + 1)
            .join(', ')}
          {guesses.length > 6 ? ', …' : ''}). Mungkin tebakan; pastikan Anda paham pembahasannya.
        </p>
      )}
    </section>
  );
}

export function TkpCard({ a, questions }: { a: Attempt; questions: Question[] }) {
  const p = tkpPattern(a, questions);
  if (!p) return null;
  const max = Math.max(...Object.values(p.chosen), 1);
  return (
    <section className="card space-y-2">
      <h2>Pola jawaban {SUBTEST_NAMES.TKP.replace('Tes ', '')}</h2>
      <p className="muted text-sm">
        Rata-rata skor {p.avgScore.toFixed(1)} dari 5 · {p.missedBest} dari {p.answered} jawaban bukan pilihan terbaik.
      </p>
      <div className="space-y-1">
        {([5, 4, 3, 2, 1] as const).map((s) => (
          <div key={s} className="flex items-center gap-2 text-sm">
            <span className="w-14 shrink-0">Skor {s}</span>
            <div className="flex-1">
              <ProgressBar value={p.chosen[s]} max={max} tone={s === 5 ? 'green' : 'brand'} />
            </div>
            <span className="w-6 shrink-0 text-right tabular-nums">{p.chosen[s]}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
