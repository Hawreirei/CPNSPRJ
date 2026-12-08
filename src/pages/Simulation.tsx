import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { db } from '../db';
import type { Attempt, OptionLabel, Question } from '../domain/types';
import { attemptQuestions, finishAttempt } from '../engine/attempts';
import { attemptMode } from '../domain/practice';
import { CellView } from '../components/FigureView';
import { StemMedia } from '../components/DataView';
import { PassageView } from '../components/PassageView';
import { passageLabel } from '../domain/groups';
import { RichText } from '../components/RichText';
import { Modal, SubtestBadge } from '../components/ui';
import { allowedRange, canGo, nextSection } from '../domain/catMode';
import { fmtSec } from '../engine/analytics';
import { specOf } from '../domain/examPackage';
import { subtestClass } from '../components/subtest';

const fullscreenSupported = () => typeof document !== 'undefined' && !!document.fullscreenEnabled;
const exitFullscreen = () => {
  if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
};

export default function Simulation() {
  const { attemptId = '' } = useParams();
  const nav = useNavigate();
  const [attempt, setAttemptState] = useState<Attempt | null>(null);
  // Ref mirrors state so rapid key presses never act on a stale attempt.
  const attemptRef = useRef<Attempt | null>(null);
  const setAttempt = (a: Attempt) => {
    attemptRef.current = a;
    setAttemptState(a);
  };
  const [questions, setQuestions] = useState<Question[]>([]);
  const [now, setNow] = useState(Date.now());
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [gridOpen, setGridOpen] = useState(false);
  /** Mode CAT with a locked order: the next sub-test block, while its confirmation is open. */
  const [sectionAsk, setSectionAsk] = useState<number | null>(null);
  /** Mode CAT: how long the tab was just hidden, while the notice is open. */
  const [awayMs, setAwayMs] = useState<number | null>(null);
  const [fullscreen, setFullscreen] = useState(() => !!document.fullscreenElement);
  const hiddenAt = useRef<number | null>(null);
  const enteredAt = useRef(Date.now());
  // On every question change, focus moves to its heading so screen readers announce it.
  const headingRef = useRef<HTMLHeadingElement>(null);
  const currentIndex = attempt?.currentIndex;
  useEffect(() => {
    if (currentIndex !== undefined) headingRef.current?.focus({ preventScroll: true });
  }, [currentIndex]);
  const submitting = useRef(false);

  useEffect(() => {
    (async () => {
      const a = await db.attempts.get(attemptId);
      if (!a) return;
      if (a.result) {
        nav(`/results/${a.id}`, { replace: true });
        return;
      }
      if (attemptMode(a) === 'practice') {
        nav(`/practice/${a.id}`, { replace: true });
        return;
      }
      setQuestions(await attemptQuestions(a));
      setAttempt(a);
      enteredAt.current = Date.now();
    })();
  }, [attemptId, nav]);

  /** Persist a patch and credit time spent on the current question. */
  const commit = useCallback(
    (patch: Partial<Attempt>) => {
      const a = attemptRef.current;
      if (!a) return;
      const q = questions[a.currentIndex];
      const spent = Date.now() - enteredAt.current;
      enteredAt.current = Date.now();
      const timeSpent = q ? { ...a.timeSpent, [q.id]: (a.timeSpent[q.id] ?? 0) + spent } : a.timeSpent;
      const next = { ...a, timeSpent, ...patch };
      setAttempt(next);
      void db.attempts.update(a.id, { timeSpent: next.timeSpent, answers: next.answers, flagged: next.flagged, currentIndex: next.currentIndex });
    },
    [questions],
  );

  const submit = useCallback(async () => {
    const a = attemptRef.current;
    if (!a || submitting.current) return;
    submitting.current = true;
    commit({});
    await db.attempts.update(a.id, { answers: attemptRef.current!.answers, timeSpent: attemptRef.current!.timeSpent, flagged: attemptRef.current!.flagged });
    await finishAttempt(a.id);
    exitFullscreen();
    nav(`/results/${a.id}`, { replace: true });
  }, [commit, nav]);

  useEffect(() => {
    const onChange = () => setFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  // Mode CAT: note every time the exam tab is hidden. Leaving full screen is not leaving the tab.
  const catMode = !!attempt?.catMode;
  useEffect(() => {
    if (!catMode) return;
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') {
        hiddenAt.current = Date.now();
        return;
      }
      const at = hiddenAt.current;
      hiddenAt.current = null;
      const a = attemptRef.current;
      if (at === null || !a || a.result) return;
      const ms = Date.now() - at;
      const tabAways = [...(a.tabAways ?? []), { at, ms }];
      attemptRef.current = { ...a, tabAways };
      setAttemptState(attemptRef.current);
      void db.attempts.update(a.id, { tabAways });
      setAwayMs(ms);
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [catMode]);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (attempt && now >= attempt.endsAt) void submit();
  }, [now, attempt, submit]);

  useEffect(() => {
    if (!attempt) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return;
      const k = e.key.toUpperCase();
      const cur = attemptRef.current;
      if (!cur || e.ctrlKey || e.metaKey || e.altKey) return;
      if (['A', 'B', 'C', 'D', 'E'].includes(k)) answer(k as OptionLabel);
      if (e.key === 'ArrowRight') go(cur.currentIndex + 1);
      if (e.key === 'ArrowLeft') go(cur.currentIndex - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!attempt || !questions.length) return <div className="p-6">Memuat…</div>;

  const idx = attempt.currentIndex;
  const q = questions[idx];
  const remaining = Math.max(0, attempt.endsAt - now);
  const mm = Math.floor(remaining / 60000);
  const ss = Math.floor((remaining % 60000) / 1000);
  const answeredCount = Object.keys(attempt.answers).filter((id) => attempt.questionIds.includes(id)).length;
  const isFlagged = attempt.flagged.includes(q.id);

  const range = allowedRange(attempt, questions);
  const next = nextSection(attempt, questions);

  function go(i: number) {
    const a = attemptRef.current;
    if (!a || i < 0 || i >= questions.length) return;
    if (!canGo(a, questions, i)) {
      // Moving past the end of a locked sub-test asks first; going back is simply not possible.
      const n = nextSection(a, questions);
      if (n && i >= n.index) {
        setGridOpen(false);
        setSectionAsk(n.index);
      }
      return;
    }
    commit({ currentIndex: i });
    setGridOpen(false);
  }
  function enterSection(i: number) {
    setSectionAsk(null);
    commit({ currentIndex: i });
  }
  function answer(label: OptionLabel) {
    const a = attemptRef.current;
    if (!a) return;
    const id = questions[a.currentIndex].id;
    const answers = { ...a.answers };
    if (answers[id] === label) delete answers[id];
    else answers[id] = label;
    commit({ answers });
  }
  function toggleFlag() {
    const a = attemptRef.current;
    if (!a) return;
    const id = questions[a.currentIndex].id;
    const flagged = a.flagged.includes(id) ? a.flagged.filter((x) => x !== id) : [...a.flagged, id];
    commit({ flagged });
  }

  // Runs of the same sub-test, in exam order, so the grid reads TWK 1–10, TIU 11–20, TKP 21–30.
  const groups: { subtest: string; from: number; to: number }[] = [];
  questions.forEach((x, i) => {
    const g = groups[groups.length - 1];
    if (g && g.subtest === x.subtest) g.to = i;
    else groups.push({ subtest: x.subtest, from: i, to: i });
  });
  const counts = groups.map((g) => ({
    ...g,
    answered: questions.slice(g.from, g.to + 1).filter((x) => attempt.answers[x.id]).length,
    total: g.to - g.from + 1,
  }));

  const grid = (
    <div className="space-y-3">
      {groups.map((g) => (
        <div key={g.from}>
          <div className="mb-1.5 flex items-baseline justify-between text-xs">
            <span className={`st ${subtestClass(g.subtest)}`}>{g.subtest}</span>
            <span className="text-slate-600 tabular-nums dark:text-slate-400">
              {g.from + 1}–{g.to + 1}
            </span>
          </div>
          {/* Six columns and 44px buttons on phones: big enough to tap; the desktop sidebar keeps them compact. */}
          <div className="grid grid-cols-6 gap-1 sm:grid-cols-10 sm:gap-1.5 lg:grid-cols-5">
            {questions.slice(g.from, g.to + 1).map((x, k) => {
              const i = g.from + k;
              const ans = !!attempt.answers[x.id];
              const fl = attempt.flagged.includes(x.id);
              const locked = i < range.from || (i > range.to && i !== next?.index);
              return (
                <button
                  key={x.id}
                  onClick={() => go(i)}
                  disabled={locked}
                  className={`h-11 rounded-md border text-xs font-bold tabular-nums disabled:opacity-40 lg:h-10 short:lg:h-8 ${
                    i === idx ? 'ring-2 ring-brand-600 ring-offset-1 ring-offset-canvas dark:ring-brand-300 dark:ring-offset-slate-950' : ''
                  } ${
                    fl
                      ? 'border-kuning bg-kuning text-navy'
                      : ans
                        ? 'border-navy bg-navy text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-950'
                        : 'border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                  }`}
                  aria-label={`Soal ${i + 1}${ans ? ', terjawab' : ', belum dijawab'}${fl ? ', ragu-ragu' : ''}${locked ? ', terkunci' : ''}`}
                  aria-current={i === idx ? 'step' : undefined}
                >
                  {i + 1}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="flex min-h-screen flex-col">
      {/* Navy bar like the CAT at the test centre; in dark mode a charcoal panel with a hairline. */}
      <header className="sticky top-0 z-10 flex items-center gap-3 bg-navy px-4 py-2.5 text-white md:gap-6 md:px-6 dark:border-b dark:border-slate-800 dark:bg-slate-900">
        <div className="min-w-0 flex-1 lg:flex-none lg:basis-60">
          <h1 className="truncate text-sm font-bold tracking-normal">{attempt.setName}</h1>
          <p className="truncate text-xs text-white/75">
            {catMode ? <span>Mode CAT</span> : 'Ujian'}, {questions.length} soal
          </p>
        </div>
        {/* Answered per sub-test; the same numbers are in the grid's buttons for screen readers. */}
        <div aria-hidden className="hidden max-w-3xl flex-1 gap-7 md:flex">
          {counts.map((g) => (
            <div key={g.from} className="min-w-0 flex-1">
              <div className="mb-1.5 flex justify-between text-[11px] text-white/75">
                <span className="font-semibold">{g.subtest}</span>
                <b className="text-white tabular-nums">
                  {g.answered}/{g.total}
                </b>
              </div>
              <div className="h-1.5 rounded-full bg-white/20">
                <div className="h-full rounded-full bg-white" style={{ width: `${(g.answered / g.total) * 100}%` }} />
              </div>
            </div>
          ))}
        </div>
        <span className="hidden flex-1 lg:block" />
        {catMode && fullscreenSupported() && (
          <button
            className="btn btn-sm border-white/40 bg-transparent text-white hover:bg-white/10 dark:border-slate-600 dark:bg-transparent"
            onClick={() => (fullscreen ? exitFullscreen() : void document.documentElement.requestFullscreen().catch(() => {}))}
          >
            {fullscreen ? 'Keluar layar penuh' : 'Layar penuh'}
          </button>
        )}
        <div
          role="timer"
          aria-label={`Sisa waktu ${mm} menit ${ss} detik`}
          className={`rounded-lg px-2 text-right text-2xl leading-none font-extrabold tracking-tight tabular-nums md:text-[2.5rem] ${remaining < 5 * 60000 ? 'bg-red-600 py-1 text-white' : ''}`}
        >
          <span aria-hidden className="block text-[11px] font-medium tracking-normal text-white/75 max-sm:hidden">
            sisa waktu
          </span>
          {String(mm).padStart(2, '0')}:{String(ss).padStart(2, '0')}
        </div>
        <button
          className="btn btn-sm border-white/40 bg-transparent text-white hover:bg-white/10 lg:hidden dark:border-slate-600 dark:bg-transparent"
          onClick={() => setGridOpen(true)}
        >
          Nomor
        </button>
        <button className="btn btn-sm border-white/40 bg-transparent text-white hover:bg-white/10 dark:border-slate-600 dark:bg-transparent" onClick={() => setConfirmOpen(true)}>
          Selesai
        </button>
      </header>

      <div className="grid flex-1 lg:grid-cols-[minmax(0,1fr)_340px]">
        {/* The question sits on the page like an answer sheet, not inside a card. */}
        <main className="bg-white px-4 py-6 md:px-12 md:py-10 xl:px-16 dark:bg-slate-900">
          <div className="max-w-3xl">
            <div className="mb-5 flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <h2 ref={headingRef} tabIndex={-1} data-focus-target className="text-[2.75rem] leading-none font-extrabold tracking-[-0.03em] tabular-nums">
                <span className="sr-only">Soal </span>
                {idx + 1}
              </h2>
              <span className="text-sm text-slate-600 dark:text-slate-400">
                <SubtestBadge subtest={q.subtest} />
                {q.topic && `, ${q.topic}`}
              </span>
              {isFlagged && <span className="badge bg-kuning text-navy">ragu-ragu</span>}
            </div>
            {/* Every question of a passage group shows the passage, so it stays in view while moving through the group. */}
            {q.passage && <PassageView passage={q.passage} label={passageLabel(questions, q)} />}
            <div className="text-[17px] leading-relaxed">
              <RichText text={q.stem} />
            </div>
            <StemMedia q={q} />
            {/* min-h-11: each option is at least 44 px tall, big enough to tap on a phone (#69). */}
            <div className="mt-5 space-y-1.5">
              {q.options.map((o) => {
                const sel = attempt.answers[q.id] === o.label;
                return (
                  <button
                    key={o.label}
                    onClick={() => answer(o.label)}
                    className={`flex min-h-11 w-full items-center gap-4 rounded-xl px-3 py-2.5 text-left text-[15px] transition ${
                      sel ? 'bg-brand-50 dark:bg-slate-800' : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 text-sm font-bold ${
                        sel ? 'border-navy bg-navy text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-950' : 'border-navy dark:border-slate-300'
                      }`}
                    >
                      {o.label}
                    </span>
                    <span className="flex-1">{o.figure ? <CellView cell={o.figure} /> : <RichText text={o.text} />}</span>
                  </button>
                );
              })}
            </div>
            <div className="mt-8 flex flex-wrap gap-2 border-t border-slate-200 pt-6 dark:border-slate-800">
              <button className="btn" disabled={idx === range.from} onClick={() => go(idx - 1)}>
                Sebelumnya
              </button>
              <button
                className={`btn ${
                  isFlagged
                    ? 'border-kuning bg-kuning text-navy hover:bg-kuning dark:border-kuning dark:bg-kuning dark:text-navy dark:hover:bg-kuning'
                    : 'border-kuning bg-kuning-pucat/70 text-navy hover:bg-kuning-pucat dark:border-tanah-garis dark:bg-tanah dark:text-tanah-teks dark:hover:bg-tanah'
                }`}
                aria-pressed={isFlagged}
                onClick={toggleFlag}
              >
                <span aria-hidden className={`mr-2 inline-block h-3.5 w-3.5 rounded-[4px] ${isFlagged ? 'bg-navy' : 'bg-kuning'}`} />
                Tandai ragu-ragu
              </button>
              {next && idx === range.to ? (
                <button className="btn btn-primary ml-auto" onClick={() => setSectionAsk(next.index)}>
                  Lanjut ke {next.subtest} →
                </button>
              ) : (
                <button className="btn btn-primary ml-auto" disabled={idx === questions.length - 1} onClick={() => go(idx + 1)}>
                  Berikutnya
                </button>
              )}
            </div>
            <p className="mt-3 text-xs text-slate-600 dark:text-slate-400">
              <kbd>A</kbd>–<kbd>E</kbd> pilih atau batalkan jawaban, <kbd>←</kbd> <kbd>→</kbd> pindah soal
              {attempt.lockedOrder && '. Urutan sub-tes dikunci: setelah lanjut ke sub-tes berikutnya, sub-tes sebelumnya tidak bisa dibuka lagi.'}
            </p>
          </div>
        </main>

        <aside className="hidden border-l border-slate-200 bg-canvas px-7 py-9 lg:block dark:border-slate-800 dark:bg-slate-950">
          <div className="sticky top-24 space-y-4">
            <h2 className="text-base font-extrabold">
              Nomor soal{' '}
              <span className="font-medium text-slate-600 tabular-nums dark:text-slate-400">
                {answeredCount} dari {questions.length} terjawab
              </span>
            </h2>
            {grid}
            <Legend />
          </div>
        </aside>
      </div>

      <Modal open={gridOpen} onClose={() => setGridOpen(false)} title="Nomor soal">
        {grid}
        <div className="mt-3">
          <Legend />
        </div>
      </Modal>

      <Modal open={sectionAsk !== null} onClose={() => setSectionAsk(null)} title={`Lanjut ke ${next ? specOf(next.subtest).name : ''}?`}>
        {(() => {
          const ids = questions.slice(range.from, range.to + 1).map((x) => x.id);
          const done = ids.filter((id) => attempt.answers[id]).length;
          return (
            <p className="text-sm">
              Terjawab {done} dari {ids.length} soal {q.subtest}. Setelah lanjut, soal {q.subtest} tidak bisa dibuka lagi.
            </p>
          );
        })()}
        <div className="mt-4 flex justify-end gap-2">
          <button className="btn" onClick={() => setSectionAsk(null)}>
            Tetap di {q.subtest}
          </button>
          <button className="btn btn-primary" onClick={() => sectionAsk !== null && enterSection(sectionAsk)}>
            Lanjut ke {next?.subtest}
          </button>
        </div>
      </Modal>

      <Modal open={awayMs !== null} onClose={() => setAwayMs(null)} title="Anda meninggalkan halaman ujian">
        <p className="text-sm">
          Halaman ujian tidak terlihat selama {fmtSec(awayMs ?? 0)}. Ini dicatat di Laporan Skor, tanpa pengurangan nilai. Waktu ujian tetap berjalan selama Anda pergi.
        </p>
        <div className="mt-4 flex justify-end">
          <button className="btn btn-primary" onClick={() => setAwayMs(null)}>
            Lanjutkan ujian
          </button>
        </div>
      </Modal>

      <Modal open={confirmOpen} onClose={() => setConfirmOpen(false)} title="Akhiri simulasi?">
        <p className="text-sm">
          Terjawab {answeredCount} dari {questions.length} soal.
          {questions.length - answeredCount > 0 && ` ${questions.length - answeredCount} soal belum dijawab.`}
          {attempt.flagged.length > 0 && ` ${attempt.flagged.length} ditandai ragu-ragu.`}
        </p>
        <div className="mt-4 flex justify-end gap-2">
          <button className="btn" onClick={() => setConfirmOpen(false)}>
            Kembali
          </button>
          <button className="btn btn-primary" onClick={submit}>
            Kirim jawaban
          </button>
        </div>
      </Modal>
    </div>
  );
}

function Legend() {
  return (
    <div className="flex flex-wrap gap-4 pt-1 text-xs text-slate-600 dark:text-slate-400">
      <span className="flex items-center gap-1.5">
        <span className="h-3 w-3 rounded-[3px] bg-navy dark:bg-slate-100" /> terjawab
      </span>
      <span className="flex items-center gap-1.5">
        <span className="h-3 w-3 rounded-[3px] bg-kuning" /> ragu-ragu
      </span>
      <span className="flex items-center gap-1.5">
        <span className="h-3 w-3 rounded-[3px] border-[1.5px] border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-900" /> kosong
      </span>
    </div>
  );
}
