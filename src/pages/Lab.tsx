import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AnswerOptions } from '../components/AnswerOptions';
import { StemMedia } from '../components/DataView';
import { CellView } from '../components/FigureView';
import { Explanation } from '../components/QuestionCard';
import { RichText } from '../components/RichText';
import { PageHeader } from '../components/ui';
import { FIGURAL_EXTRA } from '../data/materiSkd';
import { FIGURAL_RECIPES, FIGURAL_TOPICS } from '../domain/figuralNames';
import type { Archetype } from '../domain/figural';
import { feedback } from '../domain/practice';
import type { Difficulty, OptionLabel, Question } from '../domain/types';
import { createFiguralSet } from '../engine/sets';

type Figural = typeof import('../domain/figural');
const LEVELS: Difficulty[] = ['mudah', 'sedang', 'sulit'];
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

const kinds = (topic: string) => Object.values(FIGURAL_RECIPES).filter((r) => r.topic === topic).length;

/* A small picture of each topic, so the gallery shows what its questions look like. */
const s = { fill: 'none', stroke: 'currentColor', strokeWidth: 2 } as const;
const dot = { fill: 'currentColor' } as const;
const THUMBS: Record<(typeof FIGURAL_TOPICS)[number], ReactNode> = {
  'Deret Figural': (
    <svg width="96" height="30" viewBox="0 0 96 30">
      <rect x="1" y="1" width="28" height="28" rx="3" {...s} />
      <circle cx="15" cy="15" r="4" {...dot} />
      <rect x="34" y="1" width="28" height="28" rx="3" {...s} />
      <circle cx="42" cy="15" r="4" {...dot} />
      <circle cx="54" cy="15" r="4" {...dot} />
      <rect x="67" y="1" width="28" height="28" rx="3" {...s} strokeDasharray="3 3" />
      <text x="77" y="20" fontSize="13" fontWeight="700" fill="currentColor">
        ?
      </text>
    </svg>
  ),
  'Analogi Figural': (
    <svg width="96" height="30" viewBox="0 0 96 30">
      <polygon points="12,4 22,26 2,26" {...s} />
      <text x="25" y="20" fontSize="13" fontWeight="700" fill="currentColor">
        :
      </text>
      <polygon points="40,26 50,4 30,4" {...s} />
      <text x="56" y="20" fontSize="13" fontWeight="700" fill="currentColor">
        =
      </text>
      <rect x="70" y="5" width="20" height="20" {...s} />
    </svg>
  ),
  'Matriks Figural': (
    <svg width="40" height="40" viewBox="0 0 40 40">
      {[0, 1, 2].map((r) =>
        [0, 1, 2].map((c) => (
          <rect key={`${r}${c}`} x={1 + c * 13} y={1 + r * 13} width="12" height="12" {...s} strokeWidth={1.5} strokeDasharray={r === 2 && c === 2 ? '2 2' : undefined} />
        )),
      )}
      <circle cx="7" cy="7" r="3" {...dot} />
      <circle cx="33" cy="20" r="3" {...dot} />
      <circle cx="20" cy="33" r="3" {...dot} />
    </svg>
  ),
  'Transformasi Figural': (
    <svg width="96" height="30" viewBox="0 0 96 30">
      <path d="M6 22 L20 8 M12 8 H20 V16" {...s} />
      <line x1="48" y1="2" x2="48" y2="28" className="stroke-tiu" strokeWidth="2" strokeDasharray="3 3" />
      <path d="M90 22 L76 8 M84 8 H76 V16" {...s} />
    </svg>
  ),
  'Figural Berbeda': (
    <svg width="96" height="30" viewBox="0 0 96 30">
      <rect x="2" y="6" width="18" height="18" {...s} />
      <rect x="26" y="6" width="18" height="18" {...s} />
      <circle cx="62" cy="15" r="9" className="fill-tiu" />
      <rect x="76" y="6" width="18" height="18" {...s} />
    </svg>
  ),
  'Ruang dan Kubus': (
    <svg width="60" height="40" viewBox="0 0 60 40">
      <path d="M10 12 L26 4 L50 12 L34 20 Z M10 12 V32 L34 38 V20 M34 38 L50 30 V12" {...s} strokeLinejoin="round" />
    </svg>
  ),
  'Gabungan Gambar': (
    <svg width="96" height="30" viewBox="0 0 96 30">
      <path d="M4 4 L24 26 M4 26 H24" {...s} />
      <text x="28" y="20" fontSize="13" fontWeight="700" fill="currentColor">
        +
      </text>
      <path d="M42 4 V26 M42 4 H60" {...s} />
      <text x="65" y="20" fontSize="13" fontWeight="700" fill="currentColor">
        =
      </text>
      <path d="M78 4 L94 26 M78 26 H94" {...s} />
    </svg>
  ),
  'Tabel Angka': (
    <svg width="58" height="42" viewBox="0 0 58 42">
      {[
        ['2', '4', '6'],
        ['3', '9', '27'],
        ['5', '25', '?'],
      ].map((r, i) =>
        r.map((v, j) => (
          <text key={`${i}${j}`} x={4 + j * 19} y={12 + i * 13} fontSize="11" fontWeight="700" fill="currentColor">
            {v}
          </text>
        )),
      )}
    </svg>
  ),
};

/** Picture options as tiles in a row, each letter under its picture; marked once answered. */
function FigureOptions({ q, chosen, onAnswer }: { q: Question; chosen?: OptionLabel; onAnswer: (l: OptionLabel) => void }) {
  const best = chosen ? feedback(q, chosen).best : [];
  return (
    <div key={q.id} className="mt-5 grid max-w-[31rem] grid-cols-5 gap-2 border-t border-slate-200 pt-4 sm:gap-2.5 dark:border-slate-700">
      {q.options.map((o) => {
        const ok = !!chosen && best.includes(o.label);
        const no = !!chosen && chosen === o.label && !ok;
        return (
          <button
            key={o.label}
            type="button"
            disabled={!!chosen}
            aria-pressed={chosen === o.label}
            onClick={() => onAnswer(o.label)}
            className="group flex flex-col-reverse items-center gap-1.5 rounded-lg disabled:cursor-default"
          >
            <span
              className={`grid h-6 w-6 place-items-center rounded-full border-2 text-xs font-extrabold ${
                ok
                  ? 'border-lulus bg-lulus text-white'
                  : no
                    ? 'border-red-600 bg-red-600 text-white dark:border-red-400 dark:bg-red-400 dark:text-slate-950'
                    : 'border-navy dark:border-slate-200'
              }`}
            >
              {o.label}
            </span>
            <span
              className={`pic-tile grid aspect-square w-full [&>span]:w-full place-items-center overflow-hidden rounded-lg bg-white transition dark:bg-slate-900 [&_svg]:h-auto [&_svg]:w-full ${
                ok
                  ? 'border-[2.5px] border-lulus'
                  : no
                    ? 'border-[2.5px] border-red-600 dark:border-red-400'
                    : `border-[1.5px] border-slate-300 dark:border-slate-600 ${chosen ? 'opacity-70' : 'group-hover:border-navy dark:group-hover:border-slate-200'}`
              }`}
            >
              {o.figure ? <CellView cell={o.figure} size={88} /> : <RichText text={o.text} />}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function Label({ children }: { children: ReactNode }) {
  return <p className="mb-1.5 text-xs font-bold text-slate-600 dark:text-slate-400">{children}</p>;
}

/**
 * Lab Pola (docs/rancangan-figural-v2.md §7.3): pick a topic from the gallery, a kind of question, a
 * level and kinds of rule, see a question made on the spot, answer it, trace its rules, and turn the
 * kind into a practice set. No AI, so it is free and works offline.
 */
export default function Lab() {
  const [params, setParams] = useSearchParams();
  const nav = useNavigate();
  const [mod, setMod] = useState<Figural | null>(null);
  const wanted = params.get('resep') ?? '';
  const [topic, setTopic] = useState<string>(FIGURAL_RECIPES[wanted]?.topic ?? FIGURAL_TOPICS[0]);
  const [recipe, setRecipe] = useState<string>(FIGURAL_RECIPES[wanted] ? wanted : '');
  const [level, setLevel] = useState<Difficulty>('sedang');
  const [families, setFamilies] = useState<string[]>([]);
  const [q, setQ] = useState<Question | null>(null);
  const [chosen, setChosen] = useState<OptionLabel | undefined>();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // The generators load only on this page.
  useEffect(() => {
    void import('../domain/figural').then(setMod);
  }, []);

  const recipes: Archetype[] = useMemo(() => mod?.ARCHETYPES.filter((a) => a.topic === topic) ?? [], [mod, topic]);
  const arch = recipes.find((a) => a.id === recipe) ?? recipes[0];
  const lv = arch && !arch.levels.includes(level) ? arch.levels[arch.levels.length - 1] : level;

  function make(a = arch, d = level, f = families) {
    if (!mod || !a) return;
    setError('');
    setChosen(undefined);
    try {
      setQ(mod.makeWith(a, a.levels.includes(d) ? d : a.levels[a.levels.length - 1], Math.random, f.length ? f : undefined));
    } catch {
      setQ(null);
      setError('Kombinasi aturan ini belum bisa dibuat pada tingkat ini. Coba tingkat lain atau aturan lain.');
    }
  }

  // A first question as soon as the recipes are here, and again whenever the choice changes.
  useEffect(() => {
    if (mod && arch) make(arch, level, families);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mod, arch?.id, level, families.join()]);

  function pickRecipe(id: string) {
    setRecipe(id);
    setFamilies([]);
    setParams(id ? { resep: id } : {}, { replace: true });
  }

  async function practice() {
    if (!arch) return;
    setBusy(true);
    try {
      const set = await createFiguralSet(`Lab: ${arch.name} (${lv})`, [
        { topic: arch.topic, difficulty: lv, count: 10, archetypes: [arch.id], ...(families.length ? { families } : {}) },
      ]);
      nav(`/simulation?set=${set.id}&mode=practice`);
    } finally {
      setBusy(false);
    }
  }

  const pictures = !!q && q.options.every((o) => o.figure);
  const right = q && chosen ? feedback(q, chosen) : undefined;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Lab Pola"
        description="Soal gambar dan tabel angka yang langsung dibuat aplikasi. Tanpa AI dan tanpa kuota; setiap soal diperiksa agar jawabannya tepat satu."
      />

      {/* Topics as a gallery: each shows what its questions look like. A row to scroll on a phone. */}
      <div className="-mx-4 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
        <div role="group" aria-label="Topik" className="flex gap-2 sm:grid sm:grid-cols-4 sm:gap-2.5 xl:grid-cols-8">
          {FIGURAL_TOPICS.map((t) => {
            const on = t === topic;
            return (
              <button
                key={t}
                type="button"
                aria-pressed={on}
                onClick={() => {
                  setTopic(t);
                  pickRecipe('');
                }}
                className={`flex w-28 shrink-0 flex-col gap-1.5 rounded-xl bg-white p-2.5 text-left sm:w-auto dark:bg-slate-900 ${
                  on
                    ? 'border-2 border-navy shadow-md shadow-navy/8 dark:border-slate-100'
                    : 'border-[1.5px] border-slate-200 hover:border-slate-400 dark:border-slate-700 dark:hover:border-slate-500'
                }`}
              >
                <span aria-hidden className="grid h-11 place-items-center rounded-lg bg-slate-50 text-navy dark:bg-slate-800 dark:text-slate-100 [&_svg]:max-w-full">
                  {THUMBS[t]}
                </span>
                <span className={`text-[13px] leading-tight ${on ? 'font-extrabold' : 'font-bold'}`}>{t}</span>
                <span className="muted -mt-1 text-[11.5px]">
                  {kinds(t)} jenis
                  {FIGURAL_EXTRA.includes(t) && (
                    <>
                      {' · '}
                      <span className="font-semibold whitespace-nowrap text-amber-800 dark:text-amber-300">di luar kisi-kisi</span>
                    </>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-7">
        <div className="space-y-5">
          <div>
            <Label>Jenis soal {topic}</Label>
            {!mod ? (
              <p className="muted text-sm">Memuat…</p>
            ) : (
              <>
                {/* A phone gets a menu; a wide screen lists each kind with what it is about. */}
                <select className="input w-full lg:hidden" aria-label={`Jenis soal ${topic}`} value={arch?.id ?? ''} onChange={(e) => pickRecipe(e.target.value)}>
                  {recipes.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </select>
                <ul className="border-t-2 border-navy max-lg:hidden dark:border-slate-300">
                  {recipes.map((a) => {
                    const on = a.id === arch?.id;
                    return (
                      <li key={a.id} className="border-b border-slate-200 dark:border-slate-700">
                        <button type="button" aria-pressed={on} onClick={() => pickRecipe(a.id)} className="grid w-full grid-cols-[1.125rem_minmax(0,1fr)] gap-2.5 py-2 text-left">
                          <span
                            aria-hidden
                            className={`mt-0.5 h-4 w-4 rounded-full ${on ? 'border-[5px] border-brand-600 dark:border-brand-300' : 'border-2 border-slate-300 dark:border-slate-600'}`}
                          />
                          <span>
                            <span className={`block text-[13.5px] ${on ? 'font-extrabold' : 'font-semibold'}`}>{a.name}</span>
                            <span className="muted block text-xs leading-snug">{a.about}</span>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </>
            )}
          </div>
          <div>
            <Label>Tingkat</Label>
            <div
              role="group"
              aria-label="Tingkat"
              className="grid grid-cols-3 overflow-hidden rounded-lg border-[1.5px] border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-900"
            >
              {LEVELS.map((d) => (
                <button
                  key={d}
                  type="button"
                  aria-pressed={d === lv}
                  disabled={!!arch && !arch.levels.includes(d)}
                  onClick={() => setLevel(d)}
                  className={`py-1.5 text-[13px] font-semibold not-first:border-l-[1.5px] not-first:border-slate-300 disabled:opacity-40 dark:not-first:border-slate-600 ${d === lv ? 'bg-navy font-bold text-white dark:bg-slate-100 dark:text-slate-950' : ''}`}
                >
                  {cap(d)}
                </button>
              ))}
            </div>
          </div>
          {!!arch?.families.length && (
            <div>
              <Label>Aturan yang dilatih (boleh lebih dari satu)</Label>
              <div className="flex flex-wrap gap-1.5">
                {arch.families.map((f) => {
                  const on = families.includes(f.id);
                  return (
                    <button
                      key={f.id}
                      type="button"
                      aria-pressed={on}
                      onClick={() => setFamilies(on ? families.filter((x) => x !== f.id) : [...families, f.id])}
                      className={`rounded-md border-[1.5px] px-2 py-0.5 text-[12.5px] ${on ? 'border-navy bg-brand-50 font-bold dark:border-slate-100 dark:bg-slate-800' : 'border-slate-300 bg-white font-semibold hover:border-slate-400 dark:border-slate-600 dark:bg-slate-900'}`}
                    >
                      {f.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="min-w-0 space-y-3">
          {FIGURAL_EXTRA.includes(topic) && (
            <p className="rounded-lg bg-kuning-pucat px-3 py-2 text-sm text-navy dark:bg-tanah dark:text-tanah-teks">
              {topic} tidak disebut di kisi-kisi SKD terbaru, yang meminta analogi, deret, dan matriks gambar. Tetap berguna sebagai latihan pola, tetapi dahulukan tiga topik itu.
            </p>
          )}
          {error && <p className="card text-sm text-amber-800 dark:text-amber-300">{error}</p>}
          {q && (
            <section className="card sm:px-6 sm:py-5" aria-label="Soal contoh">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <span className="muted text-[13px]">
                  <b className="font-extrabold text-tiu">TIU</b> · {arch?.name ?? q.topic} · {q.difficulty}
                </span>
                <div className="flex flex-wrap gap-2 max-sm:w-full sm:ml-auto">
                  <button type="button" className="btn btn-sm" onClick={() => make()}>
                    Soal lain
                  </button>
                  <button type="button" className="btn btn-sm btn-primary" disabled={busy} onClick={() => void practice()}>
                    Latihan 10 soal jenis ini
                  </button>
                </div>
              </div>
              <div className="mt-3 text-[15px] leading-relaxed sm:text-base">
                <RichText text={q.stem} />
              </div>
              <StemMedia q={q} />
              {pictures ? <FigureOptions q={q} chosen={chosen} onAnswer={setChosen} /> : <AnswerOptions q={q} chosen={chosen} revealed={!!chosen} onAnswer={setChosen} />}
              {chosen && right && (
                <div className="mt-5 rounded-xl bg-slate-50 px-4 py-3 dark:bg-slate-800/60">
                  <p className="font-extrabold" role="status">
                    Jawaban Anda {chosen},{' '}
                    {right.correct ? (
                      <span className="text-lulus">tepat</span>
                    ) : (
                      <>
                        <span className="text-red-700 dark:text-red-300">belum tepat</span>. Jawabannya {right.best.join(', ')}
                      </>
                    )}
                    .
                  </p>
                  <Explanation q={q} />
                </div>
              )}
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
