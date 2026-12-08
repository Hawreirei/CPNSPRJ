import { describe, expect, it } from 'vitest';
import { FIGURAL_EXTRA, MATERI_SKD, materiOf } from '../data/materiSkd';
import { MATERI_TWK } from '../data/materiTwk';
import uudJson from '../data/uud1945.json';
import { PROCEDURAL_TOPICS, TOPICS } from '../domain/blueprint';
import { buildDecks, buildLembagaDecks, type UudData } from '../domain/cards';
import { KAMUS_TOPICS } from '../domain/kamus';
import { SUBTESTS } from '../domain/types';

const uud = uudJson as UudData;

describe('Kisi-kisi SKD data (the newest grid)', () => {
  it('has the grid’s sub-materials: 5 TWK, 3 + 4 + 3 TIU, 6 TKP', () => {
    const of = (s: string, g?: string) => MATERI_SKD.filter((m) => m.subtest === s && (g === undefined || m.group === g)).length;
    expect([of('TWK'), of('TIU', 'Kemampuan verbal'), of('TIU', 'Kemampuan numerik'), of('TIU', 'Kemampuan figural'), of('TKP')]).toEqual([5, 3, 4, 3, 6]);
    expect(new Set(MATERI_SKD.map((m) => m.id)).size).toBe(MATERI_SKD.length);
    for (const m of MATERI_SKD) expect(m.aim, m.id).toMatch(/^[A-Z].+\.$/);
  });

  it('has the grid’s number of questions: 30 TWK and 35 TIU (TKP’s add up to 46 in the grid)', () => {
    const total = (s: string) => MATERI_SKD.filter((m) => m.subtest === s).reduce((n, m) => n + m.count, 0);
    expect([total('TWK'), total('TIU'), total('TKP')]).toEqual([30, 35, 46]);
    for (const m of MATERI_SKD) expect(m.form, m.id).toMatch(/^[A-Z0-9].+\.$/);
    expect(materiOf('TWK', 'Bahasa Indonesia')?.id).toBe('twk-bahasa');
  });

  it('places every built-in topic under exactly one sub-material, apart from the figural extras', () => {
    for (const s of SUBTESTS) {
      for (const t of TOPICS[s]) {
        const n = MATERI_SKD.filter((m) => m.subtest === s && m.topics.includes(t)).length;
        expect(n, `${s} ${t}`).toBe(FIGURAL_EXTRA.includes(t) ? 0 : 1);
      }
      for (const m of MATERI_SKD.filter((x) => x.subtest === s)) for (const t of m.topics) expect(TOPICS[s], `${m.id} ${t}`).toContain(t);
    }
    for (const t of FIGURAL_EXTRA) expect(PROCEDURAL_TOPICS.has(t)).toBe(true);
  });

  it('links only to decks and dictionary topics that exist', () => {
    const decks = new Set([...buildDecks(uud), ...buildLembagaDecks(uud, MATERI_TWK, { prefix: 'materi', label: 'Materi TWK' })].map((d) => d.id));
    for (const m of MATERI_SKD) {
      for (const d of m.links?.kartu ?? []) expect(decks.has(d), `${m.id} → ${d}`).toBe(true);
      for (const k of m.links?.kamus ?? []) expect(KAMUS_TOPICS as readonly string[], `${m.id} → ${k}`).toContain(k);
    }
  });
});

describe('Kartu Hafalan: materi TWK decks', () => {
  const decks = buildLembagaDecks(uud, MATERI_TWK, { prefix: 'materi', label: 'Materi TWK' });
  const quote = (pasal: string, ayat?: number) => {
    const p = uud.babs.flatMap((b) => b.pasal).find((x) => x.id === pasal);
    return ayat === undefined ? p?.text : p?.ayat.find((a) => a.no === ayat)?.text;
  };

  it('quotes every card from the official text, within the articles each deck names', () => {
    expect(decks.map((d) => [d.id, d.cards.length])).toEqual([
      ['materi-bela-negara', 3],
      ['materi-nkri', 6],
      ['materi-identitas', 4],
    ]);
    for (const l of MATERI_TWK) {
      for (const r of l.refs) {
        expect(l.pasal, `${l.id} Pasal ${r.pasal}`).toContain(r.pasal);
        const card = decks.flatMap((d) => d.cards).find((c) => c.id === `materi-${l.id}-${r.pasal}${r.ayat ? `-${r.ayat}` : ''}`)!;
        expect(card.back).toBe(quote(r.pasal, r.ayat));
        expect(card.context).toBe(`Materi TWK · ${l.name}`);
      }
    }
    expect(decks[2].cards[0].back).toBe('Bahasa Negara ialah Bahasa Indonesia.');
    expect(decks[0].cards[0].back).toBe('Setiap warga negara berhak dan wajib ikut serta dalam upaya pembelaan negara.');
  });

  it('keeps card ids apart from every other deck', () => {
    const others = new Set(buildDecks(uud).flatMap((d) => d.cards.map((c) => c.id)));
    for (const c of decks.flatMap((d) => d.cards)) expect(others.has(c.id)).toBe(false);
  });
});
