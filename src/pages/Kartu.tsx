import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { useSearchParams } from 'react-router-dom';
import uudJson from '../data/uud1945.json';
import { db } from '../db';
import { LEMBAGA_NEGARA, type Lembaga } from '../data/lembagaNegara';
import { MATERI_NILAI, buildNilaiDecks } from '../data/materiNilai';
import { MATERI_TWK } from '../data/materiTwk';
import { babLabel, babTitle, buildDecks, buildLembagaDecks, cardQueue, findPasal, originOf, pasalKey, pasalLabel, type Card, type Deck, type UudData } from '../domain/cards';
import { GRADES, type CardState, type Grade } from '../domain/types';
import { gradeCard, startCards, stopCards } from '../engine/cards';
import { nextInterval, startOfDay } from '../engine/srs';
import { PageHeader, Tabs } from '../components/ui';

const uud = uudJson as UudData;
const UUD_DECKS = buildDecks(uud);
const LEMBAGA_DECKS = buildLembagaDecks(uud, LEMBAGA_NEGARA);
const MATERI_DECKS = [...buildLembagaDecks(uud, MATERI_TWK, { prefix: 'materi', label: 'Materi TWK' }), ...buildNilaiDecks()];
const DECKS = [...UUD_DECKS, ...LEMBAGA_DECKS, ...MATERI_DECKS];
const DECK = new Map(DECKS.map((d) => [d.id, d]));
const CARDS = new Map(DECKS.flatMap((d) => d.cards.map((c) => [c.id, c] as const)));
const ORDER = DECKS.flatMap((d) => d.cards.map((c) => c.id));
const PANCASILA = DECK.get('pancasila')!;
const PEMBUKAAN = DECK.get('pembukaan')!;
const BAB_DECKS = UUD_DECKS.filter((d) => d.id.startsWith('bab-'));
/** Every article in the order of the Constitution, for the reader's previous and next. */
const ALL_PASAL = uud.babs.flatMap((b) => b.pasal.map((p) => pasalKey(b, p)));
/** Where a non-UUD deck comes from, shown in place of its articles. */
const NILAI_SOURCE = new Map(MATERI_NILAI.map((d) => [`materi-${d.id}`, d.source]));
const SOURCES = new Map<string, Lembaga>([...LEMBAGA_NEGARA.map((l) => [`lembaga-${l.id}`, l] as const), ...MATERI_TWK.map((l) => [`materi-${l.id}`, l] as const)]);

type TabId = 'dasar' | 'uud' | 'lembaga' | 'materi';
const GROUPS: { id: TabId; name: string; short: string; decks: Deck[] }[] = [
  { id: 'dasar', name: 'Dasar negara', short: 'Dasar', decks: [PANCASILA, PEMBUKAAN] },
  { id: 'uud', name: 'Pasal UUD 1945', short: 'Pasal', decks: BAB_DECKS },
  { id: 'lembaga', name: 'Lembaga negara', short: 'Lembaga', decks: LEMBAGA_DECKS },
  { id: 'materi', name: 'Materi TWK', short: 'Materi', decks: MATERI_DECKS },
];
const tabOfDeck = (id: string): TabId => GROUPS.find((g) => g.decks.some((d) => d.id === id))?.id ?? 'dasar';
const cardCount = (decks: Deck[]) => decks.reduce((n, d) => n + d.cards.length, 0);

const GRADE_LABEL: Record<Grade, string> = { lupa: 'Lupa', sulit: 'Sulit', baik: 'Baik', mudah: 'Mudah' };
const CABANG: { id: NonNullable<Lembaga['cabang']>; name: string; what?: string }[] = [
  { id: 'eksekutif', name: 'Eksekutif', what: 'pemerintahan' },
  { id: 'legislatif', name: 'Legislatif', what: 'membentuk undang-undang' },
  { id: 'pemeriksa', name: 'Pemeriksa keuangan' },
  { id: 'yudikatif', name: 'Yudikatif', what: 'kekuasaan kehakiman' },
];

/** "Mahkamah Konstitusi (MK)" → ["Mahkamah Konstitusi", "MK"]. */
function splitName(name: string): [string, string | undefined] {
  const m = /^(.*) \(([A-Z]+)\)$/.exec(name);
  return m ? [m[1], m[2]] : [name, undefined];
}
/** "Pasal 2–3", "Pasal 24C", or "Pasal 27, 30" for articles apart. */
function pasalRange(pasal: string[], dash: boolean) {
  if (pasal.length === 1) return `Pasal ${pasal[0]}`;
  return dash ? `Pasal ${pasal[0]}–${pasal[pasal.length - 1]}` : `Pasal ${pasal.join(', ')}`;
}
/** The first words of a long text, cut at a word. */
function opening(text: string, max = 110) {
  if (text.length <= max) return text;
  return `${text.slice(0, text.lastIndexOf(' ', max)).replace(/[,;:]$/, '')}…`;
}

type States = Map<string, CardState>;

/** When a card comes back: due now, new, or in a few days. */
function CardWhen({ s, now }: { s?: CardState; now: number }) {
  if (!s) return <span className="text-xs text-slate-600 dark:text-slate-400">Belum dipelajari</span>;
  if (s.lastReviewedAt === undefined || s.due <= now)
    return <span className="self-start rounded-md bg-kuning px-1.5 text-xs leading-5 font-bold text-navy">{s.lastReviewedAt === undefined ? 'Baru' : 'Hari ini'}</span>;
  const days = Math.round((startOfDay(s.due) - startOfDay(now)) / 86_400_000);
  return <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">{days <= 1 ? 'Besok' : `${days} hari lagi`}</span>;
}

/** Start or stop learning a deck. */
function DeckButton({ deck, states, small }: { deck: Deck; states: States; small?: boolean }) {
  const on = deck.cards.filter((c) => states.has(c.id)).length;
  if (on < deck.cards.length)
    return (
      <button className={`btn ${small ? 'btn-sm' : ''}`} aria-label={`Pelajari ${deck.title}`} onClick={() => void startCards(deck.cards.map((c) => c.id))}>
        Pelajari{small ? '' : ` ${deck.cards.length - on} kartu`}
      </button>
    );
  return (
    <button
      className={`btn btn-ghost ${small ? 'btn-sm' : ''}`}
      aria-label={`Berhenti mempelajari ${deck.title}`}
      onClick={() => confirm(`Berhenti mempelajari ${deck.title}? Jadwal ulangan kartunya dihapus.`) && void stopCards(deck.cards.map((c) => c.id))}
    >
      Berhenti{small ? '' : ' mempelajari'}
    </button>
  );
}

const learnedText = (deck: Deck, states: States) => {
  const on = deck.cards.filter((c) => states.has(c.id)).length;
  return on === 0 ? `${deck.cards.length} kartu` : on === deck.cards.length ? `${on} kartu, semua dipelajari` : `${deck.cards.length} kartu, ${on} dipelajari`;
};

function SectionHead({ deck, states, note }: { deck: Deck; states: States; note?: string }) {
  return (
    <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-2">
      <h2 className="text-[17px]">{deck.title}</h2>
      <span className="text-sm text-slate-600 dark:text-slate-400">{note ?? learnedText(deck, states)}</span>
      <span className="ml-auto">
        <DeckButton deck={deck} states={states} />
      </span>
    </div>
  );
}

/** Pancasila as five numbered principles, and the preamble as its four paragraphs. */
function DasarNegara({ states, now, highlight }: { states: States; now: number; highlight: string }) {
  return (
    <div className="space-y-7">
      <section
        id="dek-pancasila"
        aria-label="Pancasila"
        className={highlight === 'pancasila' ? 'rounded-lg ring-2 ring-brand-500 ring-offset-4 ring-offset-canvas dark:ring-offset-slate-950' : ''}
      >
        <SectionHead deck={PANCASILA} states={states} />
        <ol className="grid border-t-2 border-navy max-md:divide-y max-md:divide-slate-200 md:grid-cols-5 md:divide-x md:divide-slate-200 dark:border-slate-100 dark:divide-slate-800">
          {PANCASILA.cards.map((c, i) => (
            <li key={c.id} className="flex gap-3 py-3 md:flex-col md:gap-2 md:px-4 md:first:pl-0">
              <span aria-hidden className="w-7 shrink-0 text-2xl leading-none font-extrabold text-twk md:text-[2.125rem]">
                {i + 1}
              </span>
              <span className="flex flex-1 flex-col gap-2">
                <span className="leading-snug font-bold md:flex-1">
                  <span className="sr-only">Sila ke-{i + 1}: </span>
                  {c.back.replace('Permusyawaratan/Perwakilan', 'Permusyawaratan/​Perwakilan')}
                </span>
                <CardWhen s={states.get(c.id)} now={now} />
              </span>
            </li>
          ))}
        </ol>
      </section>
      <section
        id="dek-pembukaan"
        aria-label="Pembukaan UUD 1945"
        className={highlight === 'pembukaan' ? 'rounded-lg ring-2 ring-brand-500 ring-offset-4 ring-offset-canvas dark:ring-offset-slate-950' : ''}
      >
        <SectionHead deck={PEMBUKAAN} states={states} note={`${PEMBUKAAN.cards.length} kartu, satu per alinea`} />
        <ol className="grid border-t-2 border-navy max-md:divide-y max-md:divide-slate-200 md:grid-cols-4 md:divide-x md:divide-slate-200 dark:border-slate-100 dark:divide-slate-800">
          {PEMBUKAAN.cards.map((c, i) => (
            <li key={c.id} className="flex flex-col gap-1 py-3 md:px-4 md:first:pl-0">
              <span className="text-xs font-bold text-slate-600 dark:text-slate-400">Alinea {i + 1}</span>
              <q className="text-sm leading-relaxed">{opening(c.back)}</q>
              <CardWhen s={states.get(c.id)} now={now} />
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}

/** One article from the official text, with its chapter and the amendment that wrote it. */
function PasalView({ id, onOpen }: { id: string; onOpen: (id: string) => void }) {
  const found = findPasal(uud, id);
  if (!found)
    return (
      <section className="card text-sm" aria-label="Pasal">
        Pasal {id} tidak ada di UUD 1945. Rujukan soal itu kemungkinan keliru; periksa ke sumber resmi.
      </section>
    );
  const { bab, pasal } = found;
  const key = pasalKey(bab, pasal);
  const i = ALL_PASAL.indexOf(key);
  const origins = new Set(pasal.ayat.map((a) => originOf(a.amendments)));
  const oneOrigin = origins.size === 1 ? [...origins][0] : undefined;
  return (
    <section className="card space-y-2 p-5" aria-labelledby="pasal-title">
      <div className="text-xs font-bold text-twk">{babLabel(bab)}</div>
      <h2 id="pasal-title" className="text-2xl tracking-[-0.02em]">
        <span className="sr-only">UUD 1945 </span>
        {pasalLabel(bab, pasal)}
      </h2>
      {pasal.ayat.length ? (
        <ol className="text-sm leading-relaxed">
          {pasal.ayat.map((a) => (
            <li key={a.no} className="grid grid-cols-[1.75rem_1fr] border-t border-slate-100 py-1.5 dark:border-slate-800">
              <span className="font-bold text-slate-500 dark:text-slate-400">({a.no})</span>
              <span>
                {a.text}
                {!oneOrigin && <span className="muted text-xs"> · {originOf(a.amendments)}</span>}
              </span>
            </li>
          ))}
        </ol>
      ) : (
        <p className="text-sm leading-relaxed">{pasal.text}</p>
      )}
      <p className="muted text-xs">
        {oneOrigin ?? (pasal.ayat.length ? '' : originOf(pasal.amendments))}
        {oneOrigin || !pasal.ayat.length ? '. ' : ''}Teks dan ejaan disalin apa adanya dari naskah resmi. Bila rujukan soal berbeda, laporkan soalnya lewat tautan "Laporkan atau
        beri nilai" di bawah pembahasannya.
      </p>
      <div className="flex flex-wrap gap-2 pt-1">
        <button className="btn btn-sm" disabled={i <= 0} onClick={() => onOpen(ALL_PASAL[i - 1])}>
          Pasal sebelumnya
        </button>
        <button className="btn btn-sm" disabled={i >= ALL_PASAL.length - 1} onClick={() => onOpen(ALL_PASAL[i + 1])}>
          Pasal berikutnya
        </button>
      </div>
    </section>
  );
}

/** The Constitution as a book: a map of its chapters, and the open article beside it. */
function PasalUud({ states, pasal, onOpen, highlight }: { states: States; pasal: string; onOpen: (id: string) => void; highlight: string }) {
  const [query, setQuery] = useState('');
  const open = findPasal(uud, pasal);
  const openBab = open ? `bab-${open.bab.id}` : '';
  const total = cardCount(BAB_DECKS);
  const chapters = uud.babs.filter((b) => !b.removed && b.id !== 'peralihan' && b.id !== 'tambahan').length;
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] xl:gap-8">
      <section aria-labelledby="bab-title" className="min-w-0">
        <div className="mb-3 flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h2 id="bab-title" className="text-[17px]">
            {chapters} bab dan 2 aturan, {total} kartu
          </h2>
          <span className="text-sm text-slate-600 dark:text-slate-400">Pilih bab untuk membaca pasalnya, lalu pelajari kartunya.</span>
        </div>
        <ul className="grid grid-cols-2 border-t-2 border-navy sm:grid-cols-3 xl:grid-cols-4 dark:border-slate-100">
          {uud.babs.map((b) => {
            const deck = DECK.get(`bab-${b.id}`);
            const aturan = b.id === 'peralihan' || b.id === 'tambahan';
            const head = (
              <span className={`text-xl leading-tight font-extrabold tracking-[-0.02em] ${b.removed ? 'text-slate-500 line-through dark:text-slate-400' : 'text-twk'}`}>
                {aturan ? 'Aturan' : b.id}
              </span>
            );
            if (!deck)
              return (
                <li key={b.id} className="flex flex-col gap-0.5 border-b border-slate-200 p-3 pl-0 dark:border-slate-800">
                  {head}
                  <span className="text-[13px] leading-snug font-bold text-slate-500 line-through dark:text-slate-400">{babTitle(b)}</span>
                  <span className="text-xs text-slate-600 dark:text-slate-400">Dihapus pada Perubahan Keempat</span>
                </li>
              );
            const on = deck.cards.filter((c) => states.has(c.id)).length;
            const current = deck.id === openBab;
            return (
              <li key={b.id} id={`dek-${deck.id}`} className="border-b border-slate-200 dark:border-slate-800">
                <button
                  className={`flex h-full w-full flex-col items-start gap-0.5 p-3 text-left hover:bg-white dark:hover:bg-slate-900 ${current ? 'bg-brand-50 dark:bg-slate-800' : ''} ${highlight === deck.id ? 'ring-2 ring-brand-500 ring-inset' : ''}`}
                  aria-current={current ? 'true' : undefined}
                  aria-label={`${babLabel(b)}, ${deck.cards.length} kartu${on ? `, ${on} dipelajari` : ''}`}
                  onClick={() => onOpen(pasalKey(b, b.pasal[0]))}
                >
                  {head}
                  <span className="text-[13px] leading-snug font-bold">{babTitle(b)}</span>
                  <span className="text-xs text-slate-600 dark:text-slate-400">
                    {deck.cards.length} kartu{on ? `, ${on} dipelajari` : ''}
                  </span>
                  <span aria-hidden className="mt-1 block h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                    <span className="block h-full rounded-full bg-twk" style={{ width: `${(on / deck.cards.length) * 100}%` }} />
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>
      <div className="min-w-0 space-y-3 lg:sticky lg:top-5">
        {/* Look up one article, e.g. "28I" or "Pasal 33". */}
        <form
          role="search"
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            const id = query.replace(/^\s*pasal\s*/i, '').trim();
            if (id) onOpen(id);
          }}
        >
          <input
            className="input min-w-0 flex-1"
            type="search"
            aria-label="Buka pasal UUD 1945"
            placeholder="Buka pasal, mis. 28I"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button className="btn" type="submit">
            Buka
          </button>
        </form>
        {pasal ? <PasalView id={pasal} onOpen={onOpen} /> : <p className="muted text-sm">Pilih bab di samping, atau ketik nomor pasal, untuk membaca teks resminya.</p>}
        {open && DECK.get(openBab) && (
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="text-slate-600 dark:text-slate-400">{babLabel(open.bab)}:</span>
            <DeckButton deck={DECK.get(openBab)!} states={states} />
          </div>
        )}
      </div>
    </div>
  );
}

/** Institutions grouped by the power they hold, each with its own articles. */
function LembagaNegara({ states, highlight }: { states: States; highlight: string }) {
  return (
    <div className="grid gap-x-7 gap-y-6 lg:grid-cols-[1.3fr_3fr]">
      {CABANG.map((c) => {
        const decks = LEMBAGA_DECKS.filter((d) => SOURCES.get(d.id)?.cabang === c.id);
        return (
          <section key={c.id} aria-labelledby={`cabang-${c.id}`}>
            <div className="flex items-baseline justify-between gap-2 border-b-2 border-navy pb-2 dark:border-slate-100">
              <h2 id={`cabang-${c.id}`} className="text-sm">
                {c.name}
              </h2>
              {c.what && <span className="text-xs text-slate-600 dark:text-slate-400">{c.what}</span>}
            </div>
            <ul className={`grid ${decks.length > 1 ? 'grid-cols-3 divide-x divide-slate-200 dark:divide-slate-800' : ''}`}>
              {decks.map((d) => {
                const [name, abbr] = splitName(d.title);
                return (
                  <li
                    key={d.id}
                    id={`dek-${d.id}`}
                    className={`flex flex-col gap-1 border-b border-slate-200 py-3.5 pr-3 not-first:pl-3 dark:border-slate-800 ${highlight === d.id ? 'bg-brand-50 dark:bg-slate-800' : ''}`}
                  >
                    <span className="text-[1.75rem] leading-none font-extrabold tracking-[-0.03em]">{abbr ?? name.split(' ')[0]}</span>
                    <span className="min-h-[2.5em] text-[13px] leading-tight font-semibold text-slate-600 dark:text-slate-400">{name}</span>
                    <span className="mb-2 text-xs text-slate-600 dark:text-slate-400">
                      {pasalRange(SOURCES.get(d.id)!.pasal, true)} · {learnedText(d, states)}
                    </span>
                    <span className="mt-auto">
                      <DeckButton deck={d} states={states} small />
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
      <p className="muted max-w-[80ch] text-xs lg:col-span-2">Kementerian negara ada di tab Pasal UUD 1945, BAB V. Setiap kartu menyebut pasal dan ayatnya.</p>
    </div>
  );
}

/** The articles behind the TWK sub-materials of the SKD grid. */
function MateriTwk({ states, highlight }: { states: States; highlight: string }) {
  return (
    <div className="space-y-3">
      <p className="muted max-w-[80ch] text-sm">
        Pasal UUD 1945 untuk materi bela negara, pilar negara (NKRI), dan bahasa negara di Kisi-kisi SKD, dikutip apa adanya; lalu nilai dasar bela negara dan nilai antikorupsi,
        diringkas dari undang-undang dan KPK dengan sumbernya.
      </p>
      <ul className="grid border-t-2 border-navy md:grid-cols-3 md:divide-x md:divide-slate-200 dark:border-slate-100 dark:divide-slate-800">
        {MATERI_DECKS.map((d) => (
          <li
            key={d.id}
            id={`dek-${d.id}`}
            className={`flex flex-col gap-1 border-b border-slate-200 py-3.5 md:px-4 md:first:pl-0 dark:border-slate-800 ${highlight === d.id ? 'bg-brand-50 dark:bg-slate-800' : ''}`}
          >
            <span className="text-[15px] font-bold">{d.title}</span>
            <span className="text-xs text-slate-600 dark:text-slate-400">
              {SOURCES.has(d.id) ? pasalRange(SOURCES.get(d.id)!.pasal, false) : NILAI_SOURCE.get(d.id)} · {learnedText(d, states)}
            </span>
            <ul className="my-1.5 space-y-0.5 text-[13px] text-slate-600 dark:text-slate-400">
              {d.cards.map((c) => (
                <li key={c.id}>{c.front}</li>
              ))}
            </ul>
            <span className="mt-auto">
              <DeckButton deck={d} states={states} small />
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Today's cards as the deck about to be opened, with what is due and how far each group has come. */
function Today({ queue, states, done, onStart }: { queue: Card[]; states: States; done: boolean; onStart: () => void }) {
  const due = queue.filter((c) => states.get(c.id)?.lastReviewedAt !== undefined).length;
  const fresh = queue.length - due;
  const first = queue[0];
  return (
    <section className="card grid items-center gap-5 p-5 md:grid-cols-[minmax(0,1fr)_17rem] md:p-6 lg:grid-cols-[14rem_minmax(0,1fr)_19rem] lg:gap-8" aria-labelledby="today-title">
      {/* The next card, as the top of a small pile. */}
      <div aria-hidden className="relative hidden h-36 lg:block">
        <div className="absolute inset-0 right-4 translate-x-3.5 translate-y-3 rotate-3 rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900" />
        <div className="absolute inset-0 right-4 translate-x-[7px] translate-y-1.5 rotate-[1.5deg] rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900" />
        <div className="absolute inset-0 right-4 flex flex-col justify-between rounded-xl border-2 border-navy bg-white p-4 shadow-[0_6px_18px_rgba(11,27,69,0.08)] dark:border-slate-100 dark:bg-slate-900 dark:shadow-none">
          {first ? (
            <>
              <span className="line-clamp-2 text-[11px] font-semibold text-slate-600 dark:text-slate-400">{first.context}</span>
              <span className="line-clamp-2 text-lg leading-tight font-extrabold">{first.front}</span>
              <span className="text-[11px] text-slate-600 dark:text-slate-400">Spasi untuk membalik</span>
            </>
          ) : (
            <span className="m-auto text-sm font-semibold text-slate-600 dark:text-slate-400">{done ? 'Selesai' : 'Kosong'}</span>
          )}
        </div>
      </div>
      <div>
        <h2 id="today-title" className="flex items-baseline gap-3">
          <span className="text-6xl leading-none font-extrabold tracking-[-0.04em] tabular-nums">{queue.length}</span>
          <span className="text-[17px] font-bold">kartu untuk hari ini</span>
        </h2>
        {queue.length ? (
          <>
            <p className="mt-2 mb-4 text-sm text-slate-600 dark:text-slate-400">
              {[due && `${due} jatuh tempo`, fresh && `${fresh} kartu baru`].filter(Boolean).join(' dan ')}, sekitar {Math.max(1, Math.ceil(queue.length / 2))} menit.
            </p>
            <button className="btn btn-primary max-md:w-full max-md:justify-center" onClick={onStart}>
              Mulai ulangan
            </button>
          </>
        ) : (
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            {done ? 'Selesai untuk hari ini. ' : ''}
            {states.size ? 'Tidak ada kartu yang jatuh tempo. Kembali besok.' : 'Pilih materi di bawah lalu tekan Pelajari untuk mulai menghafal.'}
          </p>
        )}
      </div>
      <div className="max-md:hidden">
        <h3 className="mb-2 text-xs font-bold text-slate-600 dark:text-slate-400">Sedang dipelajari</h3>
        <dl className="space-y-2 text-[13px]">
          {GROUPS.map((g) => {
            const all = cardCount(g.decks);
            const on = g.decks.reduce((n, d) => n + d.cards.filter((c) => states.has(c.id)).length, 0);
            return (
              <div key={g.id} className="grid grid-cols-[7rem_1fr_3.5rem] items-center gap-3">
                <dt className="font-semibold">{g.name}</dt>
                <dd aria-hidden className="h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                  <span className="block h-full rounded-full bg-twk" style={{ width: `${(on / all) * 100}%` }} />
                </dd>
                <dd className="text-right text-xs text-slate-600 tabular-nums dark:text-slate-400">
                  {on} / {all}
                </dd>
              </div>
            );
          })}
        </dl>
      </div>
    </section>
  );
}

/** One review session over today's queue, shown on its own: the front, the answer, the grade. Keys: Space shows, 1–4 grade. */
function Session({ queue, states, onDone }: { queue: Card[]; states: States; onDone: () => void }) {
  const [i, setI] = useState(0);
  const [shown, setShown] = useState(false);
  const card = queue[i];

  async function grade(g: Grade) {
    await gradeCard(card.id, g);
    setShown(false);
    if (i + 1 >= queue.length) onDone();
    else setI(i + 1);
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLButtonElement) return;
      if (!shown && (e.key === ' ' || e.key === 'Enter')) {
        e.preventDefault();
        setShown(true);
      } else if (shown && /^[1-4]$/.test(e.key)) void grade(GRADES[Number(e.key) - 1]);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!card) return null;
  const state = states.get(card.id);
  const pasal = card.deck.startsWith('bab-') ? /Pasal (\S+)/.exec(card.front)?.[1] : undefined;
  const bab = pasal && findPasal(uud, pasal)?.bab;
  return (
    <div className="space-y-5">
      <div>
        <div className="flex items-center gap-4">
          <h1 className="text-2xl md:text-2xl">Ulangan kartu</h1>
          <span className="text-sm text-slate-600 tabular-nums dark:text-slate-400">
            Kartu {i + 1} dari {queue.length}
          </span>
          <button className="btn btn-sm ml-auto" onClick={onDone}>
            Akhiri
          </button>
        </div>
        <div aria-hidden className={`mt-3 flex ${queue.length > 30 ? 'gap-px' : 'gap-1'}`}>
          {queue.map((c, k) => (
            <span key={c.id} className={`h-1.5 flex-1 rounded-full ${k < i ? 'bg-navy dark:bg-slate-100' : k === i ? 'bg-twk' : 'bg-slate-200 dark:bg-slate-800'}`} />
          ))}
        </div>
      </div>
      <section className="mx-auto max-w-3xl md:pt-6" aria-labelledby="card-front" aria-live="polite">
        <div className="overflow-hidden rounded-[20px] border-2 border-navy bg-white shadow-[0_10px_30px_rgba(11,27,69,0.08)] dark:border-slate-100 dark:bg-slate-900 dark:shadow-none">
          <div className="px-5 pt-5 pb-5 md:px-8 md:pt-6">
            <div className="flex justify-between gap-3 text-[13px] font-bold">
              <span className="text-twk">{card.context}</span>
              <span className="shrink-0 font-semibold text-slate-600 dark:text-slate-400">{state?.lastReviewedAt === undefined ? 'Kartu baru' : 'Jatuh tempo'}</span>
            </div>
            <h2 id="card-front" className="mt-2 text-2xl leading-tight tracking-[-0.025em] md:text-[2.125rem]">
              {card.front}
            </h2>
          </div>
          {shown ? (
            <div className="border-t-[1.5px] border-dashed border-slate-300 bg-canvas px-5 py-5 md:px-8 md:py-6 dark:border-slate-700 dark:bg-slate-950">
              <p className="text-lg leading-relaxed md:text-[19px]">{card.back}</p>
              {(card.source || card.origin) && (
                <p className="mt-3 text-[13px] text-slate-600 dark:text-slate-400">
                  {card.source && <>Sumber: {card.source}</>}
                  {card.source && card.origin && ' · '}
                  {card.origin && (card.origin.startsWith('Rumusan') ? card.origin : `Hasil ${card.origin}`)}
                  {bab && pasal && (
                    <>
                      {' · '}
                      <a className="text-brand-600 underline dark:text-brand-300" href={`#/kartu?tab=uud&pasal=${encodeURIComponent(pasal)}`}>
                        Baca seluruh {pasalLabel(bab, { id: pasal })}
                      </a>
                    </>
                  )}
                </p>
              )}
            </div>
          ) : (
            <div className="border-t-[1.5px] border-dashed border-slate-300 px-5 py-5 md:px-8 dark:border-slate-700">
              <button className="btn btn-primary" onClick={() => setShown(true)}>
                Tampilkan jawaban
              </button>
            </div>
          )}
        </div>
        {shown && (
          <>
            <p className="mt-6 mb-3 text-center text-sm font-semibold text-slate-600 dark:text-slate-400">Seberapa ingat Anda?</p>
            <div className="grid grid-cols-2 gap-2.5 md:grid-cols-4">
              {GRADES.map((g, k) => {
                const days = state ? nextInterval(state, g).interval : 1;
                return (
                  <button
                    key={g}
                    className={`flex flex-col items-start gap-0.5 rounded-xl border-[1.5px] bg-white px-3.5 py-3 text-left hover:border-slate-500 dark:bg-slate-900 ${g === 'lupa' ? 'border-red-700 dark:border-red-400' : g === 'baik' ? 'border-2 border-navy dark:border-slate-100' : 'border-slate-200 dark:border-slate-700'}`}
                    onClick={() => void grade(g)}
                  >
                    <span className={`flex items-center gap-2 font-bold ${g === 'lupa' ? 'text-red-700 dark:text-red-400' : ''}`}>
                      <kbd aria-hidden>{k + 1}</kbd>
                      {GRADE_LABEL[g]}
                    </span>
                    <span className="text-[13px] text-slate-600 dark:text-slate-400">{days <= 1 ? 'Muncul lagi besok' : `${days} hari lagi`}</span>
                  </button>
                );
              })}
            </div>
          </>
        )}
        <p className="mt-4 text-center text-xs text-slate-600 max-md:hidden dark:text-slate-400">Spasi membalik kartu, angka 1 sampai 4 menilai.</p>
      </section>
    </div>
  );
}

/** Kartu Hafalan TWK (#47): Pancasila, the 1945 Constitution and its institutions from the official text, learned with spaced repetition. */
export default function Kartu() {
  const [params, setParams] = useSearchParams();
  const pasal = params.get('pasal') ?? '';
  // Opened from Kisi-kisi SKD: show that deck, in its tab.
  const wantedDeck = params.get('dek') ?? '';
  const asked = params.get('tab');
  const tab: TabId = GROUPS.some((g) => g.id === asked) ? (asked as TabId) : pasal ? 'uud' : wantedDeck ? tabOfDeck(wantedDeck) : 'dasar';
  useEffect(() => {
    if (wantedDeck) document.getElementById(`dek-${wantedDeck}`)?.scrollIntoView({ block: 'center' });
  }, [wantedDeck]);
  const rows = useLiveQuery(() => db.cards.toArray(), []);
  const [session, setSession] = useState<Card[] | null>(null);
  const [done, setDone] = useState(false);
  const states: States = useMemo(() => new Map((rows ?? []).map((s) => [s.cardId, s])), [rows]);
  // Today's queue is decided when the page opens; a session started late at night still ends cleanly.
  const [now] = useState(() => Date.now());
  if (!rows) return null;

  const queue = cardQueue(rows, now, ORDER)
    .map((s) => CARDS.get(s.cardId))
    .filter((c): c is Card => !!c);

  if (session)
    return (
      <Session
        queue={session}
        states={states}
        onDone={() => {
          setSession(null);
          setDone(true);
          window.scrollTo(0, 0);
        }}
      />
    );

  const openPasal = (id: string) => setParams({ tab: 'uud', pasal: id });
  const tabLabel = (g: (typeof GROUPS)[number]): ReactNode => (
    <>
      {g.short}
      <span className="max-sm:sr-only">{g.name.slice(g.short.length)}</span>
      <span className="ml-1.5 text-xs font-semibold text-slate-600 max-sm:hidden dark:text-slate-400">{cardCount(g.decks)}</span>
    </>
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Kartu Hafalan TWK"
        description={
          <span className="max-md:hidden">
            Pancasila, UUD 1945, dan lembaga negara dari teks resminya. Kartu yang mudah diingat makin jarang muncul, yang terlupa muncul lagi besok.
          </span>
        }
      />

      <Today
        queue={queue}
        states={states}
        done={done}
        onStart={() => {
          setDone(false);
          setSession(queue);
          window.scrollTo(0, 0);
        }}
      />

      <div>
        <Tabs
          label="Kelompok kartu"
          tabs={GROUPS.map((g) => [g.id, tabLabel(g)] as const)}
          value={tab}
          accent={() => 'border-twk dark:border-twk'}
          onChange={(t) => setParams(t === 'dasar' ? {} : { tab: t }, { replace: true })}
        />
        <div role="tabpanel" aria-labelledby={`tab-${tab}`} className="pt-5">
          {tab === 'dasar' && <DasarNegara states={states} now={now} highlight={wantedDeck} />}
          {tab === 'uud' && <PasalUud states={states} pasal={pasal} onOpen={openPasal} highlight={wantedDeck} />}
          {tab === 'lembaga' && <LembagaNegara states={states} highlight={wantedDeck} />}
          {tab === 'materi' && <MateriTwk states={states} highlight={wantedDeck} />}
        </div>
      </div>

      <p className="muted max-w-[110ch] text-xs">
        Sumber: {uud.source.title}, {uud.source.publisher} (berkas {uud.source.fileDate}). Teks disalin apa adanya, termasuk ejaannya; setiap kartu pasal menyebut perubahan UUD
        yang merumuskannya. Rumusan Pancasila diambil dari alinea keempat Pembukaan. Bukan materi resmi BKN.
      </p>
    </div>
  );
}
