import type { Subtest } from '../domain/types';

/*
 * The SKD grid the app follows: the sub-materials of the newest SKD kisi-kisi the product owner
 * sent (8 Desember 2026), with the number of questions and the question form of each. The aims of
 * the sub-materials the earlier decree (Diktum KEDUA) also has are quoted from it, only the first
 * letter capitalised; the aims of Penalaran induktif and Penalaran matriks are the app's wording of
 * the grid's form, and Silogisme's aim takes the grid's two or three premises. Kisi-kisi SKD shows them, and the AI gets them with every request
 * (src/domain/materi.ts). See docs/paket-ujian.md.
 *
 * The decree's number and year are not shown in the app (product owner, 10 Oktober 2026).
 *
 * `topics` are the app's topics that train a sub-material; their shares of `count` are
 * TOPIC_WEIGHTS in src/domain/blueprint.ts.
 */

export interface MateriLinks {
  /** Kartu Hafalan decks (ids). */
  kartu?: string[];
  /** Kamus Rumus TIU topics. */
  kamus?: string[];
  /** Lab Pola. */
  lab?: boolean;
  /** Pola Jawaban TWK & TKP: the topic it opens on. */
  pola?: string;
  /** Tips & Trik TIU: the topic it opens on. */
  trik?: string;
}

export interface SubMateri {
  id: string;
  subtest: Subtest;
  /** TIU's abilities: "Kemampuan verbal", "Kemampuan numerik", "Kemampuan figural". */
  group?: string;
  /** As the grid names it. */
  name: string;
  /** What it measures. */
  aim: string;
  /** Questions in a full set, as the grid gives them. */
  count: number;
  /** The grid's question form, shown on Kisi-kisi SKD. */
  form: string;
  topics: string[];
  links?: MateriLinks;
}

/** What each sub-test assesses (Diktum KEDUA huruf a, b, c), the same words for all three. */
export const SUBTEST_AIM = 'Menilai penguasaan pengetahuan dan kemampuan mengimplementasikan';

export const MATERI_SKD: SubMateri[] = [
  {
    id: 'twk-nasionalisme',
    subtest: 'TWK',
    name: 'Nasionalisme',
    aim: 'Mampu mewujudkan kepentingan nasional melalui cita-cita dan tujuan yang sama dengan tetap mempertahankan identitas nasional.',
    count: 6,
    form: 'Studi kasus tantangan era digital: hoaks dan isu SARA, UMKM digital dan produk dalam negeri, budaya di ruang siber, kedaulatan data.',
    topics: ['Nasionalisme'],
    links: { pola: 'Nasionalisme', kartu: ['materi-identitas'] },
  },
  {
    id: 'twk-bela-negara',
    subtest: 'TWK',
    name: 'Bela negara',
    aim: 'Mampu berperan aktif dalam mempertahankan eksistensi bangsa dan negara.',
    count: 5,
    form: 'Sikap dasar bela negara dan lima nilai dasar bela negara (UU 23/2019).',
    topics: ['Bela Negara'],
    links: { pola: 'Bela Negara', kartu: ['materi-bela-negara', 'materi-nilai-bela-negara'] },
  },
  {
    id: 'twk-integritas',
    subtest: 'TWK',
    name: 'Integritas',
    aim: 'Mampu menjunjung tinggi kejujuran, ketangguhan, komitmen dan konsistensi sebagai satu kesatuan sikap untuk mencapai tujuan nasional.',
    count: 6,
    form: 'Sembilan nilai antikorupsi KPK (jujur, disiplin, tanggung jawab, adil, berani, peduli, kerja keras, mandiri, sederhana) dan teladan pahlawan.',
    topics: ['Integritas'],
    links: { pola: 'Integritas', kartu: ['materi-antikorupsi'] },
  },
  {
    id: 'twk-konsensus',
    subtest: 'TWK',
    name: '4 konsensus kebangsaan',
    aim: 'Mampu membentuk karakter positif melalui pemahaman dan pengamalan nilai-nilai dalam Pancasila, Undang-Undang Dasar Negara Republik Indonesia Tahun 1945, Negara Kesatuan Republik Indonesia dan Bhinneka Tunggal Ika.',
    count: 8,
    form: 'Implementasi Pancasila per sila, UUD 1945 dan wewenang lembaga negara (MPR, DPR, DPD, Presiden, MA, MK, KY, BPK), NKRI, dan Bhinneka Tunggal Ika.',
    topics: ['Pancasila', 'UUD 1945', 'NKRI', 'Bhinneka Tunggal Ika'],
    links: { pola: 'Bhinneka Tunggal Ika', kartu: ['pancasila', 'pembukaan', 'materi-nkri'] },
  },
  {
    id: 'twk-bahasa',
    subtest: 'TWK',
    name: 'Bahasa Indonesia',
    aim: 'Mampu menggunakan bahasa Indonesia sebagai bahasa persatuan yang sangat penting kedudukannya dalam kehidupan bermasyarakat, berbangsa, dan bernegara.',
    count: 5,
    form: 'Ide pokok paragraf, kesimpulan bacaan, dan kalimat efektif.',
    topics: ['Bahasa Indonesia'],
    links: { pola: 'Bahasa Indonesia' },
  },

  {
    id: 'tiu-silogisme',
    subtest: 'TIU',
    group: 'Kemampuan verbal',
    name: 'Silogisme',
    aim: 'Mengukur kemampuan individu untuk menarik kesimpulan dari dua atau tiga pernyataan yang diberikan.',
    count: 3,
    form: 'Menarik kesimpulan dari dua atau tiga premis.',
    topics: ['Silogisme'],
    links: { trik: 'Silogisme', kamus: ['Silogisme'] },
  },
  {
    id: 'tiu-induktif',
    subtest: 'TIU',
    group: 'Kemampuan verbal',
    name: 'Penalaran induktif',
    aim: 'Mengukur kemampuan individu untuk menarik kemungkinan kesimpulan dari fakta-fakta khusus.',
    count: 3,
    form: 'Kesimpulan yang paling mungkin dari beberapa fakta khusus.',
    topics: ['Penalaran Induktif'],
    links: { trik: 'Penalaran Induktif', kamus: ['Penalaran Induktif'] },
  },
  {
    id: 'tiu-analitis',
    subtest: 'TIU',
    group: 'Kemampuan verbal',
    name: 'Penalaran analitis',
    aim: 'Mengukur kemampuan individu untuk menganalisis informasi yang diberikan dan menarik kesimpulan.',
    count: 3,
    form: 'Urutan, analisis tabel, dan tempat duduk.',
    topics: ['Penalaran Analitis'],
    links: { trik: 'Penalaran Analitis', kamus: ['Penalaran Analitis'] },
  },
  {
    id: 'tiu-berhitung',
    subtest: 'TIU',
    group: 'Kemampuan numerik',
    name: 'Berhitung',
    aim: 'Mengukur kemampuan hitung sederhana.',
    count: 4,
    form: 'Operasi setara: pecahan, desimal, dan persen; a² − b².',
    topics: ['Aritmetika', 'Pasangan Bernilai Sama', 'Nilai Paling Mendekati', 'Selisih Kuadrat & Aljabar'],
    links: { trik: 'Aritmetika', kamus: ['Aritmetika', 'Pasangan Bernilai Sama', 'Nilai Paling Mendekati', 'Selisih Kuadrat & Aljabar'] },
  },
  {
    id: 'tiu-deret-angka',
    subtest: 'TIU',
    group: 'Kemampuan numerik',
    name: 'Deret angka',
    aim: 'Mengukur kemampuan individu dalam melihat pola hubungan angka.',
    count: 4,
    form: 'Pola tabel bilangan dan suku ke-n deret.',
    topics: ['Deret Angka', 'Tabel Angka'],
    links: { trik: 'Deret Angka', kamus: ['Deret Angka'], lab: true },
  },
  {
    id: 'tiu-perbandingan-kuantitatif',
    subtest: 'TIU',
    group: 'Kemampuan numerik',
    name: 'Perbandingan kuantitatif',
    aim: 'Mengukur kemampuan individu untuk menarik kesimpulan berdasarkan dua data kuantitatif.',
    count: 4,
    form: 'Hubungan X dan Y, serta kecukupan data.',
    topics: ['Perbandingan Kuantitatif'],
    links: { trik: 'Perbandingan Kuantitatif', kamus: ['Perbandingan Kuantitatif'] },
  },
  {
    id: 'tiu-soal-cerita',
    subtest: 'TIU',
    group: 'Kemampuan numerik',
    name: 'Soal cerita',
    aim: 'Mengukur kemampuan individu untuk melakukan analisis kuantitatif dari informasi yang diberikan.',
    count: 3,
    form: 'Analisis optimasi biaya dan soal tabel; perbandingan senilai dan berbalik nilai, diskon bertingkat, untung dan rugi.',
    topics: ['Soal Cerita', 'Pekerjaan & Kran', 'Analisis Data'],
    links: { trik: 'Soal Cerita', kamus: ['Soal Cerita', 'Pekerjaan & Kran'] },
  },
  {
    id: 'tiu-analogi-figural',
    subtest: 'TIU',
    group: 'Kemampuan figural',
    name: 'Analogi gambar',
    aim: 'Mengukur kemampuan individu dalam bernalar melalui perbandingan dua gambar yang memiliki hubungan tertentu kemudian menggunakan konsep hubungan tersebut pada situasi lain.',
    count: 4,
    form: 'Hubungan antargambar.',
    topics: ['Analogi Figural'],
    links: { trik: 'Analogi Figural', lab: true },
  },
  {
    id: 'tiu-serial',
    subtest: 'TIU',
    group: 'Kemampuan figural',
    name: 'Serial gambar',
    aim: 'Mengukur kemampuan individu dalam melihat pola hubungan dalam bentuk gambar.',
    count: 4,
    form: 'Melanjutkan urutan gambar.',
    topics: ['Deret Figural'],
    links: { trik: 'Deret Figural', lab: true },
  },
  {
    id: 'tiu-matriks',
    subtest: 'TIU',
    group: 'Kemampuan figural',
    name: 'Penalaran matriks',
    aim: 'Mengukur kemampuan individu untuk menemukan pola gambar yang tersusun dalam kotak-kotak.',
    count: 3,
    form: 'Pola gambar dalam susunan 4, 6, atau 9 kotak.',
    topics: ['Matriks Figural'],
    links: { trik: 'Matriks Figural', lab: true },
  },

  {
    id: 'tkp-pelayanan-publik',
    subtest: 'TKP',
    name: 'Pelayanan publik',
    aim: 'Mampu menampilkan perilaku keramahtamahan dalam bekerja yang efektif agar bisa memenuhi kebutuhan dan kepuasan orang lain sesuai dengan tugas dan wewenang yang dimiliki.',
    count: 8,
    form: 'Empati dan solutif.',
    topics: ['Pelayanan Publik'],
    links: { pola: 'Pelayanan Publik' },
  },
  {
    id: 'tkp-profesionalisme',
    subtest: 'TKP',
    name: 'Profesionalisme',
    aim: 'Mampu melaksanakan tugas dan fungsi sesuai dengan tuntutan Jabatan.',
    count: 8,
    form: 'Tanggung jawab dan disiplin pada SOP.',
    topics: ['Profesionalisme'],
    links: { pola: 'Profesionalisme' },
  },
  {
    id: 'tkp-jejaring-kerja',
    subtest: 'TKP',
    name: 'Jejaring kerja',
    aim: 'Mampu membangun dan membina hubungan, bekerja sama, berbagi informasi dan berkolaborasi dengan orang lain secara efektif.',
    count: 8,
    form: 'Bekerja sama dan menempatkan posisi.',
    topics: ['Jejaring Kerja'],
    links: { pola: 'Jejaring Kerja' },
  },
  {
    id: 'tkp-sosial-budaya',
    subtest: 'TKP',
    name: 'Sosial budaya',
    aim: 'Mampu beradaptasi dan bekerja secara efektif dalam masyarakat majemuk, terdiri atas beragam agama, suku, budaya, dan sebagainya.',
    count: 7,
    form: 'Menghargai budaya dan beradaptasi.',
    topics: ['Sosial Budaya'],
    links: { pola: 'Sosial Budaya' },
  },
  {
    id: 'tkp-tik',
    subtest: 'TKP',
    name: 'Teknologi informasi dan komunikasi',
    aim: 'Mampu memanfaatkan teknologi informasi secara efektif untuk meningkatkan kinerja.',
    count: 8,
    form: 'Kreatif menggunakan teknologi.',
    topics: ['Teknologi Informasi & Komunikasi'],
    links: { pola: 'Teknologi Informasi & Komunikasi' },
  },
  {
    id: 'tkp-anti-radikalisme',
    subtest: 'TKP',
    name: 'Anti radikalisme',
    aim: 'Menjaring informasi dari individu tentang pengetahuan terhadap anti radikalisme, kecenderungan bersikap, dan bertindak saat menanggapi stimulus dengan beberapa alternatif situasi.',
    count: 7,
    form: 'Menolak paham radikal dan intoleransi, memverifikasi informasi, dan melapor sesuai prosedur.',
    topics: ['Anti Radikalisme'],
    links: { pola: 'Anti Radikalisme' },
  },
];

/** Figural topics of Lab Pola that no sub-material of the grid has: new sets leave them out. */
export const FIGURAL_EXTRA = ['Transformasi Figural', 'Figural Berbeda', 'Ruang dan Kubus', 'Gabungan Gambar'];

/** The sub-material an app topic trains, if any. */
export const materiOf = (subtest: Subtest, topic: string): SubMateri | undefined => MATERI_SKD.find((m) => m.subtest === subtest && m.topics.includes(topic));
