import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { POLA_JAWABAN, POLA_SCORING, POLA_TOPICS, type PolaEntry, type PolaSubtest } from '../data/polaJawaban';
import { polaPath } from '../domain/pola';
import { startGeneration } from '../engine/generator';
import { createRemedialSet } from '../engine/sets';
import { PageHeader } from '../components/ui';
import { VideoCard } from '../components/VideoCard';
import { videoFor } from '../data/videoMateri';

/** Questions in the practice set a topic offers. */
const PRACTICE_SIZE = 10;

const SUBTESTS: PolaSubtest[] = ['TWK', 'TKP'];
const ALL = SUBTESTS.flatMap((s) => POLA_TOPICS[s].map((topic) => ({ subtest: s, topic })));
const ACCENT: Record<PolaSubtest, { text: string; bar: string }> = {
  TWK: { text: 'text-twk', bar: 'bg-twk' },
  TKP: { text: 'text-tkp', bar: 'bg-tkp' },
};

function List({ label, items, tone }: { label: string; items: string[]; tone: 'ok' | 'trap' }) {
  return (
    <div>
      <b className={`block text-xs font-extrabold ${tone === 'trap' ? 'text-amber-800 dark:text-kuning' : 'text-lulus'}`}>{label}</b>
      <ul className="mt-1 space-y-1 text-[13.5px] leading-snug">
        {items.map((x) => (
          <li key={x} className="relative pl-3.5 before:absolute before:top-[0.55em] before:left-0 before:h-1.5 before:w-1.5 before:rounded-full before:bg-slate-400">
            {x}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** The example question with its options; the answer, and for TKP every option's score, stay hidden until asked for. */
function Example({ e }: { e: PolaEntry }) {
  const [open, setOpen] = useState(false);
  const { question, options, answer, why } = e.example;
  const tkp = e.subtest === 'TKP';
  return (
    <div className="text-sm">
      <span className="text-xs font-bold text-slate-600 dark:text-slate-400">Contoh</span>
      {question.split('\n\n').map((p, i) => (
        <p key={i} className="mt-1 leading-relaxed">
          {p}
        </p>
      ))}
      <ol className="mt-2 space-y-1">
        {options.map((o) => {
          const best = open && o.label === answer;
          return (
            <li key={o.label} className={`grid grid-cols-[1.25rem_minmax(0,1fr)_auto] gap-x-2 rounded-md px-1.5 py-0.5 ${best ? 'bg-lulus/12 font-semibold' : ''}`}>
              <b>{o.label}.</b>
              <span>{o.text}</span>
              {open && tkp && <span className="text-xs font-bold tabular-nums text-slate-600 dark:text-slate-300">nilai {o.score}</span>}
            </li>
          );
        })}
      </ol>
      {open ? (
        <p className="mt-2 border-t border-dashed border-slate-300 pt-2 leading-relaxed dark:border-slate-600">
          <b>{tkp ? `Nilai 5: ${answer}.` : `Jawaban: ${answer}.`}</b> {why}
        </p>
      ) : (
        <button type="button" className="btn btn-sm mt-2" aria-label={`Lihat jawaban: ${e.title}`} onClick={() => setOpen(true)}>
          {tkp ? 'Lihat nilai tiap pilihan' : 'Lihat jawaban'}
        </button>
      )}
    </div>
  );
}

function Entry({ e }: { e: PolaEntry }) {
  return (
    <article className="grid gap-x-7 gap-y-4 border-b border-slate-200 py-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] dark:border-slate-700" aria-labelledby={`p-${e.id}`}>
      <div className="space-y-3">
        <h3 id={`p-${e.id}`} className="text-base leading-snug font-bold">
          {e.title}
        </h3>
        <List label="Ciri jawaban terbaik" items={e.ciri} tone="ok" />
        <List label="Jebakan" items={e.jebakan} tone="trap" />
      </div>
      <div className="min-w-0 rounded-xl bg-slate-50 px-4 py-3 dark:bg-slate-800/60">
        <Example e={e} />
      </div>
    </article>
  );
}

/**
 * Pola Jawaban TWK & TKP: per form of question in the newest SKD grid, what the best answer does, the
 * traps, and one example with its answer hidden. One topic at a time (`?topik=`), like Kamus Rumus TIU.
 */
export default function Pola() {
  const [params] = useSearchParams();
  const nav = useNavigate();
  const current = ALL.find((x) => x.topic === params.get('topik')) ?? ALL[0];
  const { subtest, topic } = current;
  const [busy, setBusy] = useState(false);
  const top = useRef<HTMLDivElement>(null);

  const bab = params.get('bab');
  // A topic picked further down the page starts at its top; a link to its video (`&bab=`) goes to the player instead.
  useEffect(() => {
    if (bab) return;
    if (top.current && top.current.getBoundingClientRect().top < 0) top.current.scrollIntoView({ block: 'start' });
  }, [topic, bab]);

  const entries = POLA_JAWABAN.filter((e) => e.topic === topic && e.subtest === subtest);
  const video = videoFor(subtest, topic);

  async function practise() {
    setBusy(true);
    try {
      const set = await createRemedialSet([{ subtest, topic }], PRACTICE_SIZE, [], `Latihan ${subtest} ${topic.toLowerCase()}`);
      if (set.batches.length) void startGeneration(set.id);
      nav(`/sets/${set.id}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Pola Jawaban TWK & TKP"
        description="Ciri jawaban terbaik dan jebakan untuk setiap bentuk soal di kisi-kisi, dengan satu contoh yang jawabannya disembunyikan. Disusun manual, bukan materi resmi BKN."
      />
      <div ref={top} className="scroll-mt-4 lg:grid lg:grid-cols-[13rem_minmax(0,1fr)] lg:items-start lg:gap-9">
        {/* Topics: a row of chips to scroll on small screens, a list that stays in view on wide ones. */}
        <nav aria-label="Topik pola jawaban" className="-mx-4 mb-5 overflow-x-auto px-4 lg:sticky lg:top-5 lg:mx-0 lg:mb-0 lg:overflow-visible lg:px-0">
          <div className="flex gap-1.5 lg:flex-col lg:gap-5">
            {SUBTESTS.map((s) => (
              <div key={s} className="contents lg:block">
                <p className={`mb-1.5 hidden text-xs font-extrabold lg:block ${ACCENT[s].text}`}>{s}</p>
                <ul className="contents lg:block lg:space-y-0.5">
                  {POLA_TOPICS[s].map((t) => {
                    const on = t === topic;
                    return (
                      <li key={t} className="shrink-0">
                        <Link
                          to={polaPath(t)}
                          aria-current={on ? 'page' : undefined}
                          className={`relative flex items-center gap-3 rounded-lg border-[1.5px] px-3 py-1.5 text-[13px] whitespace-nowrap lg:-ml-2.5 lg:border-0 lg:px-2.5 lg:py-1.5 lg:text-sm lg:whitespace-normal ${
                            on
                              ? 'border-navy bg-navy font-bold text-white lg:bg-white lg:font-extrabold lg:text-navy dark:border-slate-100 dark:bg-slate-100 dark:text-slate-900 lg:dark:bg-slate-800 lg:dark:text-slate-100'
                              : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-50 lg:bg-transparent dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 lg:dark:bg-transparent dark:hover:bg-slate-800'
                          }`}
                        >
                          {on && <span aria-hidden className={`absolute inset-y-1.5 -left-0.5 hidden w-[3px] rounded lg:block ${ACCENT[s].bar}`} />}
                          <span className="lg:hidden">{s} · </span>
                          {t}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </nav>

        <section aria-labelledby="pola-topik" key={topic} className="min-w-0">
          <div className="flex flex-wrap items-end gap-x-3.5 gap-y-3 border-b-2 border-navy pb-3 dark:border-slate-300">
            <h2 id="pola-topik" className="text-2xl leading-tight tracking-tight sm:text-[28px]">
              <span className={`mr-2 text-base font-extrabold ${ACCENT[subtest].text}`}>{subtest}</span>
              {topic}
            </h2>
            <span className="muted pb-0.5 text-sm">{entries.length} bentuk soal</span>
            <div className="flex flex-wrap gap-2 max-sm:w-full sm:ml-auto">
              <Link className="btn btn-sm" to={`/kisi?sub=${subtest}`}>
                Lihat di Kisi-kisi
              </Link>
              <button type="button" className="btn btn-primary btn-sm" disabled={busy} onClick={() => void practise()}>
                {busy ? 'Menyiapkan…' : `Latihan ${PRACTICE_SIZE} soal ${topic}`}
              </button>
            </div>
          </div>
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">{POLA_SCORING[subtest]}</p>
          {video && (
            <div className="mt-4">
              <VideoCard v={video} bab={bab} />
            </div>
          )}
          {entries.map((e) => (
            <Entry key={e.id} e={e} />
          ))}
        </section>
      </div>
    </div>
  );
}
