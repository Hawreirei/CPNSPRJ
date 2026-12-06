import type { Lembaga } from './lembagaNegara';

/*
 * Kartu Hafalan TWK, materi TWK: articles of the 1945 Constitution behind the TWK sub-materials of
 * the newest SKD grid (bela negara, pilar negara, bahasa negara; see src/data/materiSkd.ts). Like
 * the lembaga negara decks, only which ayat goes on which card is written here; every answer is read
 * from src/data/uud1945.json, and src/__tests__/materiSkd.test.ts checks every reference.
 *
 * Left out: 36C, which only says the matter "diatur dengan undang-undang".
 */
export const MATERI_TWK: Lembaga[] = [
  {
    id: 'bela-negara',
    name: 'Bela negara',
    pasal: ['27', '30'],
    refs: [
      { pasal: '27', ayat: 3, front: 'Hak dan kewajiban warga negara dalam upaya pembelaan negara' },
      { pasal: '30', ayat: 1, front: 'Hak dan kewajiban warga negara dalam usaha pertahanan dan keamanan negara' },
      { pasal: '30', ayat: 2, front: 'Cara usaha pertahanan dan keamanan negara dilaksanakan' },
    ],
  },
  {
    id: 'nkri',
    name: 'Negara Kesatuan Republik Indonesia',
    pasal: ['1', '18', '25A', '37'],
    refs: [
      { pasal: '1', ayat: 1, front: 'Bentuk negara dan bentuk pemerintahan Indonesia' },
      { pasal: '1', ayat: 2, front: 'Letak kedaulatan' },
      { pasal: '1', ayat: 3, front: 'Indonesia sebagai negara hukum' },
      { pasal: '18', ayat: 1, front: 'Pembagian wilayah NKRI atas daerah' },
      { pasal: '25A', front: 'NKRI sebagai negara kepulauan' },
      { pasal: '37', ayat: 5, front: 'Bagian UUD 1945 yang tidak dapat diubah' },
    ],
  },
  {
    id: 'identitas',
    name: 'Bahasa dan identitas nasional',
    pasal: ['35', '36', '36A', '36B'],
    refs: [
      { pasal: '36', front: 'Bahasa negara' },
      { pasal: '35', front: 'Bendera negara' },
      { pasal: '36A', front: 'Lambang negara dan semboyannya' },
      { pasal: '36B', front: 'Lagu kebangsaan' },
    ],
  },
];
