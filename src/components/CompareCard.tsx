import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { compareAttempts, signed, toPractise, type Change, type QuestionChange } from '../domain/compare';
import { isGraded, specOf } from '../domain/examPackage';
import { attemptPath } from '../domain/practice';
import type { Attempt, Question } from '../domain/types';
import { fmtSec } from '../engine/analytics';
import { startAttempt } from '../engine/attempts';
import { errorText } from '../engine/storage';
import { subtestClass } from './subtest';
import { SubtestBadge } from './ui';
import { fmtDate } from '../lib/format';

const GROUPS: { change: Change; title: string; tone: string }[] = [
  { change: 'worsened', title: 'Memburuk', tone: 'text-red-700 dark:text-red-300' },
  { change: 'still-wrong', title: 'Tetap salah', tone: 'text-amber-800 dark:text-amber-300' },
  { change: 'improved', title: 'Membaik', tone: 'text-lulus' },
];

/** The four counts, in reading order: good news first. */
const TALLY: { change: Change; title: string; tone: string }[] = [
  { change: 'improved', title: 'Membaik', tone: 'text-lulus' },
  { change: 'still-right', title: 'Tetap benar', tone: '' },
  { change: 'still-wrong', title: 'Tetap salah', tone: 'text-amber-800 dark:text-amber-300' },
  { change: 'worsened', title: 'Memburuk', tone: 'text-red-700 dark:text-red-300' },
];

/** A change in points, signed and coloured; zero stays plain. */
function Delta({ d }: { d: number }) {
  return (
    <td className={`py-2 pl-3 text-right font-bold ${d > 0 ? 'text-lulus' : d < 0 ? 'text-red-700 dark:text-red-400' : 'text-slate-600 dark:text-slate-400'}`}>{signed(d)}</td>
  );
}

/** What happened to one question between the two exams, in words. */
function describe(c: QuestionChange): string {
  const ans = (x: QuestionChange['before']) => x.answer ?? 'kosong';
  return isGraded(c.subtest) ? `skor ${c.before.score} → ${c.after.score} (${ans(c.before)} → ${ans(c.after)})` : `jawaban ${ans(c.before)} → ${ans(c.after)}`;
}

/**
 * The exam compared with an earlier exam on the same set (#46): scores, time, and which questions
 * changed. Questions that got worse or stayed wrong can be practised again in one click.
 */
export function CompareCard({ a, earlier, questions }: { a: Attempt; earlier: Attempt[]; questions: Question[] }) {
  const nav = useNavigate();
  const [withId, setWithId] = useState(earlier[0]?.id);
  const [error, setError] = useState('');
  const before = earlier.find((x) => x.id === withId) ?? earlier[0];
  if (!before) return null;
  const c = compareAttempts(before, a, questions);
  const count = (ch: Change) => c.changes.filter((x) => x.change === ch).length;
  const again = toPractise(c);
  const stem = new Map(questions.map((q) => [q.id, q.stem]));

  async function practise() {
    setError('');
    try {
      const p = await startAttempt(a.setId, { mode: 'practice', shuffleQuestions: false, durationMinutes: 0, filter: { questionIds: again } });
      nav(attemptPath(p));
    } catch (e) {
      setError(errorText(e));
    }
  }

  return (
    <section className="card space-y-3 md:p-6" aria-labelledby="compare-title">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <h2 id="compare-title">Dibanding percobaan sebelumnya</h2>
        {earlier.length > 1 && (
          <div>
            <label className="label" htmlFor="compare-with">
              Bandingkan dengan
            </label>
            <select id="compare-with" className="input w-auto" value={before.id} onChange={(e) => setWithId(e.target.value)}>
              {earlier.map((x) => (
                <option key={x.id} value={x.id}>
                  {fmtDate(x.startedAt)}, skor {x.result!.total}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>
      <p className="muted text-sm">Ujian {fmtDate(before.startedAt)} dibanding ujian ini, pada set yang sama.</p>

      <div className="overflow-x-auto">
        <table className="w-full text-sm tabular-nums">
          <thead>
            <tr className="border-b border-slate-200 text-left text-xs text-slate-600 dark:border-slate-800 dark:text-slate-400">
              <th scope="col" className="py-2 pr-3 font-semibold">
                Sub-tes
              </th>
              <th scope="col" className="px-3 py-2 text-right font-semibold">
                Sebelumnya
              </th>
              <th scope="col" className="px-3 py-2 text-right font-semibold">
                Sekarang
              </th>
              <th scope="col" className="py-2 pl-3 text-right font-semibold">
                Perubahan
              </th>
            </tr>
          </thead>
          <tbody className="rows">
            {c.perSubtest.map((s) => (
              <tr key={s.subtest}>
                <th scope="row" className="py-2 pr-3 text-left font-normal">
                  <span className={`st ${subtestClass(s.subtest)}`}>{s.subtest}</span>
                  <span className="sr-only"> {specOf(s.subtest).name}</span>
                </th>
                <td className="px-3 py-2 text-right text-slate-600 dark:text-slate-400">{s.before}</td>
                <td className="px-3 py-2 text-right font-bold">{s.after}</td>
                <Delta d={s.after - s.before} />
              </tr>
            ))}
            <tr className="border-t-2 border-slate-300 dark:border-slate-600">
              <th scope="row" className="py-2 pr-3 text-left font-extrabold">
                Skor total
              </th>
              <td className="px-3 py-2 text-right text-slate-600 dark:text-slate-400">{c.total.before}</td>
              <td className="px-3 py-2 text-right font-extrabold">{c.total.after}</td>
              <Delta d={c.total.after - c.total.before} />
            </tr>
          </tbody>
        </table>
      </div>
      <p className="muted text-[13px]">
        Durasi {fmtSec(c.durationMs.before)} menjadi {fmtSec(c.durationMs.after)}. Set yang sama, jadi soalnya bisa dibandingkan satu per satu.
      </p>

      <h3 className="pt-2 text-sm font-extrabold">Perubahan per soal</h3>
      <ul aria-hidden className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-slate-200 bg-slate-200 sm:grid-cols-4 dark:border-slate-800 dark:bg-slate-800">
        {TALLY.map((t) => (
          <li key={t.change} className="bg-white px-3 py-2.5 dark:bg-slate-900">
            <div className={`text-2xl font-extrabold tabular-nums ${t.tone}`}>{count(t.change)}</div>
            <div className="text-xs text-slate-600 dark:text-slate-400">{t.title}</div>
          </li>
        ))}
      </ul>
      <p className="sr-only">
        {count('improved')} membaik, {count('worsened')} memburuk, {count('still-wrong')} tetap salah, {count('still-right')} tetap benar.
      </p>
      {c.notInBoth > 0 && <p className="muted text-sm">{c.notInBoth} soal hanya ada di salah satu percobaan (set diubah) dan tidak dibandingkan.</p>}
      {c.changes.some((x) => isGraded(x.subtest)) && (
        <p className="muted text-xs">Soal TKP dan soal bertingkat lain dibandingkan dari skornya: naik berarti membaik, dan "tetap salah" berarti belum mendapat skor tertinggi.</p>
      )}

      {GROUPS.filter((g) => count(g.change)).map((g) => (
        <details key={g.change}>
          <summary className={`cursor-pointer text-sm font-medium ${g.tone}`}>
            {g.title} ({count(g.change)})
          </summary>
          <ul className="mt-2 space-y-1 text-sm">
            {c.changes
              .filter((x) => x.change === g.change)
              .map((x) => (
                <li key={x.id} className="flex items-start gap-2">
                  <SubtestBadge subtest={x.subtest} />
                  <span>
                    <b>Soal {x.no}</b>: {describe(x)}. <span className="muted">{(stem.get(x.id) ?? '').slice(0, 90)}</span>
                  </span>
                </li>
              ))}
          </ul>
        </details>
      ))}

      {again.length > 0 && (
        <div>
          <button className="btn btn-primary" onClick={() => void practise()}>
            Latih ulang {again.length} soal yang memburuk atau tetap salah
          </button>
          <p className="muted mt-1 text-xs">Mode Latihan: kunci dan pembahasan tampil setiap selesai menjawab. Soal yang salah juga sudah masuk Buku Kesalahan.</p>
        </div>
      )}
      {error && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
    </section>
  );
}
