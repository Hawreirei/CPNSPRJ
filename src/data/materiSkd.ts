import type { Subtest } from '../domain/types';

/*
 * The SKD materials of Keputusan MenPAN-RB Nomor 406 Tahun 2026, Diktum KEDUA (27 Juli 2026), the
 * newest SKD decree the product owner has; see docs/paket-ujian.md. Each aim is quoted from the
 * decree, only its first letter capitalised. Kisi-kisi SKD shows them, and the AI gets them with
 * every request (src/domain/materi.ts).
 *
 * The decree's number and year are not shown in the app (product owner, 10 Oktober 2026).
 *
 * `topics` are the app's topics that train a sub-material: the decree's own names where the app
 * has them, and the app's drawn and reading topics under the ability they test.
 */

export interface MateriLinks {
  /** Kartu Hafalan decks (ids). */
  kartu?: string[];
  /** Kamus Rumus TIU topics. */
  kamus?: string[];
  /** Lab Pola. */
  lab?: boolean;
}

export interface SubMateri {
  id: string;
  subtest: Subtest;
  /** TIU's abilities: "Kemampuan verbal", "Kemampuan numerik", "Kemampuan figural". */
  group?: string;
  /** As the decree names it. */
  name: string;
  /** "Tujuan" in the decree. */
  aim: string;
  topics: string[];
  links?: MateriLinks;
}

/** What each sub-test assesses (Diktum KEDUA huruf a, b, c), the same words for all three. */
export const SUBTEST_AIM = 'Menilai penguasaan pengetahuan dan kemampuan mengimplementasikan';

export const MATERI_SKD: SubMateri[] = [
  // Diktum KEDUA huruf a.
  {
    id: 'twk-nasionalisme',
    subtest: 'TWK',
    name: 'Nasionalisme',
    aim: 'Mampu mewujudkan kepentingan nasional melalui cita-cita dan tujuan yang sama dengan tetap mempertahankan identitas nasional.',
    topics: ['Nasionalisme', 'Sejarah Indonesia'],
    links: { kartu: ['materi-identitas'] },
  },
  {
    id: 'twk-integritas',
    subtest: 'TWK',
    name: 'Integritas',
    aim: 'Mampu menjunjung tinggi kejujuran, ketangguhan, komitmen dan konsistensi sebagai satu kesatuan sikap untuk mencapai tujuan nasional.',
    topics: ['Integritas'],
  },
  {
    id: 'twk-bela-negara',
    subtest: 'TWK',
    name: 'Bela negara',
    aim: 'Mampu berperan aktif dalam mempertahankan eksistensi bangsa dan negara.',
    topics: ['Bela Negara'],
    links: { kartu: ['materi-bela-negara'] },
  },
  {
    id: 'twk-pilar-negara',
    subtest: 'TWK',
    name: 'Pilar negara',
    aim: 'Mampu membentuk karakter positif melalui pemahaman dan pengamalan nilai-nilai dalam Pancasila, Undang-Undang Dasar Negara Republik Indonesia Tahun 1945, Negara Kesatuan Republik Indonesia dan Bhinneka Tunggal Ika.',
    topics: ['Pilar Negara', 'Pancasila', 'UUD 1945', 'NKRI', 'Bhinneka Tunggal Ika'],
    links: { kartu: ['pancasila', 'pembukaan', 'materi-nkri'] },
  },
  {
    id: 'twk-bahasa-negara',
    subtest: 'TWK',
    name: 'Bahasa negara',
    aim: 'Mampu menggunakan bahasa Indonesia sebagai bahasa persatuan yang sangat penting kedudukannya dalam kehidupan bermasyarakat, berbangsa, dan bernegara.',
    topics: ['Bahasa Indonesia'],
    links: { kartu: ['materi-identitas'] },
  },

  // Diktum KEDUA huruf b angka 1.
  {
    id: 'tiu-analogi',
    subtest: 'TIU',
    group: 'Kemampuan verbal',
    name: 'Analogi',
    aim: 'Mengukur kemampuan individu dalam bernalar melalui perbandingan dua konsep kata yang memiliki hubungan tertentu kemudian menggunakan konsep hubungan tersebut pada situasi yang lain.',
    topics: ['Analogi Verbal'],
    links: { kamus: ['Analogi Verbal'] },
  },
  {
    id: 'tiu-silogisme',
    subtest: 'TIU',
    group: 'Kemampuan verbal',
    name: 'Silogisme',
    aim: 'Mengukur kemampuan individu untuk menarik kesimpulan dari dua pernyataan yang diberikan.',
    topics: ['Silogisme'],
    links: { kamus: ['Silogisme'] },
  },
  {
    id: 'tiu-analitis',
    subtest: 'TIU',
    group: 'Kemampuan verbal',
    name: 'Analitis',
    aim: 'Mengukur kemampuan individu untuk menganalisis informasi yang diberikan dan menarik kesimpulan.',
    topics: ['Penalaran Analitis', 'Pemahaman Bacaan'],
    links: { kamus: ['Penalaran Analitis'] },
  },
  // Angka 2.
  {
    id: 'tiu-berhitung',
    subtest: 'TIU',
    group: 'Kemampuan numerik',
    name: 'Berhitung',
    aim: 'Mengukur kemampuan hitung sederhana.',
    topics: ['Aritmetika', 'Pasangan Bernilai Sama', 'Nilai Paling Mendekati', 'Selisih Kuadrat & Aljabar', 'Tabel Angka'],
    links: { kamus: ['Aritmetika', 'Pasangan Bernilai Sama', 'Nilai Paling Mendekati', 'Selisih Kuadrat & Aljabar'], lab: true },
  },
  {
    id: 'tiu-deret-angka',
    subtest: 'TIU',
    group: 'Kemampuan numerik',
    name: 'Deret angka',
    aim: 'Mengukur kemampuan individu dalam melihat pola hubungan angka.',
    topics: ['Deret Angka'],
    links: { kamus: ['Deret Angka'] },
  },
  {
    id: 'tiu-perbandingan-kuantitatif',
    subtest: 'TIU',
    group: 'Kemampuan numerik',
    name: 'Perbandingan kuantitatif',
    aim: 'Mengukur kemampuan individu untuk menarik kesimpulan berdasarkan dua data kuantitatif.',
    topics: ['Perbandingan Kuantitatif'],
    links: { kamus: ['Perbandingan Kuantitatif'] },
  },
  {
    id: 'tiu-soal-cerita',
    subtest: 'TIU',
    group: 'Kemampuan numerik',
    name: 'Soal cerita',
    aim: 'Mengukur kemampuan individu untuk melakukan analisis kuantitatif dari informasi yang diberikan.',
    topics: ['Soal Cerita', 'Pekerjaan & Kran', 'Jarak, Waktu, Kecepatan', 'Analisis Data'],
    links: { kamus: ['Soal Cerita', 'Pekerjaan & Kran', 'Jarak, Waktu, Kecepatan'] },
  },
  // Angka 3.
  {
    id: 'tiu-analogi-figural',
    subtest: 'TIU',
    group: 'Kemampuan figural',
    name: 'Analogi',
    aim: 'Mengukur kemampuan individu dalam bernalar melalui perbandingan dua gambar yang memiliki hubungan tertentu kemudian menggunakan konsep hubungan tersebut pada situasi lain.',
    topics: ['Analogi Figural', 'Transformasi Figural'],
    links: { lab: true },
  },
  {
    id: 'tiu-ketidaksamaan',
    subtest: 'TIU',
    group: 'Kemampuan figural',
    name: 'Ketidaksamaan',
    aim: 'Mengukur kemampuan individu untuk melihat perbedaan beberapa gambar.',
    topics: ['Figural Berbeda'],
    links: { lab: true },
  },
  {
    id: 'tiu-serial',
    subtest: 'TIU',
    group: 'Kemampuan figural',
    name: 'Serial',
    aim: 'Mengukur kemampuan individu dalam melihat pola hubungan dalam bentuk gambar.',
    topics: ['Deret Figural', 'Matriks Figural'],
    links: { lab: true },
  },

  // Diktum KEDUA huruf c.
  {
    id: 'tkp-pelayanan-publik',
    subtest: 'TKP',
    name: 'Pelayanan publik',
    aim: 'Mampu menampilkan perilaku keramahtamahan dalam bekerja yang efektif agar bisa memenuhi kebutuhan dan kepuasan orang lain sesuai dengan tugas dan wewenang yang dimiliki.',
    topics: ['Pelayanan Publik'],
  },
  {
    id: 'tkp-jejaring-kerja',
    subtest: 'TKP',
    name: 'Jejaring kerja',
    aim: 'Mampu membangun dan membina hubungan, bekerja sama, berbagi informasi dan berkolaborasi dengan orang lain secara efektif.',
    topics: ['Jejaring Kerja'],
  },
  {
    id: 'tkp-sosial-budaya',
    subtest: 'TKP',
    name: 'Sosial budaya',
    aim: 'Mampu beradaptasi dan bekerja secara efektif dalam masyarakat majemuk, terdiri atas beragam agama, suku, budaya, dan sebagainya.',
    topics: ['Sosial Budaya'],
  },
  {
    id: 'tkp-tik',
    subtest: 'TKP',
    name: 'Teknologi informasi dan komunikasi',
    aim: 'Mampu memanfaatkan teknologi informasi secara efektif untuk meningkatkan kinerja.',
    topics: ['Teknologi Informasi & Komunikasi'],
  },
  {
    id: 'tkp-profesionalisme',
    subtest: 'TKP',
    name: 'Profesionalisme',
    aim: 'Mampu melaksanakan tugas dan fungsi sesuai dengan tuntutan Jabatan.',
    topics: ['Profesionalisme'],
  },
  {
    id: 'tkp-anti-radikalisme',
    subtest: 'TKP',
    name: 'Anti radikalisme',
    aim: 'Menjaring informasi dari individu tentang pengetahuan terhadap anti radikalisme, kecenderungan bersikap, dan bertindak saat menanggapi stimulus dengan beberapa alternatif situasi.',
    topics: ['Anti Radikalisme'],
  },
];

/** TIU topics of the app that train figural ability without matching one sub-material by name. */
export const FIGURAL_EXTRA = ['Ruang dan Kubus', 'Gabungan Gambar'];

/** The sub-material an app topic trains, if any. */
export const materiOf = (subtest: Subtest, topic: string): SubMateri | undefined => MATERI_SKD.find((m) => m.subtest === subtest && m.topics.includes(topic));
