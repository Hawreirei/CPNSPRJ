import type { Card, Deck } from '../domain/cards';

/*
 * Kartu Hafalan TWK, materi TWK outside the Constitution: the values the newest SKD grid names for
 * bela negara (UU 23/2019) and integritas (the nine values of KPK). Unlike the UUD decks these
 * answers are short summaries, not quotes, so every card names the law or body it comes from, and
 * src/__tests__/materiSkd.test.ts checks that each one does.
 */
export interface NilaiDeck {
  id: string;
  name: string;
  /** Where the deck's content comes from, shown under its title. */
  source: string;
  cards: { front: string; back: string; source: string }[];
}

export const MATERI_NILAI: NilaiDeck[] = [
  {
    id: 'nilai-bela-negara',
    name: 'Nilai dasar bela negara',
    source: 'UU 23/2019 dan UU 3/2002',
    cards: [
      {
        front: 'Lima nilai dasar bela negara',
        back: 'Cinta tanah air; sadar berbangsa dan bernegara; setia pada Pancasila sebagai ideologi negara; rela berkorban untuk bangsa dan negara; dan kemampuan awal bela negara.',
        source: 'UU Nomor 23 Tahun 2019 Pasal 7 ayat (3)',
      },
      {
        front: 'Nilai dasar bela negara yang berupa sikap terhadap ideologi',
        back: 'Setia pada Pancasila sebagai ideologi negara.',
        source: 'UU Nomor 23 Tahun 2019 Pasal 7 ayat (3) huruf c',
      },
      {
        front: 'Nilai dasar bela negara yang menyangkut kesiapan fisik dan mental',
        back: 'Kemampuan awal bela negara.',
        source: 'UU Nomor 23 Tahun 2019 Pasal 7 ayat (3) huruf e',
      },
      {
        front: 'Empat cara warga negara ikut serta dalam upaya bela negara',
        back: 'Pendidikan kewarganegaraan; pelatihan dasar kemiliteran secara wajib; pengabdian sebagai prajurit TNI secara sukarela atau wajib; dan pengabdian sesuai dengan profesi.',
        source: 'UU Nomor 3 Tahun 2002 Pasal 9 ayat (2)',
      },
    ],
  },
  {
    id: 'antikorupsi',
    name: 'Nilai antikorupsi',
    source: 'KPK dan UU 20/2001',
    cards: [
      { front: 'Tiga nilai inti antikorupsi', back: 'Jujur, disiplin, dan tanggung jawab.', source: 'KPK, sembilan nilai integritas' },
      { front: 'Tiga nilai etos kerja antikorupsi', back: 'Kerja keras, sederhana, dan mandiri.', source: 'KPK, sembilan nilai integritas' },
      { front: 'Tiga nilai sikap antikorupsi', back: 'Adil, berani, dan peduli.', source: 'KPK, sembilan nilai integritas' },
      {
        front: 'Kapan gratifikasi kepada pegawai negeri dianggap suap',
        back: 'Apabila berhubungan dengan jabatannya dan berlawanan dengan kewajiban atau tugasnya.',
        source: 'UU Nomor 20 Tahun 2001 Pasal 12B ayat (1)',
      },
      {
        front: 'Ke mana dan kapan gratifikasi dilaporkan',
        back: 'Kepada Komisi Pemberantasan Korupsi (KPK), paling lambat 30 hari kerja sejak gratifikasi diterima.',
        source: 'UU Nomor 20 Tahun 2001 Pasal 12C ayat (1) dan (2)',
      },
    ],
  },
];

/** The decks, with ids "materi-<deck>" and cards "materi-<deck>-<n>" (n from 1), beside the UUD ones. */
export function buildNilaiDecks(decks: readonly NilaiDeck[] = MATERI_NILAI): Deck[] {
  return decks.map((d) => {
    const deck = `materi-${d.id}`;
    const cards = d.cards.map((c, i): Card => ({ id: `${deck}-${i + 1}`, deck, front: c.front, context: `Materi TWK · ${d.name}`, back: c.back, source: c.source }));
    return { id: deck, title: d.name, cards };
  });
}
