import { useLiveQuery } from 'dexie-react-hooks';
import type { ReactNode } from 'react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { isGraded } from '../domain/examPackage';
import type { TopicResult } from '../domain/types';
import { db, useSettings } from '../db';
import { attemptMode, attemptPath, examAttempts } from '../domain/practice';
import { getReviewDays } from '../engine/review';
import { weakFocus } from '../engine/today';
import { dueQueue, isDue } from '../engine/srs';
import { BackupReminderCard } from '../components/BackupReminder';
import { StorageWarningCard } from '../components/StorageCard';
import { StreakCard } from '../components/StreakCard';
import { ReadinessCard, StudyPlanCard } from '../components/StudyPlanCard';
import { WhatsNewButton } from '../components/WhatsNewButton';
import { Badge } from '../components/ui';
import { BigScore, ScoreBoard } from '../components/ScoreBoard';
import { resultRows, subtestClass } from '../components/subtest';
import { MAX_PER_QUESTION } from '../domain/scoring';
import { fmtDate, passedWord } from '../lib/format';

export default function Dashboard() {
  const settings = useSettings();
  const data = useLiveQuery(async () => {
    const [sets, questions, keys, attempts, reviews, reviewDays] = await Promise.all([
      db.sets.orderBy('updatedAt').reverse().limit(4).toArray(),
      db.questions.count(),
      db.keys.count(),
      db.attempts.orderBy('startedAt').reverse().toArray(),
      db.reviews.toArray(),
      getReviewDays(),
    ]);
    const setCount = await db.sets.count();
    const flagged = await db.questions.filter((q) => q.flags.some((f) => f.severity === 'warn')).count();
    const weak = await weakFocus(attempts);
    return { sets, setCount, questions, keys, attempts, flagged, reviews, reviewDays, weak, now: Date.now() };
  });
  if (!data) return null;
  const finished = data.attempts.filter((a) => a.result);
  const last = examAttempts(finished)[0];
  const inProgress = data.attempts.find((a) => !a.finishedAt);
  const reviewToday = dueQueue(data.reviews, data.now, settings.reviewDailyLimit).length;
  const reviewDue = data.reviews.filter((r) => isDue(r, data.now)).length;

  // Without a plan, today's reviews and weak topics form the target list; with one, the plan card has them.
  const plan = settings.studyPlan;
  const passing = settings.passing;
  const counts = settings.counts;
  // The exam before the last on the same set, for "naik 36 poin".
  const previous = last && examAttempts(finished).find((a) => a.id !== last.id && a.setId === last.setId && a.result);
  const delta = last?.result && previous?.result ? last.result.total - previous.result.total : undefined;
  const failed = last?.result?.perSubtest.filter((s) => s.passed === false).map((s) => s.subtest) ?? [];
  const today = new Date(data.now).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' });
  const newcomer = data.keys === 0 && !finished.length && !data.sets.length;
  // An exam (not a practice) finished today ticks the first target.
  const examToday = examAttempts(finished).find((a) => sameDay(a.finishedAt ?? a.startedAt, data.now));
  const weakTopic = data.weak && finished[0]?.result?.topics.find((t) => t.topic === data.weak!.topics[0]);

  const streak = <StreakCard settings={settings} attempts={finished} reviews={data.reviews} reviewDays={data.reviewDays} now={data.now} />;

  return (
    <div className="space-y-6 short:space-y-4">
      {/* First, so its strip sits flush at the top of the page. */}
      <BackupReminderCard />
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
        <div className="min-w-0">
          {/* Phones: the date sits in the top bar and the board says what the heading says. */}
          <p className="mb-1 text-sm text-slate-600 max-md:hidden dark:text-slate-400">{today}</p>
          <h1 className="max-md:sr-only">{last?.result ? 'Posisi Anda terhadap ambang batas' : 'Seberapa jauh Anda dari ambang batas?'}</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <WhatsNewButton />
          {/* A newcomer has one thing to do, the button on the board; the rest waits until there is something to practise. */}
          {!newcomer && (
            <>
              <Link className="btn max-md:hidden" to="/simulation">
                Latihan ujian
              </Link>
              <Link className="btn btn-primary max-md:hidden" to="/new">
                Buat soal
              </Link>
            </>
          )}
        </div>
      </div>

      <StorageWarningCard />

      {last?.result ? (
        <ScoreBoard
          id="board-title"
          label={<>Ujian terakhir, {last.setName}</>}
          total={<BigScore value={last.result.total} max={`/${last.result.maxTotal}`} />}
          status={
            <>
              {last.result.passedAll !== undefined && (
                <p className={`font-bold ${last.result.passedAll ? 'text-lulus' : 'text-red-700 dark:text-red-400'}`}>
                  {last.result.passedAll ? `✓ Lulus ${passedWord(last.result.perSubtest.length)} ambang batas` : `Belum lulus ambang batas ${failed.join(' dan ')}`}
                  {delta !== undefined && delta !== 0 && (
                    <span aria-hidden className="md:hidden">
                      , {delta > 0 ? 'naik' : 'turun'} {Math.abs(delta)} poin
                    </span>
                  )}
                </p>
              )}
              {delta !== undefined && delta !== 0 && (
                <p className="mt-0.5 text-[13px] text-slate-600 tabular-nums max-md:sr-only dark:text-slate-400">
                  {delta > 0 ? 'Naik' : 'Turun'} {Math.abs(delta)} poin dari ujian sebelumnya ({previous!.result!.total})
                </p>
              )}
            </>
          }
          caption={
            <>
              <span>Garis tegak adalah ambang batas tiap sub-tes</span>
              <span>{fmtDate(last.finishedAt ?? last.startedAt)}</span>
            </>
          }
          rows={resultRows(last.result)}
          actions={
            <>
              <Link className="btn btn-sm" to={attemptPath(last)}>
                Lihat laporan
              </Link>
              <Link className="btn btn-sm" to={`/simulation?set=${last.setId}`}>
                Ulangi set ini
              </Link>
            </>
          }
        />
      ) : (
        <ScoreBoard
          id="board-title"
          label="Belum ada skor"
          total={<BigScore value="–" max={`dari ${SKD.reduce((a, s) => a + counts[s] * MAX_PER_QUESTION, 0)}`} muted />}
          status={
            <>
              <p className="text-slate-600 dark:text-slate-400">Satu latihan singkat cukup untuk menempatkan skor Anda pada tiga garis di samping.</p>
              <div className="mt-5 flex flex-col items-start gap-2">
                <TryFigural />
                <span className="text-[13px] text-slate-600 dark:text-slate-400">Gratis, tanpa API key, sekitar 10 menit</span>
              </div>
            </>
          }
          caption={<span>Ambang batas SKD CPNS. Skor Anda akan muncul sebagai batang berwarna.</span>}
          rows={SKD.map((s) => ({ subtest: s, max: counts[s] * MAX_PER_QUESTION, passing: passing[s] }))}
        />
      )}

      {data.keys === 0 && !finished.length && (
        <section aria-labelledby="start-title">
          <h2 id="start-title">Untuk soal TWK, TIU, dan TKP buatan AI</h2>
          <ol className="mt-4 grid gap-6 md:grid-cols-3 md:gap-0">
            {[
              [
                'Simpan API key',
                'Buat API key gratis di Google AI Studio, lalu tempel di halaman API Key.',
                <Link key="k" className="btn btn-primary" to="/keys">
                  Tempel API key
                </Link>,
              ],
              ['Buat Latihan Singkat', '30 soal, 10 per sub-tes. Pembuatan sekitar 3 sampai 9 menit.', null],
              ['Kerjakan seperti CAT', '27 menit dengan timer, lalu lihat skor terhadap ambang batas.', null],
            ].map(([title, text, action], i) => (
              <li key={i} className="md:border-l md:border-slate-200 md:px-7 md:first:border-l-0 md:first:pl-0 dark:md:border-slate-800">
                <span
                  className={`mb-3 flex h-8 w-8 items-center justify-center rounded-full border-2 border-navy text-sm font-extrabold dark:border-slate-100 ${i === 0 ? 'bg-navy text-white dark:bg-slate-100 dark:text-slate-950' : ''}`}
                >
                  {i + 1}
                </span>
                <h3 className="text-base font-extrabold">{title}</h3>
                <p className="muted mt-1 mb-3">{text}</p>
                {action}
              </li>
            ))}
          </ol>
          <p className="muted mt-6">
            Sudah punya bundel soal dari teman atau bimbel?{' '}
            <Link to="/import" className="text-brand-600 underline underline-offset-2 dark:text-brand-300">
              Impor bundel
            </Link>
            , soalnya langsung bisa dikerjakan.
          </p>
        </section>
      )}

      {(data.keys > 0 || finished.length > 0 || plan) && (
        <div className="grid gap-8 lg:grid-cols-[1.25fr_1fr] lg:gap-11">
          <div className="space-y-6">
            {plan && streak}
            {plan ? (
              <StudyPlanCard settings={settings} attempts={data.attempts} reviews={data.reviews} weak={data.weak} now={data.now} />
            ) : (
              <section aria-labelledby="today-title">
                <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                  <h2 id="today-title">Target hari ini</h2>
                  {streak}
                </div>
                <ul className="rows mt-3 border-y border-slate-200 dark:border-slate-800">
                  {(examToday || data.sets.length > 0 || !finished.length) && (
                    <TodayRow
                      done={!!examToday}
                      title="Kerjakan satu latihan ujian"
                      text={
                        examToday
                          ? `Selesai pukul ${new Date(examToday.finishedAt ?? examToday.startedAt).toLocaleTimeString('id-ID', { timeStyle: 'short' })}`
                          : finished.length
                            ? 'Ujian dengan timer, seperti CAT sungguhan.'
                            : 'Setelah itu skor Anda muncul pada garis ambang batas di atas.'
                      }
                      action={
                        examToday ? null : (
                          <Link className={`btn btn-sm ${finished.length ? '' : 'btn-primary'}`} to={data.sets.length ? '/simulation' : '/new'}>
                            {data.sets.length ? 'Mulai latihan ujian' : 'Buat set pertama'}
                          </Link>
                        )
                      }
                    />
                  )}
                  {data.reviews.length > 0 && (
                    <TodayRow
                      done={reviewToday === 0}
                      title={reviewToday > 0 ? `Ulang ${reviewToday} soal di Buku Kesalahan` : 'Ulangan hari ini selesai'}
                      text={
                        reviewToday > 0
                          ? `Soal yang salah, kosong, atau ragu-ragu${reviewDue > reviewToday ? ` (${reviewDue} jatuh tempo, batas harian ${settings.reviewDailyLimit})` : ''}`
                          : 'Soal berikutnya muncul sesuai jadwal.'
                      }
                      action={
                        <Link className={`btn btn-sm ${reviewToday > 0 ? 'btn-primary' : ''}`} to={reviewToday > 0 ? '/review' : '/review?tab=semua'}>
                          {reviewToday > 0 ? 'Mulai ulangan' : 'Buku Kesalahan'}
                        </Link>
                      }
                    />
                  )}
                  {data.weak && (
                    <TodayRow
                      title={`Latih topik terlemah: ${data.weak.topics.slice(0, 2).join(', ')}${data.weak.topics.length > 2 ? ', dan lainnya' : ''}`}
                      text={
                        weakTopic ? (
                          <>
                            <span className={`st ${subtestClass(weakTopic.subtest)}`}>{weakTopic.subtest}</span>, {weakLine(weakTopic)}
                          </>
                        ) : (
                          'Dari ujian terakhir Anda.'
                        )
                      }
                      action={
                        <Link className="btn btn-sm" to={`/simulation?set=${data.weak.setId}&mode=practice&topics=${encodeURIComponent(data.weak.topics.join('|'))}`}>
                          Latih
                        </Link>
                      }
                    />
                  )}
                </ul>
                {finished.length > 0 && (
                  <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
                    Punya tanggal ujian?{' '}
                    <Link className="text-brand-600 underline underline-offset-2 dark:text-brand-300" to="/settings">
                      Buat rencana belajar
                    </Link>{' '}
                    agar target harian dan hitung mundur muncul di sini.
                  </p>
                )}
              </section>
            )}
          </div>

          <div className="space-y-6">
            <section aria-labelledby="sets-title">
              <div className="card-head mb-1">
                <h2 id="sets-title">Set terbaru</h2>
                {data.setCount > 0 && (
                  <Link className="card-link" to="/sets">
                    Semua set
                  </Link>
                )}
              </div>
              {inProgress && (
                <div className="my-2 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg bg-kuning-pucat/70 px-3 py-2 dark:bg-tanah">
                  <div className="min-w-0 flex-1 text-sm">
                    <span className="font-bold">{attemptMode(inProgress) === 'practice' ? 'Latihan belum selesai' : 'Latihan ujian belum selesai'}</span>
                    <span className="block truncate text-[13px] text-slate-600 dark:text-slate-300">{inProgress.setName}</span>
                  </div>
                  <Link className="btn btn-primary btn-sm" to={attemptPath(inProgress)}>
                    Lanjutkan
                  </Link>
                </div>
              )}
              {data.sets.length === 0 ? (
                <p className="muted border-t border-slate-200 pt-3 dark:border-slate-800">
                  Belum ada set. Punya bundel soal?{' '}
                  <Link to="/import" className="text-brand-600 underline underline-offset-2 dark:text-brand-300">
                    Impor bundel
                  </Link>
                  , soalnya langsung bisa dikerjakan.
                </p>
              ) : (
                <ul className="rows border-y border-slate-200 dark:border-slate-800">
                  {data.sets.map((s) => (
                    <li key={s.id} className="flex items-center gap-3 py-3">
                      <Link to={`/sets/${s.id}`} className="min-w-0 flex-1 hover:underline">
                        <span className="block truncate font-bold">{s.name}</span>
                        <span className="block text-[13px] text-slate-600 dark:text-slate-400">
                          {s.questionIds.length} soal, dibuat {madeWhen(s.createdAt, data.now)}
                        </span>
                      </Link>
                      {s.status === 'ready' && s.questionIds.length > 0 ? (
                        <Link className="btn btn-sm" to={`/simulation?set=${s.id}`} aria-label={`Kerjakan ${s.name}`}>
                          Kerjakan
                        </Link>
                      ) : (
                        <StatusBadge status={s.status} />
                      )}
                    </li>
                  ))}
                </ul>
              )}
              {data.questions > 0 && (
                <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">Bank Soal berisi {data.questions} soal. Set baru dari bank tidak memakai kuota AI.</p>
              )}
              {data.flagged > 0 && (
                <p className="mt-3 text-[13px] text-amber-800 dark:text-amber-300">
                  {data.flagged} soal di Bank Soal ditandai perlu dicek.{' '}
                  <Link className="underline" to="/bank">
                    Lihat
                  </Link>
                </p>
              )}
            </section>
            <ReadinessCard settings={settings} attempts={finished} />
          </div>
        </div>
      )}
    </div>
  );
}

const SKD = ['TWK', 'TIU', 'TKP'] as const;

/** One target on the dashboard: a check box that fills when done, the task, and its button. */
function TodayRow({ title, text, action, done }: { title: string; text: ReactNode; action: ReactNode; done?: boolean }) {
  return (
    // Phones: no check box, and the button goes under the text.
    <li className="grid grid-cols-1 justify-items-start gap-2.5 py-3.5 sm:grid-cols-[1.375rem_1fr_auto] sm:items-center sm:justify-items-stretch sm:gap-3.5">
      <span
        aria-hidden
        className={`flex h-[18px] w-[18px] max-sm:hidden items-center justify-center rounded-[5px] border-2 text-[11px] font-black ${done ? 'border-navy bg-navy text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-950' : 'border-slate-300 dark:border-slate-600'}`}
      >
        {done ? '✓' : ''}
      </span>
      <div className="min-w-0">
        <div className={`font-bold ${done ? 'text-slate-600 line-through dark:text-slate-400' : ''}`}>
          {done && <span className="sr-only">Selesai: </span>}
          {title}
        </div>
        <div className="text-[13px] text-slate-600 dark:text-slate-400">{text}</div>
      </div>
      {action}
    </li>
  );
}

const sameDay = (a: number, b: number) => new Date(a).toDateString() === new Date(b).toDateString();

/** "hari ini", "kemarin", or the date. */
function madeWhen(t: number, now: number): string {
  if (sameDay(t, now)) return 'hari ini';
  if (sameDay(t, now - 86_400_000)) return 'kemarin';
  return new Date(t).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
}

/** How the weak topic went in the last attempt: wrong answers, or for TKP the score. */
function weakLine(t: TopicResult): string {
  if (isGraded(t.subtest)) return `skor ${t.score} dari ${t.max}`;
  const right = t.total ? Math.round((t.score / t.max) * t.total) : 0;
  return `${t.total - right} dari ${t.total} soal salah`;
}

/** Ten figural TIU questions drawn by the app, no key needed: the quickest way to a first score. */
function TryFigural() {
  const nav = useNavigate();
  const [busy, setBusy] = useState(false);
  async function start() {
    setBusy(true);
    try {
      const { createFiguralSet } = await import('../engine/sets');
      const set = await createFiguralSet('Coba TIU bergambar', [
        { topic: 'Deret Figural', difficulty: 'sedang', count: 4 },
        { topic: 'Analogi Figural', difficulty: 'sedang', count: 3 },
        { topic: 'Matriks Figural', difficulty: 'sedang', count: 3 },
      ]);
      nav(`/simulation?set=${set.id}&mode=practice`);
    } finally {
      setBusy(false);
    }
  }
  return (
    <button className="btn btn-primary" disabled={busy} onClick={() => void start()}>
      {busy ? 'Menyiapkan…' : 'Coba 10 soal TIU bergambar'}
    </button>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, [string, 'green' | 'amber' | 'blue' | 'slate']> = {
    ready: ['siap', 'green'],
    generating: ['membuat…', 'blue'],
    paused: ['dijeda', 'amber'],
    draft: ['draf', 'slate'],
  };
  const [label, tone] = map[status] ?? [status, 'slate'];
  return <Badge tone={tone}>{label}</Badge>;
}
