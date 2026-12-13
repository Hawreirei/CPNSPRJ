import { EQUAL_PAIRS, NEAREST_VALUE } from './blueprint';
import type { BatchItem, Subtest } from './types';

/*
 * Question models: the forms a topic is asked in on recent SKD papers. Left to itself the AI
 * writes the form it knows best (a topic's "Soal Cerita" is nearly always speed or shared work), so
 * each question of a topic is given the next model in turn and its description goes into the
 * prompt. The models of equal pairs, nearest value, difference of squares, syllogism, and work and
 * taps follow the product owner's table of recent TIU models ("Rekap soal TIU model baru"), with
 * its examples and main tricks; the rest follow the question forms of the newest SKD grid
 * (src/data/materiSkd.ts) in the app's own words. None of this is official BKN material.
 */

export interface QuestionModel {
  /** Short, as the learner would name it. */
  name: string;
  /** How the question is built, for the AI. */
  form: string;
}

export const QUESTION_MODELS: Partial<Record<Subtest, Record<string, QuestionModel[]>>> = {
  TWK: {
    Nasionalisme: [
      {
        name: 'hoaks dan isu SARA',
        form: 'studi kasus pesan berantai, unggahan, atau video yang memuat hoaks atau isu SARA di media sosial; tanya sikap yang paling mencerminkan nasionalisme.',
      },
      {
        name: 'UMKM digital dan produk dalam negeri',
        form: 'studi kasus pilihan berbelanja atau berjualan daring, produk lokal melawan produk impor, atau UMKM yang masuk lokapasar; tanya sikap yang paling mencerminkan nasionalisme.',
      },
      {
        name: 'budaya di ruang siber',
        form: 'studi kasus budaya daerah diklaim pihak lain, konten budaya yang viral, atau tren asing yang menggeser budaya lokal di media sosial; tanya sikap yang tepat.',
      },
      {
        name: 'kedaulatan data',
        form: 'studi kasus data pribadi atau data instansi yang diminta, dibocorkan, atau disimpan di layanan asing; tanya sikap yang menjaga kedaulatan data.',
      },
    ],
    Integritas: [
      {
        name: 'nilai antikorupsi dalam kasus',
        form: 'studi kasus gratifikasi, konflik kepentingan, atau kecurangan; tanya sikap yang tepat atau nilai antikorupsi KPK yang paling tercermin.',
      },
      {
        name: 'teladan pahlawan',
        form: 'kisah singkat sikap seorang pahlawan nasional (misalnya Mohammad Hatta yang hidup sederhana); tanya nilai integritas yang diteladani dan penerapannya sekarang.',
      },
    ],
    'Bela Negara': [
      { name: 'nilai dasar bela negara', form: 'situasi nyata, lalu tanya nilai dasar bela negara (UU 23/2019) yang paling tercermin dari sikap tokohnya.' },
      { name: 'wujud bela negara sesuai profesi', form: 'situasi kerja atau kehidupan sehari-hari; tanya wujud bela negara nonmiliter yang paling tepat sesuai profesi tokohnya.' },
    ],
    'UUD 1945': [
      {
        name: 'wewenang lembaga negara',
        form: 'kasus singkat (sengketa hasil pemilu, uji undang-undang, pemeriksaan keuangan negara, usul pemberhentian presiden); tanya lembaga negara yang berwenang menurut UUD 1945.',
      },
      { name: 'hak dan kewajiban warga negara', form: 'situasi nyata; tanya hak atau kewajiban warga negara yang tercermin, sesuai pasal UUD 1945.' },
    ],
    'Bahasa Indonesia': [
      { name: 'ide pokok paragraf', form: 'satu paragraf 4 sampai 6 kalimat; tanya ide pokoknya. Pengecoh: kalimat penjelas.' },
      { name: 'kesimpulan bacaan', form: 'satu paragraf atau pengumuman; tanya kesimpulan yang tepat. Pengecoh: simpulan yang melampaui isi teks.' },
      { name: 'kalimat efektif', form: 'lima kalimat bertema sama; tanya kalimat yang paling efektif. Pengecoh: kata mubazir, rancu, atau subjek ganda.' },
    ],
  },
  TIU: {
    'Penalaran Induktif': [
      { name: 'generalisasi', form: 'tiga atau empat fakta khusus yang sejenis (hasil pengamatan atau data); tanya kesimpulan umum yang paling mungkin.' },
      { name: 'sebab akibat', form: 'beberapa kejadian dengan akibat yang sama; tanya dugaan sebab yang paling mungkin.' },
    ],
    'Penalaran Analitis': [
      { name: 'urutan', form: 'lima orang atau benda dengan syarat urutan (tinggi, kedatangan, peringkat); tanya yang PASTI benar.' },
      { name: 'analisis tabel', form: 'syarat jadwal atau pembagian tugas yang disusun dalam tabel; tanya yang PASTI benar.' },
      { name: 'tempat duduk', form: 'enam orang duduk di meja bundar atau dua baris dengan syarat bersebelahan atau berhadapan; tanya yang PASTI benar.' },
    ],
    'Perbandingan Kuantitatif': [
      {
        name: 'hubungan X dan Y',
        form: 'dua besaran dari informasi yang diberikan, dinamai P dan Q, lalu "Hubungan P dan Q yang tepat adalah …" dengan opsi baku P > Q, P < Q, P = Q, dan "Hubungan P dan Q tidak dapat ditentukan".',
      },
      {
        name: 'kecukupan data',
        form: 'sebuah pertanyaan dengan dua pernyataan (1) dan (2); opsi: "Pernyataan (1) saja cukup, (2) saja tidak cukup", "Pernyataan (2) saja cukup, (1) saja tidak cukup", "Pernyataan (1) dan (2) bersama-sama cukup, tetapi satu pernyataan saja tidak cukup", "Pernyataan (1) saja cukup dan (2) saja juga cukup", "Pernyataan (1) dan (2) tidak cukup". Kosongkan "mathExpression".',
      },
    ],
    [EQUAL_PAIRS]: [
      {
        name: 'operasi setara pecahan, desimal, dan persen',
        form: 'TANPA cerita: "Pasangan yang menghasilkan nilai yang sama adalah …". Kelima opsi berupa dua bentuk yang dihubungkan "dan", masing-masing operasi campuran pecahan, desimal, dan persen (contoh kunci: "0,475 + 1/8 dan 85% − 1/4", keduanya 0,6; pengecoh: "30% + 7/25 dan 0,75 − 0,15"). Tepat satu pasangan bernilai sama. Kosongkan "mathExpression". Trik di pembahasan: ubah semua ke desimal atau pecahan berpenyebut sama.',
      },
      {
        name: 'perkalian bersilang a × b = c × d',
        form: 'soal cerita singkat (susunan kursi, kardus, paket, atau petak) lalu "Pasangan yang bernilai sama adalah …". Kelima opsi berupa persamaan "a × b = c × d" dengan bilangan dua digit (contoh kunci: "26 × 36 = 24 × 39", keduanya 936), tepat satu yang benar; pengecoh hampir benar (beda satu faktor prima). Kosongkan "mathExpression". Trik di pembahasan: banding silang dan faktor prima yang hanya ada di satu sisi, bukan menghitung hasil kali penuh.',
      },
      {
        name: 'pembagian bersilang a ÷ b = c ÷ d',
        form: 'soal cerita singkat tentang pembagian rata (bahan dibagi ke beberapa wadah atau orang) lalu "Pasangan yang bernilai sama adalah …". Kelima opsi berupa persamaan "a ÷ b = c ÷ d", tepat satu yang benar. Kosongkan "mathExpression". Trik di pembahasan: banding silang (a × d = b × c) dan faktor prima yang hanya ada di satu sisi.',
      },
      {
        name: 'susunan lain dengan jumlah sama',
        form: 'soal cerita menyebut satu jumlah sebagai perkalian (misalnya 26 baris berisi 36 kursi), lalu "Susunan berikut yang jumlahnya sama adalah …". Kelima opsi berupa perkalian "a × b" tanpa hasil, tepat satu yang hasilnya sama. Isi "mathExpression" dengan perkalian di soal (misalnya "26 * 36"). Trik di pembahasan: faktor prima.',
      },
    ],
    [NEAREST_VALUE]: [
      {
        name: 'pecahan a × b per c, penyebut dua digit',
        form: 'TANPA cerita: "Nilai yang paling mendekati $\\dfrac{717 \\times 32}{38}$ adalah …" atau $\\dfrac{191 \\times 51}{19}$; bilangan tiga digit dikali dua digit lalu dibagi dua digit, tidak habis dibagi. Opsi bilangan bulat kelipatan 100 (contoh: $\\dfrac{717 \\times 32}{38}$ kuncinya 600; $\\dfrac{191 \\times 51}{19}$ kuncinya 500). Trik di pembahasan: bulatkan secara fleksibel ke kelipatan penyebut (717 ≈ 722 = 38 × 19, sehingga $\\dfrac{722 \\times 32}{38} = 19 \\times 32$; 191 ≈ 190 = 19 × 10).',
      },
      {
        name: 'pecahan a × b per c, penyebut satu digit',
        form: 'TANPA cerita: "Nilai yang paling mendekati $\\dfrac{309 \\times 24}{9}$ adalah …" atau $\\dfrac{249 \\times 26}{29}$; opsi kelipatan 100 (contoh: $\\dfrac{309 \\times 24}{9}$ kuncinya 800; $\\dfrac{249 \\times 26}{29}$ kuncinya 200). Trik di pembahasan: bulatkan ke kelipatan penyebut (309 ≈ 306 = 9 × 34, atau sederhanakan $\\dfrac{24}{9} = \\dfrac{8}{3}$) sebelum mengalikan.',
      },
    ],
    'Selisih Kuadrat & Aljabar': [
      {
        name: 'a² − (a − 1)(a + 1)',
        form: 'TANPA cerita: angka besar yang tidak mungkin dihitung langsung, misalnya "65432² − 65431 × 65433 = …" (jawaban 1), atau variasinya seperti a² − (a − 2)(a + 2) = 4. Trik di pembahasan: a² − b² = (a + b)(a − b).',
      },
      {
        name: 'selisih dua kuadrat dalam kurung',
        form: 'TANPA cerita: "(234 − 13)² − (161 + 59)² = …" (221² − 220² = 441); isi kurung dihitung dulu, lalu selisih kuadratnya diselesaikan dengan a² − b² = (a + b)(a − b), bukan dikuadratkan langsung.',
      },
    ],
    'Pekerjaan & Kran': [
      {
        name: 'kerja bersama',
        form: 'A menyelesaikan pekerjaan dalam p hari dan B dalam q hari; berapa lama bila bersama (contoh: A 6 hari dan B 3 hari, bersama selesai 2 hari), atau berapa lama salah satunya bila waktu bersama diketahui. Trik di pembahasan: total pekerjaan = KPK waktu, lalu jumlahkan kecepatan kerja.',
      },
      {
        name: 'kerja bergantian',
        form: 'dua pekerja bekerja bergantian per hari (A hari pertama, B hari kedua, dan seterusnya), atau satu pekerja bergabung atau berhenti di tengah pekerjaan. Trik di pembahasan: total pekerjaan = KPK waktu, hitung hasil kerja per putaran.',
      },
      {
        name: 'kran pengisi dan saluran buang',
        form: 'kran pengisi dan saluran pembuang dibuka bersamaan; berapa jam bak penuh (contoh: kran A mengisi penuh 6 jam dan saluran buang mengosongkan 12 jam, bak penuh dalam 12 jam). Trik di pembahasan: total pekerjaan = KPK waktu, lalu kecepatan pengisi dikurangi kecepatan pembuang.',
      },
    ],
    'Soal Cerita': [
      { name: 'optimasi biaya', form: 'dua atau tiga pilihan paket, tarif, atau rencana pembelian; tanya biaya termurah atau pilihan paling hemat untuk kebutuhan tertentu.' },
      { name: 'soal tabel', form: 'tabel kecil (harga, stok, atau pemakaian) di dalam soal; tanya hasil hitungan dari beberapa baris tabel.' },
      {
        name: 'perbandingan senilai dan berbalik nilai',
        form: 'resep atau bahan (senilai), atau jumlah pekerja dan waktu, termasuk tambahan pekerja agar selesai tepat waktu (berbalik nilai).',
      },
      { name: 'diskon bertingkat', form: 'harga dengan dua diskon berturut-turut (misalnya 20% + 10%), bukan dijumlahkan; tanya harga akhir atau potongan total.' },
      { name: 'untung dan rugi', form: 'harga beli, harga jual, dan persentase untung atau rugi.' },
    ],
    Silogisme: [
      {
        name: 'semua dan sebagian',
        form: 'premis "Semua A adalah B." dan "Sebagian C adalah A.", lalu tanya simpulan (contoh simpulan: "Sebagian atlet berstamina baik."). Kunci: "Sebagian C adalah B." Pengecoh menaikkan "sebagian" menjadi "semua" atau membalik arah panah.',
      },
      {
        name: 'individu dan negasi',
        form: 'premis "Semua guru berstamina baik." dan "Budi tidak berstamina baik.", lalu tanya simpulan. Kunci: "Budi bukan guru." Pengecoh membalik arah panah ("Budi bukan atlet", "Budi guru yang tidak berstamina") atau menegaskan akibat.',
      },
      {
        name: 'semua dan sebagian tidak',
        form: 'premis "Semua A adalah B." dan "Sebagian C tidak B.", lalu tanya simpulan. Kunci: "Sebagian C bukan A." Pengecoh menaikkan "sebagian" menjadi "semua" atau menukar A dan B.',
      },
      {
        name: 'tiga premis berantai',
        form: 'tiga premis, misalnya "Jika A maka B.", "Jika B maka C.", dan "Tidak C.", lalu tanya simpulan. Kunci: "Tidak A." Pengecoh membalik arah panah atau menegaskan akibat.',
      },
    ],
  },
};

/** The owner's wish: in a nearest-value question the division is written as a fraction, never with ":" or "÷". */
export const NEAREST_FRACTION =
  'Pembagian WAJIB ditulis sebagai pecahan LaTeX bersusun, pembilang di atas dan penyebut di bawah, misalnya $\\dfrac{717 \\times 32}{38}$, baik di soal maupun di pembahasan; jangan memakai ":" atau "÷".';

export const modelsOf = (subtest: Subtest, topic: string): QuestionModel[] => QUESTION_MODELS[subtest]?.[topic] ?? [];

/**
 * Gives each item of a topic with models the next model in turn, from a random start, so a set
 * with two questions of a topic gets two different forms and the next set starts elsewhere.
 * Items that already have a model keep it.
 */
export function withModels(subtest: Subtest, items: BatchItem[], random: () => number = Math.random): BatchItem[] {
  const next = new Map<string, number>();
  return items.map((it) => {
    const models = modelsOf(subtest, it.topic);
    if (!models.length || it.model) return it;
    const k = next.get(it.topic) ?? Math.floor(random() * models.length);
    next.set(it.topic, k + 1);
    return { ...it, model: models[k % models.length].name };
  });
}

/** The descriptions of the models these items ask for, one line each; empty when none. */
export function modelGuide(subtest: Subtest, items: BatchItem[]): string {
  const asked = new Set(items.flatMap((it) => (it.model ? [`${it.topic}|${it.model}`] : [])));
  const lines = [...asked].flatMap((key) => {
    const [topic, name] = key.split('|');
    const m = modelsOf(subtest, topic).find((x) => x.name === name);
    return m ? [`- ${topic}, model ${m.name}: ${m.form}${topic === NEAREST_VALUE ? ` ${NEAREST_FRACTION}` : ''}`] : [];
  });
  return lines.length
    ? `Model soal yang diminta (WAJIB diikuti persis untuk soal yang menyebut modelnya; bila bertentangan dengan aturan umum di atas, model inilah yang berlaku):\n${lines.join('\n')}`
    : '';
}
