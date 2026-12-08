import { FIGURAL_EXTRA, MATERI_SKD, materiOf, SUBTEST_AIM } from '../data/materiSkd';
import { EQUAL_PAIRS, NEAREST_VALUE } from './blueprint';
import type { Subtest } from './types';

/*
 * What each SKD topic is meant to measure, for the AI writing the questions: the aim of the decree
 * sub-material the topic trains (src/data/materiSkd.ts, quoted from the newest SKD decree), then
 * the question form. Every SKD sub-test there assesses "penguasaan pengetahuan dan kemampuan
 * mengimplementasikan" its materials, so TWK questions test applying a value as well as knowing it.
 *
 * Only the aims come from the decree. The forms are the app's own wording of how those aims are
 * usually tested.
 */

const BAHASA_NEGARA =
  'kedudukan dan fungsi bahasa Indonesia sebagai bahasa negara (UUD 1945 Pasal 36) dan bahasa persatuan (Sumpah Pemuda), kewajiban memakai bahasa Indonesia dalam dokumen resmi dan pelayanan publik, serta penerapannya: kalimat efektif, kata baku, dan ejaan dalam surat atau pengumuman instansi.';

/** How each topic is asked, after its aim. */
const FORMS: Partial<Record<Subtest, Record<string, string>>> = {
  TWK: {
    Nasionalisme:
      'studi kasus sikap yang mengutamakan kepentingan nasional di atas kepentingan pribadi atau golongan, menjaga identitas nasional (budaya, bahasa, produk dalam negeri), dan makna peristiwa pergerakan nasional.',
    'Sejarah Indonesia':
      'kaitkan peristiwa sejarah dengan nilai nasionalisme dan identitas nasional, misalnya Kebangkitan Nasional, Sumpah Pemuda, Proklamasi, dan sidang BPUPK/PPKI.',
    Integritas: 'studi kasus gratifikasi, konflik kepentingan, kecurangan, dan nilai antikorupsi; konsistensi antara ucapan dan tindakan.',
    'Bela Negara': 'hak dan kewajiban bela negara dalam UUD 1945, nilai dasar bela negara, dan wujud bela negara nonmiliter sesuai profesi dalam kehidupan sehari-hari.',
    'Pilar Negara': 'pengamalan nilai keempat pilar dalam situasi nyata ("sikap yang mencerminkan ..."), serta kedudukan dan fungsi tiap pilar.',
    Pancasila: 'bagian dari pilar negara: makna dan butir pengamalan tiap sila, Pancasila sebagai dasar negara dan ideologi, serta sejarah perumusannya.',
    'UUD 1945': 'bagian dari pilar negara: isi pasal (hak dan kewajiban warga negara, lembaga negara), alinea Pembukaan, dan perubahan UUD 1945.',
    NKRI: 'bagian dari pilar negara: bentuk negara kesatuan, wilayah dan kedaulatan, otonomi daerah dalam kerangka NKRI, dan ancaman terhadap keutuhan NKRI.',
    'Bhinneka Tunggal Ika':
      'bagian dari pilar negara: sikap menghargai keberagaman suku, agama, ras, dan budaya, toleransi, serta asal semboyan dan kedudukannya pada lambang negara.',
    'Bahasa Indonesia': BAHASA_NEGARA,
    'Bahasa Negara': BAHASA_NEGARA,
  },
  TIU: {
    'Analogi Verbal':
      '"A : B = C : ..." atau "A : B = ... : ..."; hubungan misalnya alat-fungsi, bagian-keseluruhan, sebab-akibat, pelaku-hasil, atau tingkatan. Hanya satu opsi yang hubungannya sama persis.',
    Silogisme: 'dua premis (semua/sebagian/tidak ada, atau jika-maka), lalu pilih kesimpulan yang PASTI benar; sertakan opsi "tidak dapat ditarik kesimpulan" bila cocok.',
    'Penalaran Analitis':
      'beberapa syarat tentang urutan, posisi duduk, jadwal, atau pembagian tugas, lalu pertanyaan yang jawabannya PASTI. Periksa semua susunan yang memenuhi syarat agar tepat satu opsi benar.',
    Aritmetika: 'operasi bilangan bulat, pecahan, desimal, persen, pangkat, dan akar yang bisa dihitung tanpa kalkulator.',
    'Deret Angka': 'deret dengan pola tambah/kali bertingkat, deret selang-seling, atau dua deret bergabung; tanyakan suku berikutnya atau suku yang hilang.',
    'Perbandingan Kuantitatif': `WAJIB dua besaran P dan Q (dari informasi yang diberikan), lalu "Hubungan P dan Q yang tepat adalah ...". Empat opsi PERSIS berbunyi "P > Q", "P < Q", "P = Q", dan "Hubungan P dan Q tidak dapat ditentukan" (posisinya boleh diacak); opsi kelima berupa hubungan khusus yang SALAH, misalnya "P = 2Q".
Untuk soal ini "mathExpression" adalah P - Q (contoh: "0.25 * 80 - 0.8 * 25"), BUKAN nilai salah satu opsi. Bila jawabannya "tidak dapat ditentukan", kosongkan "mathExpression".`,
    'Soal Cerita': 'masalah sehari-hari (untung-rugi, umur, campuran, perbandingan senilai/berbalik nilai, himpunan) yang perlu beberapa langkah.',
    [EQUAL_PAIRS]: `soal cerita singkat, lalu pilih pasangan perkalian atau pembagian yang bernilai sama. Dikerjakan dengan banding silang atau faktor prima, tanpa menghitung hasil penuh.
Bila opsi berupa persamaan ("26 × 36 = 24 × 39" atau "84 ÷ 12 = 42 ÷ 6"), tepat satu persamaan benar dan "mathExpression" dikosongkan. Bila opsi berupa perkalian tanpa hasil, "mathExpression" adalah perkalian di soal.`,
    [NEAREST_VALUE]: `hitungan perkiraan dengan bilangan yang tidak bulat; peserta membulatkan dengan cerdik (ke kelipatan pembagi) lalu memilih opsi terdekat. Pembagian ditulis sebagai pecahan LaTeX bersusun, misalnya $\\dfrac{717 \\times 32}{38}$, bukan dengan ":" atau "÷".
Untuk soal ini "mathExpression" adalah hitungan PERSIS soal itu (contoh: "717 * 32 / 38"), BUKAN nilai opsi. Kunci adalah opsi yang paling dekat dengan hasilnya, dan opsi terdekat kedua harus jelas lebih jauh.`,
    'Selisih Kuadrat & Aljabar':
      'bilangan besar atau bentuk aljabar yang diselesaikan dengan sifat aljabar (a² − b² = (a + b)(a − b), (a + b)² = a² + 2ab + b²), bukan dihitung langsung. "mathExpression" tetap hitungan langsungnya, misalnya "65432^2 - 65431 * 65433".',
    'Pekerjaan & Kran':
      'kerja bersama, bergantian, atau tambahan pekerja, serta kran pengisi dan saluran buang. Pembahasan memakai total pekerjaan = KPK waktu lalu menjumlahkan kecepatan kerja.',
    'Jarak, Waktu, Kecepatan':
      'kecepatan rata-rata (total jarak : total waktu), berpapasan, menyusul, dan kereta melewati terowongan atau jembatan. Opsi berupa angka dengan satuan di belakangnya (km/jam, menit, jam), bukan "pukul …".',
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
