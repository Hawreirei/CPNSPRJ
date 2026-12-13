import { FIGURAL_EXTRA, MATERI_SKD, materiOf, SUBTEST_AIM } from '../data/materiSkd';
import { EQUAL_PAIRS, NEAREST_VALUE } from './blueprint';
import type { Subtest } from './types';

/*
 * What each SKD topic is meant to measure, for the AI writing the questions: the aim of the grid's
 * sub-material the topic trains (src/data/materiSkd.ts), then the question form. Every SKD
 * sub-test assesses "penguasaan pengetahuan dan kemampuan mengimplementasikan" its materials, so
 * TWK questions test applying a value as well as knowing it.
 *
 * The forms are the app's own wording of the grid's question forms. */

const BAHASA =
  'teks pendek (paragraf berita, pengumuman, atau surat instansi), lalu tanya ide pokok paragraf, kesimpulan isi bacaan, atau kalimat yang paling efektif. Pengecoh: gagasan penjelas yang dikira ide pokok, simpulan yang melampaui isi teks, kalimat yang boros kata atau rancu.';

/** How each topic is asked, after its aim. */
const FORMS: Partial<Record<Subtest, Record<string, string>>> = {
  TWK: {
    Nasionalisme:
      'studi kasus tantangan nasionalisme di era digital: hoaks dan isu SARA di media sosial, UMKM digital dan bangga memakai produk dalam negeri, pelestarian budaya di ruang siber (klaim budaya, konten budaya), dan kedaulatan data pribadi maupun negara. Opsi berupa sikap atau tindakan.',
    Integritas:
      'studi kasus yang menguji salah satu dari sembilan nilai antikorupsi KPK (jujur, disiplin, tanggung jawab, adil, berani, peduli, kerja keras, mandiri, sederhana), misalnya gratifikasi, konflik kepentingan, atau kecurangan, atau teladan integritas tokoh pahlawan nasional.',
    'Bela Negara':
      'sikap dasar bela negara dan lima nilai dasar bela negara (UU Nomor 23 Tahun 2019 Pasal 7 ayat (3): cinta tanah air, sadar berbangsa dan bernegara, setia pada Pancasila sebagai ideologi negara, rela berkorban untuk bangsa dan negara, kemampuan awal bela negara) dalam situasi nyata, termasuk wujud bela negara nonmiliter sesuai profesi.',
    Pancasila:
      'bagian dari 4 konsensus kebangsaan: implementasi nilai tiap sila dalam situasi nyata ("sikap yang mencerminkan sila ke-…"), Pancasila sebagai dasar negara dan ideologi.',
    'UUD 1945':
      'bagian dari 4 konsensus kebangsaan: isi pasal (hak dan kewajiban warga negara) dan lembaga negara beserta wewenangnya (MPR, DPR, DPD, Presiden, MA, MK, KY, BPK), misalnya lembaga yang berwenang dalam suatu kasus.',
    NKRI: 'bagian dari 4 konsensus kebangsaan: bentuk negara kesatuan, wilayah dan kedaulatan, otonomi daerah dalam kerangka NKRI, dan ancaman terhadap keutuhan NKRI.',
    'Bhinneka Tunggal Ika': 'bagian dari 4 konsensus kebangsaan: sikap menghargai keberagaman suku, agama, ras, dan budaya, serta toleransi dalam situasi nyata.',
    'Bahasa Indonesia': BAHASA,
    'Bahasa Negara': BAHASA,
  },
  TIU: {
    Silogisme:
      'dua atau tiga premis (semua/sebagian/tidak ada, atau jika-maka), lalu pilih kesimpulan yang PASTI benar; sertakan opsi "tidak dapat ditarik kesimpulan" bila cocok.',
    'Penalaran Induktif':
      'beberapa fakta khusus (hasil pengamatan, data, atau kejadian), lalu "Kesimpulan yang paling mungkin adalah …". Kunci adalah generalisasi atau dugaan sebab yang didukung SEMUA fakta; pengecoh menyimpulkan berlebihan, hanya didukung sebagian fakta, atau tidak berkaitan.',
    'Penalaran Analitis':
      'beberapa syarat tentang urutan, posisi tempat duduk, atau isi sebuah tabel (jadwal, pembagian tugas), lalu pertanyaan yang jawabannya PASTI. Periksa semua susunan yang memenuhi syarat agar tepat satu opsi benar.',
    Aritmetika: 'operasi campuran pecahan, desimal, dan persen (juga pangkat dan akar) yang bisa dihitung tanpa kalkulator.',
    'Deret Angka': 'deret dengan pola tambah/kali bertingkat, deret selang-seling, atau dua deret bergabung; tanyakan suku berikutnya, suku yang hilang, atau suku ke-n.',
    'Perbandingan Kuantitatif': `dua besaran X dan Y dari informasi yang diberikan, lalu hubungan keduanya; atau kecukupan data (apakah pernyataan (1), (2), keduanya, atau tidak satu pun cukup untuk menjawab pertanyaan).
Untuk hubungan X dan Y, empat opsi PERSIS berbunyi "P > Q", "P < Q", "P = Q", dan "Hubungan P dan Q tidak dapat ditentukan" (posisinya boleh diacak; besaran dinamai P dan Q); opsi kelima berupa hubungan khusus yang SALAH, misalnya "P = 2Q". "mathExpression" adalah P - Q (contoh: "0.25 * 80 - 0.8 * 25"), BUKAN nilai salah satu opsi. Bila jawabannya "tidak dapat ditentukan", atau soalnya kecukupan data, kosongkan "mathExpression".`,
    'Soal Cerita':
      'masalah sehari-hari yang perlu beberapa langkah: optimasi biaya (memilih paket atau rencana termurah), soal dengan tabel harga atau data, perbandingan senilai dan berbalik nilai (tambahan pekerja), diskon bertingkat, serta untung dan rugi.',
    [EQUAL_PAIRS]: `operasi setara: pilih pasangan bentuk yang bernilai sama, misalnya pasangan operasi campuran pecahan, desimal, dan persen, atau pasangan perkalian atau pembagian (banding silang atau faktor prima, tanpa menghitung hasil penuh).
Bila opsi berupa dua bentuk yang dihubungkan "dan" ("0,475 + 1/8 dan 85% − 1/4"), tepat satu pasangan bernilai sama dan "mathExpression" dikosongkan. Bila opsi berupa persamaan ("26 × 36 = 24 × 39" atau "84 ÷ 12 = 42 ÷ 6"), tepat satu persamaan benar dan "mathExpression" dikosongkan. Bila opsi berupa perkalian tanpa hasil, "mathExpression" adalah perkalian di soal.`,
    [NEAREST_VALUE]: `hitungan perkiraan dengan bilangan yang tidak bulat; peserta membulatkan dengan cerdik (ke kelipatan pembagi) lalu memilih opsi terdekat. Pembagian ditulis sebagai pecahan LaTeX bersusun, misalnya $\\dfrac{717 \\times 32}{38}$, bukan dengan ":" atau "÷".
Untuk soal ini "mathExpression" adalah hitungan PERSIS soal itu (contoh: "717 * 32 / 38"), BUKAN nilai opsi. Kunci adalah opsi yang paling dekat dengan hasilnya, dan opsi terdekat kedua harus jelas lebih jauh.`,
    'Selisih Kuadrat & Aljabar':
      'bilangan besar atau bentuk aljabar yang diselesaikan dengan sifat aljabar (a² − b² = (a + b)(a − b), (a + b)² = a² + 2ab + b²), bukan dihitung langsung. "mathExpression" tetap hitungan langsungnya, misalnya "65432^2 - 65431 * 65433".',
    'Pekerjaan & Kran':
      'kerja bersama, bergantian, atau tambahan pekerja, serta kran pengisi dan saluran buang. Pembahasan memakai total pekerjaan = KPK waktu lalu menjumlahkan kecepatan kerja.',
  },
  TKP: {
    'Anti Radikalisme': `situasi misalnya ajakan atau konten di media sosial dan grup percakapan yang menolak Pancasila atau membenarkan kekerasan, hoaks yang memecah belah, rekan atau warga yang mulai bersikap intoleran, atau kegiatan yang mengatasnamakan kelompok tertentu.
Skor tertinggi: tetap setia pada Pancasila dan NKRI, menolak kekerasan dan intoleransi, memverifikasi informasi, mengingatkan dengan cara persuasif, dan melapor ke pihak berwenang sesuai prosedur tanpa main hakim sendiri. Skor rendah: ikut menyebarkan, membiarkan, atau bertindak sendiri secara keras.
JANGAN mengaitkan radikalisme dengan agama, suku, atau kelompok nyata tertentu; pakai gambaran netral seperti "sebuah kelompok".`,
  },
};

/** One topic's aim and form for the AI, or undefined when it has neither. "Bahasa Negara" is the app's "Bahasa Indonesia". */
export function topicAim(subtest: Subtest, topic: string): string | undefined {
  const m = materiOf(subtest, topic === 'Bahasa Negara' ? 'Bahasa Indonesia' : topic);
  const form = FORMS[subtest]?.[topic];
  if (!m && !form) return undefined;
  const aim = m ? `${m.group ? `${m.group}, ` : ''}${m.name.toLowerCase()}: ${m.aim}` : '';
  return [aim, form ? `Bentuk soal: ${form}` : ''].filter(Boolean).join('\n');
}

/**
 * The sub-test's whole grid, sub-materials by name ("Kemampuan verbal: analogi, silogisme,
 * analitis; …"), so every question is written for one of them; empty for a sub-test the grid
 * does not cover.
 */
export function gridOf(subtest: Subtest): string {
  const subs = MATERI_SKD.filter((m) => m.subtest === subtest);
  if (!subs.length) return '';
  const groups = [...new Set(subs.map((m) => m.group ?? ''))];
  const list = groups
    .map((g) => {
      const names = subs.filter((m) => (m.group ?? '') === g).map((m) => m.name.toLowerCase());
      return g ? `${g.toLowerCase()} (${names.join(', ')})` : names.join(', ');
    })
    .join('; ');
  return `Kisi-kisi SKD terbaru untuk ${subtest}: ${SUBTEST_AIM.toLowerCase()} ${list}. Setiap soal WAJIB menguji salah satu sub-materi itu.`;
}

/**
 * The grid, then the aims of the given topics, one block per topic that has one. A topic the grid
 * does not have (a learner's own syllabus) is written as the nearest sub-material of the grid.
 */
export function topicAims(subtest: Subtest, topics: string[]): string {
  const grid = gridOf(subtest);
  const lines = topics.flatMap((t) => {
    const a = topicAim(subtest, t);
    return a ? [`- ${t}: ${a}`] : [];
  });
  // The app's own figural topics train the grid's figural ability without matching one sub-material by name.
  const outside = grid ? topics.filter((t) => !topicAim(subtest, t) && !FIGURAL_EXTRA.includes(t)) : [];
  return [
    grid,
    lines.length ? `Tujuan dan bentuk soal per topik (kisi-kisi SKD terbaru):\n${lines.join('\n')}` : '',
    outside.length
      ? `Topik ${outside.map((t) => `"${t}"`).join(', ')} tidak disebut di kisi-kisi SKD terbaru: tulis soalnya sebagai soal sub-materi kisi-kisi di atas yang paling dekat dengan topik itu.`
      : '',
  ]
    .filter(Boolean)
    .join('\n');
}
