import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AnswerOptions } from '../components/AnswerOptions';
import { StemMedia } from '../components/DataView';
import { FigureOptions } from '../components/FigureOptions';
import { Explanation } from '../components/QuestionCard';
import { RichText } from '../components/RichText';
import { PageHeader } from '../components/ui';
import { VideoCard } from '../components/VideoCard';
import { STRATEGI_TIU, TRIK_TIU } from '../data/trikTiu';
import { videoFor } from '../data/videoMateri';
import { db, useSettings } from '../db';
import { TOPIC_WEIGHTS } from '../domain/blueprint';
import { maxPerQuestion } from '../domain/examPackage';
import { hasKamus, kamusPath } from '../domain/kamus';
import { feedback } from '../domain/practice';
import { cobaQuestion, DRILL_SIZE, drillPath, STRATEGI, TEMPO, TEMPO_DETIK, TEMPO_LABEL, TRIK_GROUPS, trikPath, type Tempo, type Trik, type TrikTopik } from '../domain/trik';
import type { OptionLabel, Question, Settings } from '../domain/types';
import { topicMastery, type TopicMastery } from '../engine/analytics';
import { startGeneration } from '../engine/generator';
import { createRemedialSet } from '../engine/sets';

/** Questions in the practice set a topic offers. */
const PRACTICE_SIZE = 10;
/** Suggested seconds per TWK and TKP question, for the time split. */
const NON_TIU_DETIK = 40;
const BY_TOPIC = new Map(TRIK_TIU.map((t) => [t.topic, t]));

const TEMPO_STYLE: Record<Tempo, string> = {
  kilat: 'bg-lulus/12 text-[#14572f] dark:text-lulus',
  sedang: 'bg-brand-50 text-brand-700 dark:bg-slate-800 dark:text-brand-300',
  berat: 'bg-kuning-pucat text-amber-900 dark:bg-tanah dark:text-tanah-teks',
};

const masteryBar = (pct: number) => (pct >= 0.6 ? 'bg-lulus' : pct >= 0.4 ? 'bg-amber-500' : 'bg-red-600');

/** Seconds the time targets give a TIU sub-test of `count` questions spread as the grid spreads them. */
function tiuSeconds(count: number): number {
  const w = TOPIC_WEIGHTS.TIU;
  const total = Object.values(w).reduce((s, n) => s + n, 0);
  const per = Object.entries(w).reduce((s, [t, n]) => s + n * (TEMPO[t] ? TEMPO_DETIK[TEMPO[t]] : TEMPO_DETIK.sedang), 0) / total;
  return per * count;
}

function Label({ children }: { children: string }) {
  return <span className="mb-1.5 block text-xs font-extrabold tracking-wide text-slate-600 uppercase dark:text-slate-400">{children}</span>;
}

/** Three facts that shape how to work TIU, from the learner's own settings. */
function Facts({ s }: { s: Settings }) {
  const need = Math.ceil(s.passing.TIU / maxPerQuestion('TIU'));
  const per = s.counts.TIU ? Math.round(tiuSeconds(s.counts.TIU) / s.counts.TIU) : 0;
  const facts: [string, string][] = [
    [String(need), `soal benar dari ${s.counts.TIU} sudah mencapai ambang TIU (${s.passing.TIU})`],
    ['0', 'untuk salah maupun kosong: jangan kosongkan jawaban'],
    [`±${per}`, 'detik per soal TIU, rata-rata (saran pembagian waktu)'],
  ];
  return (
    <ul className="grid gap-1.5 sm:grid-cols-3 sm:gap-3">
      {facts.map(([big, text]) => (
        <li key={text} className="flex items-center gap-3 rounded-xl border-[1.5px] border-slate-200 bg-white px-3.5 py-1.5 sm:py-2.5 dark:border-slate-700 dark:bg-slate-900">
          <b className="min-w-11 text-xl font-extrabold text-tiu tabular-nums sm:text-2xl">{big}</b>
          <span className="text-[13px] leading-snug text-slate-700 dark:text-slate-300">{text}</span>
        </li>
      ))}
    </ul>
  );
}

function TopicNav({ current, mastery }: { current: string; mastery: Map<string, TopicMastery> }) {
  const item = (topic: string, label = topic) => {
    const on = topic === current;
    const m = mastery.get(topic);
    const pct = m && m.n > 0 ? m.pct : undefined;
    return (
      <li key={topic} className="shrink-0">
        <Link
          to={topic === STRATEGI ? trikPath() : trikPath(topic)}
          aria-current={on ? 'page' : undefined}
          className={`relative block rounded-lg border-[1.5px] px-3 py-1.5 text-[13px] whitespace-nowrap lg:-ml-2.5 lg:border-0 lg:px-2.5 lg:py-1.5 lg:text-sm lg:whitespace-normal ${
            on
              ? 'border-navy bg-navy font-bold text-white lg:bg-white lg:font-extrabold lg:text-navy dark:border-slate-100 dark:bg-slate-100 dark:text-slate-900 lg:dark:bg-slate-800 lg:dark:text-slate-100'
              : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-50 lg:bg-transparent dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 lg:dark:bg-transparent dark:hover:bg-slate-800'
          }`}
        >
          {on && <span aria-hidden className="absolute inset-y-1.5 -left-0.5 hidden w-[3px] rounded bg-tiu lg:block" />}
          {label}
          {topic !== STRATEGI && (
            <>
              <span aria-hidden className="mt-1 hidden h-1 rounded-full bg-slate-200 lg:block dark:bg-slate-700">
                {pct !== undefined && <span className={`block h-full rounded-full ${masteryBar(pct)}`} style={{ width: `${Math.max(3, pct * 100)}%` }} />}
              </span>
              <span className="sr-only">{pct === undefined ? ', belum dicoba' : `, penguasaan ${Math.round(pct * 100)}%`}</span>
            </>
          )}
        </Link>
      </li>
    );
  };
  return (
    <nav aria-label="Tipe soal TIU" className="-mx-4 mb-5 overflow-x-auto px-4 lg:sticky lg:top-5 lg:mx-0 lg:mb-0 lg:overflow-visible lg:px-0">
      <ul className="flex gap-1.5 lg:flex-col lg:gap-0">
        {item(STRATEGI)}
        {TRIK_GROUPS.map(([group, topics]) => (
          <li key={group} className="contents lg:mt-4 lg:block">
            <p className="mb-1 hidden text-xs font-extrabold text-tiu lg:block">
              {group} <span className="font-semibold text-slate-600 dark:text-slate-400">{topics.length}</span>
            </p>
            <ul className="contents lg:block lg:space-y-0.5">{topics.map((t) => item(t))}</ul>
          </li>
        ))}
      </ul>
      <p className="muted mt-3 hidden text-[11.5px] leading-snug lg:block">Garis: penguasaan Anda dari ujian dan latihan. Kosong: belum pernah dikerjakan.</p>
    </nav>
  );
}

/* ------------------------------------------------------------------ Strategi umum */

function Strategi({ s, bab }: { s: Settings; bab: string | null }) {
  const total = s.durationMinutes * 60;
  const parts = [
    { label: 'TWK', sec: s.counts.TWK * NON_TIU_DETIK, cls: 'bg-twk' },
    { label: 'TIU', sec: tiuSeconds(s.counts.TIU), cls: 'bg-tiu' },
    { label: 'TKP', sec: s.counts.TKP * NON_TIU_DETIK, cls: 'bg-tkp' },
  ];
  const used = parts.reduce((n, p) => n + p.sec, 0);
  const sisa = Math.max(0, total - used);
  const scale = Math.max(total, used);
  const min = (sec: number) => Math.round(sec / 60);
  const tempos: Tempo[] = ['kilat', 'sedang', 'berat'];
  const strategiVideo = videoFor('TIU', STRATEGI);
  return (
    <section aria-labelledby="trik-topik" className="min-w-0 space-y-7">
      <div className="border-b-2 border-navy pb-3 dark:border-slate-300">
        <h2 id="trik-topik" className="text-2xl leading-tight tracking-tight sm:text-[28px]">
          {STRATEGI}
        </h2>
        <p className="muted mt-1 text-sm">Pembagian waktu, urutan mengerjakan, dan lima jurus yang berlaku di semua tipe soal TIU.</p>
      </div>

      {strategiVideo && <VideoCard v={strategiVideo} bab={bab} />}

      <div>
        <h3 className="text-base font-bold">Pembagian waktu {s.durationMinutes} menit</h3>
        <div aria-hidden className="mt-2 flex h-4 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
          {parts.map((p) => (
            <span key={p.label} className={p.cls} style={{ width: `${(p.sec / scale) * 100}%` }} />
          ))}
        </div>
        <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm">
          {parts.map((p) => (
            <li key={p.label}>
              <b>{p.label}</b> ±{min(p.sec)} menit
            </li>
          ))}
          <li>
            <b>Cek ulang</b> ±{min(sisa)} menit
          </li>
        </ul>
        <p className="muted mt-1.5 text-[13px]">
          Saran, bukan aturan resmi: TWK dan TKP ±{NON_TIU_DETIK} detik per soal, TIU mengikuti target tiap tipe di bawah. Ubah jumlah soal dan durasi di Pengaturan.
        </p>
      </div>

      <div>
        <h3 className="text-base font-bold">Target waktu per tipe soal</h3>
        <div className="mt-2 divide-y divide-slate-200 border-y border-slate-200 dark:divide-slate-700 dark:border-slate-700">
          {tempos.map((tp) => (
            <div key={tp} className="grid gap-x-4 gap-y-1.5 py-2.5 sm:grid-cols-[9.5rem_minmax(0,1fr)]">
              <span>
                <span className={`rounded-md px-2 py-0.5 text-xs font-extrabold ${TEMPO_STYLE[tp]}`}>{TEMPO_LABEL[tp].toUpperCase()}</span>{' '}
                <b className="text-sm tabular-nums">{TEMPO_DETIK[tp]} detik</b>
              </span>
              <span className="flex flex-wrap gap-1.5">
                {TRIK_GROUPS.flatMap(([, ts]) => ts)
                  .filter((t) => TEMPO[t] === tp)
                  .map((t) => (
                    <Link
                      key={t}
                      to={trikPath(t)}
                      className="rounded-md border border-slate-300 px-2 py-0.5 text-[13px] hover:bg-slate-50 dark:border-slate-600 dark:hover:bg-slate-800"
                    >
                      {t}
                    </Link>
                  ))}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-base font-bold">Tiga lintasan</h3>
        <ol className="mt-2 grid gap-3 md:grid-cols-3">
          {STRATEGI_TIU.lintasan.map((l, i) => (
            <li key={l.title} className="rounded-xl bg-slate-50 px-4 py-3 dark:bg-slate-800/60">
              <b className="block text-sm">
                {i + 1}. Lintasan {l.title.toLowerCase()}
              </b>
              <span className="mt-1 block text-[13.5px] leading-snug text-slate-700 dark:text-slate-300">{l.teks}</span>
            </li>
          ))}
        </ol>
      </div>

      <div>
        <h3 className="text-base font-bold">Lima jurus untuk semua soal hitungan</h3>
        <ul className="mt-2 space-y-1.5 text-[14.5px] leading-snug">
          {STRATEGI_TIU.jurus.map((j) => (
            <li key={j.title} className="relative pl-4 before:absolute before:top-[0.5em] before:left-0 before:h-1.5 before:w-1.5 before:rounded-full before:bg-tiu">
              <b>{j.title}</b> {j.teks}
            </li>
          ))}
        </ul>
        <p className="mt-3 rounded-lg bg-kuning-pucat px-3 py-2 text-sm text-navy dark:bg-tanah dark:text-tanah-teks">
          <b>Batas trik.</b> {STRATEGI_TIU.batas}
        </p>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ One question type */

function TrikCard({ t, n }: { t: Trik; n: number }) {
  const hemat = t.biasa && t.cepat ? t.biasa.detik - t.cepat.detik : 0;
  return (
    <article className="border-b border-slate-200 py-5 dark:border-slate-700" aria-labelledby={`trik-${t.id}`}>
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
        <span className="rounded-md bg-tiu px-1.5 py-0.5 text-[11px] font-extrabold text-white dark:text-slate-950">TRIK {n}</span>
        <h3 id={`trik-${t.id}`} className="text-base leading-snug font-bold">
          {t.title}
        </h3>
        {hemat > 0 && <span className="text-xs font-bold text-lulus">hemat ±{hemat} detik</span>}
      </div>
      <div className="mt-1.5 text-[14.5px] leading-relaxed text-slate-700 dark:text-slate-300">
        <RichText text={t.inti} />
      </div>
      {(t.biasa || t.cepat) && (
        <div className={`mt-3 grid gap-2.5 ${t.biasa ? 'md:grid-cols-2' : ''}`}>
          {t.biasa && (
            <div className="rounded-lg border border-slate-200 px-3 py-2 text-[13.5px] leading-relaxed dark:border-slate-700">
              <div className="mb-1 flex justify-between text-xs font-bold text-slate-600 dark:text-slate-400">
                <span>Cara biasa</span>
                <span className="tabular-nums">±{t.biasa.detik} detik</span>
              </div>
              <RichText text={t.biasa.langkah} />
            </div>
          )}
          {t.cepat && (
            <div className="rounded-lg border-[1.5px] border-lulus/50 bg-lulus/6 px-3 py-2 text-[13.5px] leading-relaxed">
              <div className="mb-1 flex justify-between text-xs font-bold text-[#14572f] dark:text-lulus">
                <span>Cara cepat</span>
                <span className="tabular-nums">±{t.cepat.detik} detik</span>
              </div>
              <RichText text={t.cepat.langkah} />
            </div>
          )}
        </div>
      )}
    </article>
  );
}

/** A question to try against the clock: the hand-written one, or one the app draws for the picture and data types. */
function Coba({ t }: { t: TrikTopik }) {
  const fixed = cobaQuestion(t);
  const [q, setQ] = useState<Question | undefined>(fixed);
  const [error, setError] = useState(false);
  const [chosen, setChosen] = useState<OptionLabel>();
  const [start, setStart] = useState(() => Date.now());
  const [now, setNow] = useState(() => Date.now());
  const [took, setTook] = useState<number>();
  const target = TEMPO_DETIK[TEMPO[t.topic]];

  async function draw() {
    setError(false);
    try {
      const { generateProcedural } = await import('../domain/procedural');
      const [next] = generateProcedural(t.topic, 'sedang', 1);
      if (!next) throw new Error('none');
      setQ(next);
    } catch {
      setError(true);
    }
    setChosen(undefined);
    setTook(undefined);
    setStart(Date.now());
    setNow(Date.now());
  }

  useEffect(() => {
    if (!fixed) void draw();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!q || chosen) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [q, chosen]);

  function answer(l: OptionLabel) {
    if (chosen) return;
    setChosen(l);
    setTook(Math.max(1, Math.round((Date.now() - start) / 1000)));
  }

  const secs = took ?? Math.floor((now - start) / 1000);
  const over = secs > target;
  const pictures = !!q && q.options.every((o) => o.figure);
  const right = q && chosen ? feedback(q, chosen) : undefined;

  return (
    <section className="card sm:px-5 sm:py-4" aria-labelledby="coba-judul">
      <div className="flex flex-wrap items-center gap-2">
        <h3 id="coba-judul" className="text-xs font-extrabold tracking-wide text-tiu uppercase">
          Coba 1 soal
        </h3>
        {!fixed && (
          <button type="button" className="btn btn-sm ml-auto" onClick={() => void draw()}>
            Soal lain
          </button>
        )}
      </div>
      {error && <p className="mt-2 text-sm text-amber-800 dark:text-amber-300">Soal belum bisa dibuat. Tekan "Soal lain".</p>}
      {!q && !error && <p className="muted mt-2 text-sm">Membuat soal…</p>}
      {q && (
        <>
          <div className="mt-2 text-[15px] leading-relaxed">
            <RichText text={q.stem} />
          </div>
          <StemMedia q={q} />
          {pictures ? <FigureOptions q={q} chosen={chosen} onAnswer={answer} /> : <AnswerOptions q={q} chosen={chosen} revealed={!!chosen} onAnswer={answer} />}
          <div className="mt-3 flex items-center gap-2.5 text-[13px] tabular-nums">
            <span className={`font-bold ${chosen ? (over ? 'text-amber-800 dark:text-amber-300' : 'text-lulus') : ''}`}>{secs} detik</span>
            <span aria-hidden className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
              <span className={`block h-full rounded-full ${over ? 'bg-amber-500' : 'bg-tiu'}`} style={{ width: `${Math.min(100, (secs / target) * 100)}%` }} />
            </span>
            <span className="muted">target {target} detik</span>
          </div>
          {chosen && right && (
            <div className="mt-4 rounded-xl bg-slate-50 px-4 py-3 dark:bg-slate-800/60">
              <p className="font-extrabold" role="status">
                Jawaban Anda {chosen},{' '}
                {right.correct ? (
                  <span className="text-lulus">tepat</span>
                ) : (
                  <>
                    <span className="text-red-700 dark:text-red-300">belum tepat</span>. Jawabannya {right.best.join(', ')}
                  </>
                )}
                , dalam {took} detik{over ? `, lewat dari target ${target} detik` : ''}.
              </p>
              <Explanation q={q} />
              <p className="mt-3 text-sm">
                Sudah paham triknya?{' '}
                <Link className="font-semibold text-brand-600 underline dark:text-brand-300" to={drillPath(t.topic)}>
                  Lanjut Drill Kilat {DRILL_SIZE} soal {t.topic}
                </Link>
              </p>
            </div>
          )}
        </>
      )}
    </section>
  );
}

function Topik({ t, bab }: { t: TrikTopik; bab: string | null }) {
  const nav = useNavigate();
  const [busy, setBusy] = useState(false);
  const tempo = TEMPO[t.topic];
  const video = videoFor('TIU', t.topic);

  async function practise() {
    setBusy(true);
    try {
      const set = await createRemedialSet([{ subtest: 'TIU', topic: t.topic }], PRACTICE_SIZE, [], `Latihan TIU ${t.topic.toLowerCase()}`);
      if (set.batches.length) void startGeneration(set.id);
      nav(`/sets/${set.id}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-labelledby="trik-topik" className="min-w-0">
      <div className="flex flex-wrap items-end gap-x-3.5 gap-y-3 border-b-2 border-navy pb-3 dark:border-slate-300">
        <div>
          <h2 id="trik-topik" className="text-2xl leading-tight tracking-tight sm:text-[28px]">
            <span className="mr-2 text-base font-extrabold text-tiu">TIU</span>
            {t.topic}
          </h2>
          <p className="mt-1.5 flex flex-wrap items-center gap-2 text-[13px]">
            <span className={`rounded-md px-2 py-0.5 text-xs font-extrabold ${TEMPO_STYLE[tempo]}`}>
              {TEMPO_LABEL[tempo].toUpperCase()} · target {TEMPO_DETIK[tempo]} detik
            </span>
            <span className="muted">
              {t.trik.length} trik · sub-materi {t.materi}
            </span>
          </p>
        </div>
        <div className="flex flex-wrap gap-2 max-sm:w-full sm:ml-auto">
          {hasKamus('TIU', t.topic) && (
            <Link className="btn btn-sm" to={kamusPath(t.topic)}>
              Rumus di Kamus
            </Link>
          )}
          {!!t.lab?.length && (
            <Link className="btn btn-sm" to={`/lab?resep=${t.lab[0]}`}>
              Buka di Lab Pola
            </Link>
          )}
          <Link className="btn btn-sm" to={drillPath(t.topic)}>
            Drill Kilat {DRILL_SIZE} soal
          </Link>
          <button type="button" className="btn btn-primary btn-sm" disabled={busy} onClick={() => void practise()}>
            {busy ? 'Menyiapkan…' : `Latihan ${PRACTICE_SIZE} soal`}
          </button>
        </div>
      </div>

      {video && (
        <div className="mt-4">
          <VideoCard v={video} bab={bab} />
        </div>
      )}

      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <div className="rounded-xl bg-slate-50 px-4 py-3 dark:bg-slate-800/60">
          <Label>Kenali dalam 5 detik</Label>
          <div className="text-[14px] leading-relaxed">
            <RichText text={t.kenali.teks} />
          </div>
          <ul className="mt-2 flex flex-wrap gap-1.5" aria-label="Ciri kalimat soal">
            {t.kenali.frasa.map((f) => (
              <li key={f} className="rounded-md border border-slate-300 bg-white px-2 py-0.5 text-[12.5px] dark:border-slate-600 dark:bg-slate-900">
                <RichText text={f} />
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-xl bg-slate-50 px-4 py-3 dark:bg-slate-800/60">
          <Label>Urutan kerja</Label>
          <ol className="space-y-1.5 text-[14px] leading-snug">
            {t.urutan.map((u, i) => (
              <li key={u} className="grid grid-cols-[1.5rem_minmax(0,1fr)] items-baseline">
                <b className="grid h-5 w-5 place-items-center rounded-full bg-navy text-[11px] text-white dark:bg-slate-200 dark:text-slate-900">{i + 1}</b>
                <span>
                  <RichText text={u} />
                </span>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <div className="mt-2 grid gap-x-7 xl:grid-cols-[minmax(0,1fr)_22rem] xl:items-start">
        <div className="min-w-0">
          {t.trik.map((x, i) => (
            <TrikCard key={x.id} t={x} n={i + 1} />
          ))}
        </div>
        <aside className="mt-5 space-y-4 xl:sticky xl:top-5" aria-label="Latihan dan jebakan">
          <Coba key={t.topic} t={t} />
          <div className="rounded-xl border-[1.5px] border-amber-300 bg-kuning-pucat/50 px-4 py-3 dark:border-amber-700 dark:bg-tanah">
            <span className="mb-1.5 block text-xs font-extrabold tracking-wide text-amber-900 uppercase dark:text-tanah-teks">Jebakan</span>
            <ul className="space-y-1.5 text-[13.5px] leading-snug text-navy dark:text-tanah-teks">
              {t.jebakan.map((j) => (
                <li key={j} className="relative pl-3.5 before:absolute before:top-[0.5em] before:left-0 before:h-1.5 before:w-1.5 before:rounded-full before:bg-amber-600">
                  <RichText text={j} />
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </section>
  );
}

/**
 * Tips & Trik TIU: for each TIU question type, how to recognise it, the order of work, tricks with the
 * usual way beside the quick one, the traps, a time target, and a question to try against the clock.
 * One type at a time (`?topik=`), with Strategi umum first. Written by hand in src/data/trikTiu.ts.
 */
export default function TrikPage() {
  const [params] = useSearchParams();
  const settings = useSettings();
  const t = BY_TOPIC.get(params.get('topik') ?? '');
  const current = t?.topic ?? STRATEGI;
  const top = useRef<HTMLDivElement>(null);
  const attempts = useLiveQuery(
    () =>
      db.attempts
        .orderBy('startedAt')
        .filter((a) => !!a.result)
        .toArray(),
    [],
  );
  const mastery = new Map(
    topicMastery(attempts ?? [])
      .filter((m) => m.subtest === 'TIU')
      .map((m) => [m.topic, m]),
  );

  const bab = params.get('bab');
  // A type picked further down the page starts at its top; a link to its video (`&bab=`) goes to the player instead.
  useEffect(() => {
    if (bab) return;
    if (top.current && top.current.getBoundingClientRect().top < 0) top.current.scrollIntoView({ block: 'start' });
  }, [current, bab]);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Tips & Trik TIU"
        description="Cara mengenali dan mengerjakan setiap tipe soal TIU dengan cepat, dengan contoh yang sudah dihitung ulang aplikasi. Disusun manual, bukan oleh AI; bukan materi resmi BKN."
      />
      <Facts s={settings} />
      <div ref={top} className="scroll-mt-4 lg:grid lg:grid-cols-[14rem_minmax(0,1fr)] lg:items-start lg:gap-9">
        <TopicNav current={current} mastery={mastery} />
        {t ? <Topik key={t.topic} t={t} bab={bab} /> : <Strategi s={settings} bab={bab} />}
      </div>
    </div>
  );
}
