import { SAAS } from '../lib/supabase';
import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { db } from '../db';
import { getBackupState } from '../db/backup';
import { isCorrect, scoreQuestion, weakTopics } from '../domain/scoring';
import { attemptMode } from '../domain/practice';
import type { OptionLabel, Question } from '../domain/types';
import { mistakesInAttempt } from '../engine/srs';
import { attemptQuestions } from '../engine/attempts';
import { startGeneration } from '../engine/generator';
import { createFiguralSet, createRemedialSet } from '../engine/sets';
import { figuralMisses } from '../domain/figuralNames';
import { DrillCard, Recommendations, TempoCard, TimingCard, TkpCard, UnsureCard } from '../components/Analysis';
import { drillPath } from '../domain/trik';
import { CompareCard } from '../components/CompareCard';
import { earlierExams } from '../domain/compare';
import { fmtSec } from '../engine/analytics';
import { QuestionCard } from '../components/QuestionCard';
import { AnswerGrid } from '../components/AnswerGrid';
import { opensGroup, passageLabel } from '../domain/groups';
import { FeedbackDialog } from '../components/FeedbackDialog';
import { BackupButtons } from '../components/BackupButtons';
import { TopStrip } from '../components/TopStrip';
import { Badge, Empty, ProgressBar, SubtestBadge } from '../components/ui';
import { BigScore, ScoreBoard } from '../components/ScoreBoard';
import { resultRows } from '../components/subtest';
import { tabAwaySummary } from '../domain/catMode';
import type { TabAway } from '../domain/types';
import { isGraded, maxPerQuestion } from '../domain/examPackage';
import { fmtWhen, passedWord } from '../lib/format';

/** Figural mistakes by kind of question, each with practice of just that kind (made on the device, no AI). */
function FiguralCard({ questions, answers }: { questions: Question[]; answers: Record<string, OptionLabel> }) {
  const nav = useNavigate();
  const [busy, setBusy] = useState('');
  const misses = figuralMisses(questions, answers);
  if (!misses.length) return null;
  async function practise(m: (typeof misses)[number]) {
    setBusy(m.archetype);
    try {
      const set = await createFiguralSet(`Latihan pola: ${m.name}`, [{ topic: m.topic, difficulty: m.difficulty, count: 5, archetypes: [m.archetype] }]);
      nav(`/simulation?set=${set.id}&mode=practice`);
    } finally {
      setBusy('');
    }
  }
  return (
    <section className="card">
      <h2>Pola yang perlu dilatih</h2>
      <p className="muted mt-1 text-xs">Soal TIU gambar dan tabel angka yang salah atau kosong, menurut jenisnya. Latihannya dibuat langsung oleh aplikasi, tanpa AI.</p>
      <ul className="mt-2 space-y-2">
        {misses.slice(0, 6).map((m) => (
          <li key={m.archetype} className="flex flex-wrap items-center gap-2 text-sm">
            <span className="mr-auto">
              {m.name} <span className="muted">({m.topic})</span>
            </span>
            <span className="muted text-xs">
              {m.wrong} dari {m.total} salah
            </span>
            <button className="btn btn-sm" disabled={!!busy} onClick={() => void practise(m)}>
              {busy === m.archetype ? 'Membuat…' : 'Latih 5 soal'}
            </button>
            <a className="text-brand-600 dark:text-brand-300 text-xs underline" href={`#/lab?resep=${encodeURIComponent(m.archetype)}`}>
              Lab Pola
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** What Mode CAT recorded. Shown, never scored. */
function CatModeCard({ aways, lockedOrder }: { aways?: TabAway[]; lockedOrder: boolean }) {
  const t = tabAwaySummary(aways);
  return (
    <section className="card space-y-1 text-sm" aria-labelledby="cat-mode-title">
      <h2 id="cat-mode-title">Mode CAT</h2>
      <p>
        {t.count === 0
          ? 'Tidak pernah meninggalkan halaman ujian.'
          : `Meninggalkan halaman ujian ${t.count} kali, total ${fmtSec(t.totalMs)}${t.count > 1 ? ` (terlama ${fmtSec(t.longestMs)})` : ''}.`}
      </p>
      {lockedOrder && <p className="muted">Urutan sub-tes dikunci.</p>}
      <p className="muted text-xs">Hanya catatan untuk Anda; nilai tidak dikurangi.</p>
    </section>
  );
}

export default function ScoreReport() {
  const { attemptId = '' } = useParams();
  const nav = useNavigate();
  const data = useLiveQuery(async () => {
    const a = await db.attempts.get(attemptId);
    if (!a) return null;
    const questions = await attemptQuestions(a);
    // Counted from the notebook itself, so attempts finished before it existed show nothing.
    const inNotebook = (await db.reviews.bulkGet(mistakesInAttempt(questions, a.answers, a.flagged))).filter(Boolean).length;
    const earlier = earlierExams(a, await db.attempts.where('setId').equals(a.setId).toArray());
    return { a, questions, inNotebook, earlier };
  }, [attemptId]);
  // A list of explanations, or one number picked on the grid.
  const [review, setReview] = useState<'none' | 'wrong' | 'all' | number>('none');
  const oneRef = useRef<HTMLDivElement>(null);
  function pick(i: number) {
    setReview(i);
    // After the card renders: bring it into view and give it focus, so its explanation is read next.
    requestAnimationFrame(() => {
      oneRef.current?.scrollIntoView({ block: 'start', behavior: 'smooth' });
      oneRef.current?.focus({ preventScroll: true });
    });
  }
  // From the notebook: "?soal=<id>" opens that question's explanation, once the attempt has loaded.
  const [params] = useSearchParams();
  const linked = params.get('soal');
  const linkedIndex = linked && data ? data.questions.findIndex((q) => q.id === linked) : -1;
  useEffect(() => {
    if (linkedIndex >= 0) pick(linkedIndex);
    // Once per link: picking another number afterwards is the learner's choice.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [linkedIndex]);
  const [busy, setBusy] = useState(false);
  const [feedbackFor, setFeedbackFor] = useState<Question | null>(null);

  if (data === undefined) return null;
  if (!data?.a.result) return <Empty title="Hasil tidak ditemukan" />;
  const { a, questions, inNotebook, earlier } = data;
  const r = a.result!;
  const weak = weakTopics(r.topics);
  const durationMs = (a.finishedAt ?? a.endsAt) - a.startedAt;
  const practice = attemptMode(a) === 'practice';

  async function remedial() {
    setBusy(true);
    const set = await createRemedialSet(weak.slice(0, 6), 5, a.questionIds);
    if (set.batches.length) void startGeneration(set.id);
    nav(`/sets/${set.id}`);
  }

  const reviewList = questions.map((q, i) => ({ q, i })).filter(({ q, i }) => review === 'all' || review === i || (review === 'wrong' && !isCorrect(q, a.answers[q.id])));
  const one = typeof review === 'number' ? review : undefined;

  const shownQuestions = reviewList.map((x) => x.q);

  return (
    <div className="space-y-6">
      {/* First, so its strip sits flush at the top of the page. */}
      <BackupNudge finishedAt={a.finishedAt} />
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1>Laporan skor {practice && <Badge tone="blue">{a.drill ? 'Drill Kilat' : 'Latihan'}</Badge>}</h1>
          <p className="muted mt-1">
            {a.setName}, dikerjakan {fmtWhen(a.startedAt)}
            <span className="sr-only">, durasi {fmtSec(durationMs)}</span>
          </p>
        </div>
        <div className="flex gap-2">
          <Link className="btn" to="/progress">
            Progres
          </Link>
          {a.drill ? (
            <Link className="btn btn-primary" to={drillPath(a.drill.topic)}>
              Drill lagi
            </Link>
          ) : (
            <Link className="btn btn-primary" to={`/simulation?set=${a.setId}${practice ? '&mode=practice' : ''}`}>
              {practice ? 'Ulangi latihan' : 'Ulangi ujian'}
            </Link>
          )}
        </div>
      </div>

      <DrillCard a={a} questions={questions} />
      {a.catMode && <CatModeCard aways={a.tabAways} lockedOrder={!!a.lockedOrder} />}

      <ScoreBoard
        id="total-title"
        label="Skor total"
        total={<BigScore value={r.total} max={`/${r.maxTotal}`} />}
        status={
          <>
            {!practice && r.passedAll !== undefined && (
              <p className={`font-bold ${r.passedAll ? 'text-lulus' : 'text-red-700 dark:text-red-400'}`}>
                {r.passedAll
                  ? `✓ Lulus ${passedWord(r.perSubtest.length)} ambang batas`
                  : `Belum lulus ambang batas ${r.perSubtest
                      .filter((s) => s.passed === false)
                      .map((s) => s.subtest)
                      .join(' dan ')}`}
              </p>
            )}
            <p className="mt-1.5 text-[13px] text-slate-600 dark:text-slate-400">
              {practice
                ? 'Hasil latihan: kunci tampil setiap selesai menjawab, jadi skor ini tidak masuk grafik skor ujian di Progres.'
                : r.passedAll === undefined
                  ? 'Ujian ini tidak memakai ambang batas: kelulusan ditentukan peringkat nilai di antara peserta.'
                  : 'Kelulusan SKD mensyaratkan setiap sub-tes mencapai ambang batasnya, bukan hanya total.'}
            </p>
            {inNotebook > 0 && (
              <p className="mt-3 text-[13px]">
                {inNotebook} soal yang salah, kosong, atau ragu-ragu masuk{' '}
                <Link className="text-brand-600 underline dark:text-brand-300" to="/review">
                  Buku Kesalahan
                </Link>{' '}
                untuk diulang terjadwal.
              </p>
            )}
          </>
        }
        rows={resultRows(r, (s) => (
          <>
            {isGraded(s.subtest) ? `${s.correct} opsi skor ${maxPerQuestion(s.subtest)}` : `${s.correct} benar`}, {s.answered}/{s.total} dijawab
          </>
        ))}
      />

      {!practice && earlier.length > 0 && <CompareCard a={a} earlier={earlier} questions={questions} />}

      <Recommendations a={a} questions={questions} />

      <div className="grid gap-4 md:grid-cols-2">
        <section className="card">
          <h2>Topik lemah</h2>
          {weak.length === 0 ? (
            <p className="muted mt-2">Tidak ada topik di bawah 60%. Bagus!</p>
          ) : (
            <>
              <ul className="mt-2 space-y-2">
                {weak.slice(0, 8).map((t) => (
                  <li key={t.subtest + t.topic}>
                    <div className="flex justify-between text-sm">
                      <span>
                        <SubtestBadge subtest={t.subtest} /> {t.topic}
                      </span>
                      <span>{Math.round((t.score / t.max) * 100)}%</span>
                    </div>
                    <ProgressBar value={t.score} max={t.max} tone="red" />
                  </li>
                ))}
              </ul>
              <div className="mt-3 flex flex-wrap gap-2">
                <Link className="btn" to={`/simulation?set=${a.setId}&mode=practice&topics=${encodeURIComponent(weak.map((t) => t.topic).join('|'))}`}>
                  Latih ulang topik ini
                </Link>
                <button className="btn btn-primary" disabled={busy} onClick={remedial}>
                  Buat set latihan topik lemah
                </button>
              </div>
              <p className="muted mt-1 text-xs">
                "Latih ulang" memakai soal set ini dengan pembahasan langsung. "Buat set" mengambil soal lain dari bank soal dulu; AI hanya dipakai bila bank kurang.
              </p>
            </>
          )}
        </section>
        <TimingCard a={a} questions={questions} practice={practice} />
      </div>

      {/* A drill is one type: its own card already sets the time against the target. */}
      {!a.drill && <TempoCard a={a} questions={questions} />}
      <FiguralCard questions={questions} answers={a.answers} />

      <div className="grid gap-4 md:grid-cols-2">
        <UnsureCard a={a} questions={questions} />
        <TkpCard a={a} questions={questions} />
      </div>

      <section className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="mr-auto">Tinjau jawaban</h2>
          <button className="chip" aria-pressed={review === 'wrong'} onClick={() => setReview('wrong')}>
            Salah / kosong
          </button>
          <button className="chip" aria-pressed={review === 'all'} onClick={() => setReview('all')}>
            Semua
          </button>
          {review !== 'none' && (
            <button className="chip" onClick={() => setReview('none')}>
              Sembunyikan
            </button>
          )}
        </div>
        <AnswerGrid questions={questions} answers={a.answers} flagged={a.flagged} current={one} onPick={pick} />
        {one !== undefined && (
          <div ref={oneRef} tabIndex={-1} className="grid scroll-mt-20 md:scroll-mt-4 grid-cols-[1fr_auto_1fr] items-center gap-2 outline-none">
            <div>
              {one > 0 && (
                <button className="btn btn-sm" onClick={() => pick(one - 1)}>
                  ‹ Soal {one}
                </button>
              )}
            </div>
            <span className="text-center text-sm font-semibold">
              Pembahasan soal {one + 1} dari {questions.length}
            </span>
            <div className="text-right">
              {one < questions.length - 1 && (
                <button className="btn btn-sm" onClick={() => pick(one + 1)}>
                  Soal {one + 2} ›
                </button>
              )}
            </div>
          </div>
        )}
        {review !== 'none' &&
          reviewList.map(({ q, i }) => {
            const ans = a.answers[q.id];
            return (
              <QuestionCard
                key={q.id}
                q={q}
                index={i}
                mode="pembahasan"
                showFlags={false}
                passage={one !== undefined || opensGroup(shownQuestions, q) ? 'open' : 'closed'}
                passageLabel={passageLabel(questions, q)}
                userAnswer={a.answers[q.id]}
                timeMs={a.timeSpent[q.id]}
                onFeedback={() => setFeedbackFor(q)}
                actions={
                  <Badge tone={isCorrect(q, ans) ? 'green' : 'red'}>
                    Jawaban Anda: {ans ?? '—'}, skor {scoreQuestion(q, ans)}
                  </Badge>
                }
              />
            );
          })}
      </section>
      {feedbackFor && <FeedbackDialog q={feedbackFor} onClose={() => setFeedbackFor(null)} />}
    </div>
  );
}

/**
 * Right after an exam or practice is the moment its result is worth the most and is still only in this
 * browser: offer a backup here, until one is made after it. Hidden while saving to a file automatically works.
 */
function BackupNudge({ finishedAt }: { finishedAt?: number }) {
  const state = useLiveQuery(async () => (SAAS ? null : getBackupState()), []);
  if (!state || !finishedAt) return null;
  if ((state.lastBackupAt ?? 0) >= finishedAt) return null;
  if (state.auto && !state.auto.error) return null;
  return (
    <TopStrip label="Cadangan">
      <div className="min-w-0 flex-1 basis-64">
        <b>Hasil ini baru tersimpan di browser ini.</b> Unduh cadangan agar riwayat dan Buku Kesalahan tidak hilang.
      </div>
      <div className="flex flex-wrap gap-2">
        <BackupButtons small />
      </div>
    </TopStrip>
  );
}
