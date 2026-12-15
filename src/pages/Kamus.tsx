import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { KAMUS_TIU } from '../data/kamusTiu';
import { isLegacyTopic } from '../domain/blueprint';
import { KAMUS_LOGIC, KAMUS_TOPICS, kamusPath, type KamusEntry, type KamusTopic } from '../domain/kamus';
import { startGeneration } from '../engine/generator';
import { createRemedialSet } from '../engine/sets';
import { hasTrik, trikPath } from '../domain/trik';
import { normalizeText } from '../lib/id';
import { RichText } from '../components/RichText';
import { PageHeader } from '../components/ui';

/** Questions in the practice set a topic offers. */
const PRACTICE_SIZE = 10;

/** Topics the newest SKD grid dropped: kept for the questions already in the bank, listed apart. */
const old = (t: string) => isLegacyTopic('TIU', t);
const GROUPS: [string, KamusTopic[]][] = [
  ['Hitungan', KAMUS_TOPICS.filter((t) => !KAMUS_LOGIC.has(t) && !old(t))],
  ['Penalaran', KAMUS_TOPICS.filter((t) => KAMUS_LOGIC.has(t) && !old(t))],
  ['Di luar kisi-kisi terbaru', KAMUS_TOPICS.filter(old)],
];

const NOTE_LABEL: Record<NonNullable<KamusEntry['noteKind']> | 'ingat', string> = { ciri: 'Cirinya', jebakan: 'Jebakan', trik: 'Trik', ingat: 'Ingat' };

const countOf = (topic: KamusTopic) => KAMUS_TIU.filter((e) => e.topic === topic).length;
const unit = (topic: KamusTopic) => (KAMUS_LOGIC.has(topic) ? 'pola penalaran' : 'rumus');

/** The formulas on their own, a series drawn with its differences, reasoning patterns, or the rule in words. */
function Board({ e }: { e: KamusEntry }) {
  const tint = 'rounded-xl bg-[#ecf4f5] px-4 py-3 dark:bg-tiu/12';
  if (e.pola) {
    return (
      <div className="space-y-2">
        {e.pola.map((p, i) => (
          <div
            key={i}
            className={`grid grid-cols-[4.5rem_minmax(0,1fr)] gap-x-3 gap-y-1 rounded-xl px-4 py-3 ${p.keliru ? 'bg-red-600/8 dark:bg-red-400/12' : 'bg-[#ecf4f5] dark:bg-tiu/12'}`}
          >
            {p.keliru && <p className="col-span-2 mb-1 text-xs font-bold text-red-700 dark:text-red-300">Keliru: {p.keliru}</p>}
            {p.premis.map((x, j) => (
              <PolaRow key={j} label={`Premis ${j + 1}`} keliru={!!p.keliru}>
                <RichText text={x} />
              </PolaRow>
            ))}
            <hr className="col-span-2 my-1 border-t-[1.5px] border-navy dark:border-slate-300" />
            <PolaRow label={p.keliru ? 'Bukan' : 'Jadi'} keliru={!!p.keliru}>
              <b className={p.keliru ? 'text-red-700 dark:text-red-300' : ''}>
                {p.keliru ? (
                  <s className="decoration-2">
                    <RichText text={p.jadi} />
                  </s>
                ) : (
                  <RichText text={p.jadi} />
                )}
              </b>
            </PolaRow>
          </div>
        ))}
      </div>
    );
  }
  if (e.deret) {
    const { suku, selisih = [], loncat } = e.deret;
    const said = `Contoh deret ${suku.join(', ')}${selisih.map((s, i) => `; selisih ${i ? `tingkat ${i + 1}` : ''} ${s.join(', ')}`).join('')}${loncat ? '; suku ganjil dan suku genap membentuk dua deret' : ''}.`;
    return (
      <div className={`${tint} space-y-2`}>
        <div role="img" aria-label={said} className="font-semibold tabular-nums [--c:2.25rem] sm:[--c:2.75rem]">
          <Row items={suku.map(String)} className="text-[15px]" tint={loncat ? (i) => i % 2 === 0 : undefined} />
          {selisih.map((s, i) => (
            <Row key={i} items={s} offset={i + 1} className={i ? 'text-xs text-slate-600 dark:text-slate-300' : 'text-[13px] text-tiu'} />
          ))}
        </div>
        <p className="text-sm">
          <RichText text={e.formula} />
        </p>
      </div>
    );
  }
  if (e.rumus) {
    return (
      <div className={`${tint} grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-2 overflow-x-auto`}>
        {e.rumus.map((r, i) => (
          <div key={i} className="contents">
            <span className="text-xs font-bold whitespace-nowrap text-tiu">{r.label}</span>
            <span className={`text-base whitespace-nowrap sm:text-[17px] ${r.label ? '' : 'col-start-1 col-end-3'}`}>
              <RichText text={`$${r.tex}$`} />
            </span>
          </div>
        ))}
        {e.keterangan && (
          <p className="col-span-2 text-xs text-slate-600 dark:text-slate-300">
            <RichText text={e.keterangan} />
          </p>
        )}
      </div>
    );
  }
  return (
    <p className={`${tint} text-sm leading-relaxed`}>
      <RichText text={e.formula} />
    </p>
  );
}

function PolaRow({ label, keliru, children }: { label: string; keliru: boolean; children: ReactNode }) {
  return (
    <>
      <span className={`pt-0.5 text-xs font-bold ${keliru ? 'text-red-700 dark:text-red-300' : 'text-tiu'}`}>{label}</span>
      <span className="text-[15px]">{children}</span>
    </>
  );
}

/** One line of a series diagram; each step sits between the two terms it joins. */
function Row({ items, offset = 0, className, tint }: { items: string[]; offset?: number; className?: string; tint?: (i: number) => boolean }) {
  return (
    <div className={`flex ${className ?? ''}`} style={{ marginLeft: `calc(var(--c) * ${offset / 2})` }}>
      {items.map((x, i) => (
        <span key={i} className={`w-(--c) shrink-0 text-center ${tint?.(i) ? 'text-tiu' : ''}`}>
          {x}
        </span>
      ))}
      {tint && <span className="w-(--c) shrink-0 text-center text-tiu">?</span>}
    </div>
  );
}

/** An example question; its answer stays hidden until asked for, so it can be tried first. */
function Example({ e }: { e: KamusEntry }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="text-sm">
      <span className="text-xs font-bold text-slate-600 dark:text-slate-400">Contoh</span>
      <p className="leading-relaxed">
        <RichText text={e.example.question} />
      </p>
      {open ? (
        <p className="mt-2 border-t border-dashed border-slate-300 pt-2 leading-relaxed dark:border-slate-600">
          <b>Jawab:</b> <RichText text={e.example.solution} />
        </p>
      ) : (
        <button type="button" className="btn btn-sm mt-2" aria-label={`Lihat jawaban: ${e.title}`} onClick={() => setOpen(true)}>
          Lihat jawaban
        </button>
      )}
    </div>
  );
}

function Entry({ e }: { e: KamusEntry }) {
  const kind = e.noteKind ?? 'ingat';
  return (
    <article
      className="grid gap-x-6 gap-y-3 border-b border-slate-200 py-5 md:grid-cols-[10rem_minmax(0,1fr)] xl:grid-cols-[11rem_minmax(0,1fr)_15rem] dark:border-slate-700"
      aria-labelledby={`k-${e.id}`}
    >
      <div>
        <h3 id={`k-${e.id}`} className="text-base leading-snug font-bold">
          {e.title}
        </h3>
        {e.note && (
          <p className="mt-1.5 text-[13px] leading-snug text-slate-600 dark:text-slate-300">
            <b className={`block text-xs font-extrabold ${kind === 'jebakan' ? 'text-amber-700 dark:text-kuning' : 'text-tiu'}`}>{NOTE_LABEL[kind]}</b>
            <RichText text={e.note} />
            {kind === 'trik' && hasTrik('TIU', e.topic) && (
              <Link className="mt-1 block text-xs font-semibold text-brand-600 underline dark:text-brand-300" to={trikPath(e.topic)}>
                Trik lengkap di Tips & Trik TIU
              </Link>
            )}
          </p>
        )}
      </div>
      <div className="min-w-0">
        <Board e={e} />
      </div>
      <div className="md:col-start-2 xl:col-start-auto">
        <Example e={e} />
      </div>
    </article>
  );
}

/**
 * Kamus Rumus TIU (#47): formulas and reasoning patterns, curated by hand, offline like every page. One
 * topic at a time (`?topik=`), the way a question's explanation links to it; the search spans them all.
 */
export default function Kamus() {
  const [params] = useSearchParams();
  const nav = useNavigate();
  const topic = KAMUS_TOPICS.find((t) => t === params.get('topik')) ?? KAMUS_TOPICS[0];
  const [q, setQ] = useState('');
  const [busy, setBusy] = useState(false);
  const top = useRef<HTMLDivElement>(null);

  // A topic picked further down the page starts at its top.
  useEffect(() => {
    if (top.current && top.current.getBoundingClientRect().top < 0) top.current.scrollIntoView({ block: 'start' });
  }, [topic]);

  const needle = normalizeText(q);
  const found = useMemo(
    () => (needle ? KAMUS_TIU.filter((e) => normalizeText(`${e.topic} ${e.title} ${e.formula} ${e.note ?? ''} ${e.keterangan ?? ''} ${e.example.question}`).includes(needle)) : []),
    [needle],
  );
  const entries = KAMUS_TIU.filter((e) => e.topic === topic);

  async function practise() {
    setBusy(true);
    try {
      const set = await createRemedialSet([{ subtest: 'TIU', topic }], PRACTICE_SIZE, [], `Latihan TIU ${topic.toLowerCase()}`);
      if (set.batches.length) void startGeneration(set.id);
      nav(`/sets/${set.id}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Kamus Rumus TIU"
        description="Rumus dan pola soal TIU, masing-masing dengan contoh yang sudah dihitung ulang oleh aplikasi. Disusun manual, bukan oleh AI; bukan materi resmi BKN."
        actions={
          <input
            className="input w-80 max-w-full max-sm:w-full"
            type="search"
            aria-label="Cari rumus"
            placeholder="Cari rumus: persen, deret, kecepatan…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        }
      />
      <div ref={top} className="scroll-mt-4 lg:grid lg:grid-cols-[12rem_minmax(0,1fr)] lg:items-start lg:gap-9">
        {/* Topics: a row of chips to scroll on small screens, a list that stays in view on wide ones. */}
        <nav aria-label="Topik kamus" className="-mx-4 mb-5 overflow-x-auto px-4 lg:sticky lg:top-5 lg:mx-0 lg:mb-0 lg:overflow-visible lg:px-0">
          <div className="flex gap-1.5 lg:flex-col lg:gap-5">
            {GROUPS.map(([name, topics]) => (
              <div key={name} className="contents lg:block">
                <p className="mb-1.5 hidden text-xs font-bold text-slate-600 lg:block dark:text-slate-400">{name}</p>
                <ul className="contents lg:block lg:space-y-0.5">
                  {topics.map((t) => {
                    const on = t === topic && !needle;
                    return (
                      <li key={t} className="shrink-0">
                        <Link
                          to={kamusPath(t)}
                          onClick={() => setQ('')}
                          aria-current={on ? 'page' : undefined}
                          className={`relative flex items-center justify-between gap-3 rounded-lg border-[1.5px] px-3 py-1.5 text-[13px] whitespace-nowrap lg:-ml-2.5 lg:border-0 lg:px-2.5 lg:py-1.5 lg:text-sm ${
                            on
                              ? 'border-navy bg-navy font-bold text-white lg:bg-white lg:font-extrabold lg:text-navy dark:border-slate-100 dark:bg-slate-100 dark:text-slate-900 lg:dark:bg-slate-800 lg:dark:text-slate-100'
                              : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-50 lg:bg-transparent dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 lg:dark:bg-transparent dark:hover:bg-slate-800'
                          }`}
                        >
                          {on && <span aria-hidden className="absolute inset-y-1.5 -left-0.5 hidden w-[3px] rounded bg-tiu lg:block" />}
                          {t}
                          <span className="muted hidden text-xs tabular-nums lg:inline">{countOf(t)}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </nav>

        <div className="min-w-0">
          {needle ? (
            <section aria-labelledby="kamus-hasil">
              <h2 id="kamus-hasil" className="border-b-2 border-navy pb-3 text-xl dark:border-slate-300">
                {found.length ? `${found.length} hasil untuk "${q}"` : `Tidak ada rumus yang cocok dengan "${q}".`}
              </h2>
              {KAMUS_TOPICS.map((t) => {
                const hits = found.filter((e) => e.topic === t);
                return hits.length ? (
                  <section key={t} aria-label={t}>
                    <p className="mt-5 text-xs font-bold text-tiu">{t}</p>
                    {hits.map((e) => (
                      <Entry key={e.id} e={e} />
                    ))}
                  </section>
                ) : null;
              })}
            </section>
          ) : (
            <section aria-labelledby="kamus-topik" key={topic}>
              <div className="flex flex-wrap items-end gap-x-3.5 gap-y-3 border-b-2 border-navy pb-3 dark:border-slate-300">
                <h2 id="kamus-topik" className="text-2xl leading-tight tracking-tight sm:text-[28px]">
                  {topic}
                </h2>
                <span className="muted pb-0.5 text-sm">
                  {entries.length} {unit(topic)}
                </span>
                <div className="flex flex-wrap gap-2 max-sm:w-full sm:ml-auto">
                  <Link className="btn btn-sm" to="/kisi?sub=TIU">
                    Lihat di Kisi-kisi
                  </Link>
                  {hasTrik('TIU', topic) && (
                    <Link className="btn btn-sm" to={trikPath(topic)}>
                      Tips & trik
                    </Link>
                  )}
                  {!old(topic) && (
                    <button type="button" className="btn btn-primary btn-sm" disabled={busy} onClick={() => void practise()}>
                      {busy ? 'Menyiapkan…' : `Latihan ${PRACTICE_SIZE} soal ${topic}`}
                    </button>
                  )}
                </div>
              </div>
              {old(topic) && (
                <p className="mt-3 rounded-lg bg-kuning-pucat px-3 py-2 text-sm text-navy dark:bg-tanah dark:text-tanah-teks">
                  Topik ini tidak ada lagi di kisi-kisi SKD terbaru, jadi tidak dibuat untuk set baru. Kamusnya tetap ada untuk soal lama di Bank Soal.
                </p>
              )}
              {entries.map((e) => (
                <Entry key={e.id} e={e} />
              ))}
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
