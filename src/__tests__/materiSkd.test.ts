import { describe, expect, it } from 'vitest';
import { FIGURAL_EXTRA, MATERI_SKD, materiOf } from '../data/materiSkd';
import { MATERI_NILAI, buildNilaiDecks } from '../data/materiNilai';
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

  it('quotes the abilities the decree names for each TWK sub-material', () => {
    const aim = (id: string) => MATERI_SKD.find((m) => m.id === id)!.aim;
    expect(aim('twk-nasionalisme')).toContain('memahami, menghayati, dan mengaktualisasikan nilai-nilai nasionalisme');
    expect(aim('twk-integritas')).toContain('memahami dan menerapkan nilai-nilai integritas');
    expect(aim('twk-bela-negara')).toContain('memahami dan mengaktualisasikan nilai-nilai dasar bela negara');
    expect(aim('twk-konsensus')).toContain('memahami, menganalisis, dan menerapkan nilai-nilai yang terkandung dalam empat konsensus kebangsaan');
    expect(aim('twk-bahasa')).toContain('memahami, menggunakan, mengevaluasi, dan merefleksi informasi');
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
    const decks = new Set([...buildDecks(uud), ...buildLembagaDecks(uud, MATERI_TWK, { prefix: 'materi', label: 'Materi TWK' }), ...buildNilaiDecks()].map((d) => d.id));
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

describe('Kartu Hafalan: nilai bela negara and antikorupsi decks', () => {
  const decks = buildNilaiDecks();
  const all = [...buildDecks(uud), ...buildLembagaDecks(uud, MATERI_TWK, { prefix: 'materi', label: 'Materi TWK' })].flatMap((d) => d.cards.map((c) => c.id));

  it('names a source for every card and keeps ids apart from the UUD decks', () => {
    expect(decks.map((d) => [d.id, d.cards.length])).toEqual([
      ['materi-nilai-bela-negara', 4],
      ['materi-antikorupsi', 5],
    ]);
    const ids = decks.flatMap((d) => d.cards.map((c) => c.id));
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(all).not.toContain(id);
    for (const d of MATERI_NILAI) expect(d.source).toBeTruthy();
    for (const c of decks.flatMap((d) => d.cards)) {
      expect(c.source, c.id).toMatch(/^(UU Nomor \d+ Tahun \d{4} Pasal|KPK)/);
      expect(c.front.length).toBeLessThan(110);
      expect(c.back.toLowerCase().includes(c.front.toLowerCase())).toBe(false);
    }
  });

  it('lists the five basic values of bela negara and the nine values of KPK', () => {
    expect(decks[0].cards[0].back).toBe(
      'Cinta tanah air; sadar berbangsa dan bernegara; setia pada Pancasila sebagai ideologi negara; rela berkorban untuk bangsa dan negara; dan kemampuan awal bela negara.',
    );
    const nine = decks[1].cards.slice(0, 3).flatMap((c) => c.back.replace(/\.$/, '').split(/, (?:dan )?| dan /));
    expect(nine.sort()).toEqual(['Adil', 'Jujur', 'Kerja keras', 'berani', 'disiplin', 'mandiri', 'peduli', 'sederhana', 'tanggung jawab'].sort());
  });
});
