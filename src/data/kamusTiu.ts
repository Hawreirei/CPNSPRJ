import type { KamusEntry } from '../domain/kamus';

/**
 * Kamus Rumus TIU, curated by hand (#47). Every example with arithmetic carries it as a mathjs
 * expression, recomputed by src/__tests__/kamus.test.ts, so a wrong number cannot ship.
 */
export const KAMUS_TIU: KamusEntry[] = [
  /* ------------------------------------------------------------ Deret Angka */
  {
    id: 'deret-aritmetika',
    topic: 'Deret Angka',
    title: 'Deret aritmetika (beda tetap)',
    formula: 'Suku ke-n: $U_n = a + (n-1)b$. Jumlah n suku: $S_n = \\frac{n}{2}\\,(2a + (n-1)b)$, dengan $a$ suku pertama dan $b$ beda.',
    noteKind: 'ciri',
    rumus: [
      { label: 'Suku ke-n', tex: 'U_n = a + (n-1)\\,b' },
      { label: 'Jumlah n suku', tex: 'S_n = \\tfrac{n}{2}\\,\\bigl(2a + (n-1)\\,b\\bigr)' },
    ],
    keterangan: '$a$ suku pertama, $b$ beda.',
    note: 'Selisih dua suku berurutan selalu sama.',
    example: {
      question: 'Suku ke-10 dari deret 3, 7, 11, 15, … adalah …',
      solution: '$a = 3$, $b = 4$, jadi $U_{10} = 3 + 9 \\times 4 = 39$.',
      expression: '3 + (10 - 1) * 4',
      answer: 39,
    },
  },
  {
    id: 'deret-aritmetika-jumlah',
    topic: 'Deret Angka',
    title: 'Jumlah deret aritmetika',
    formula: '$S_n = \\frac{n}{2}\\,(a + U_n)$: banyak suku dikali rata-rata suku pertama dan terakhir.',
    rumus: [{ label: 'Jumlah n suku', tex: 'S_n = \\tfrac{n}{2}\\,(a + U_n)' }],
    keterangan: 'Banyak suku dikali rata-rata suku pertama dan terakhir.',
    example: {
      question: 'Jumlah 10 suku pertama deret 3, 7, 11, … adalah …',
      solution: '$U_{10} = 39$, jadi $S_{10} = \\frac{10}{2}(3 + 39) = 210$.',
      expression: '10 / 2 * (3 + 39)',
      answer: 210,
    },
  },
  {
    id: 'deret-geometri',
    topic: 'Deret Angka',
    title: 'Deret geometri (rasio tetap)',
    formula: 'Suku ke-n: $U_n = a \\cdot r^{n-1}$. Jumlah n suku: $S_n = \\frac{a(r^n - 1)}{r - 1}$ untuk $r \\ne 1$.',
    noteKind: 'ciri',
    rumus: [
      { label: 'Suku ke-n', tex: 'U_n = a \\cdot r^{\\,n-1}' },
      { label: 'Jumlah n suku', tex: 'S_n = \\dfrac{a\\,(r^n - 1)}{r - 1}' },
    ],
    keterangan: '$a$ suku pertama, $r$ rasio, untuk $r \\ne 1$.',
    note: 'Hasil bagi dua suku berurutan selalu sama.',
    example: {
      question: 'Suku ke-6 dari deret 2, 6, 18, 54, … adalah …',
      solution: '$a = 2$, $r = 3$, jadi $U_6 = 2 \\times 3^5 = 486$.',
      expression: '2 * 3^5',
      answer: 486,
    },
  },
  {
    id: 'deret-fibonacci',
    topic: 'Deret Angka',
    title: 'Deret Fibonacci',
    formula: 'Setiap suku adalah jumlah dua suku sebelumnya: $U_n = U_{n-1} + U_{n-2}$.',
    rumus: [{ label: 'Suku ke-n', tex: 'U_n = U_{n-1} + U_{n-2}' }],
    keterangan: 'Setiap suku adalah jumlah dua suku sebelumnya.',
    example: {
      question: '2, 3, 5, 8, 13, … suku berikutnya adalah …',
      solution: '$8 + 13 = 21$.',
      expression: '8 + 13',
      answer: 21,
    },
  },
  {
    id: 'deret-bertingkat',
    topic: 'Deret Angka',
    title: 'Deret bertingkat',
    formula: 'Bila selisihnya tidak tetap, hitung selisih dari selisih. Pola sering muncul di tingkat kedua.',
    deret: {
      suku: [1, 3, 7, 13, 21, 31],
      selisih: [
        ['+2', '+4', '+6', '+8', '+10'],
        ['+2', '+2', '+2', '+2'],
      ],
    },
    example: {
      question: '2, 5, 10, 17, 26, … suku berikutnya adalah …',
      solution: 'Selisihnya 3, 5, 7, 9, jadi selisih berikutnya 11, dan $26 + 11 = 37$.',
      expression: '26 + 11',
      answer: 37,
    },
  },
  {
    id: 'deret-loncat',
    topic: 'Deret Angka',
    title: 'Deret loncat (dua deret berselang-seling)',
    formula: 'Pisahkan suku ganjil dan suku genap. Masing-masing biasanya deret sederhana.',
    deret: { suku: [2, 5, 4, 10, 6, 15, 8], loncat: true },
    example: {
      question: '1, 10, 3, 20, 5, 30, … suku berikutnya adalah …',
      solution: 'Suku ganjil 1, 3, 5 (beda 2), suku genap 10, 20, 30. Suku ke-7 adalah suku ganjil: $5 + 2 = 7$.',
      expression: '5 + 2',
      answer: 7,
    },
  },

  /* ------------------------------------------------------------ Aritmetika */
  {
    id: 'persen',
    topic: 'Aritmetika',
    title: 'Persen dari suatu bilangan',
    formula: '$a\\%$ dari $b$ $= \\frac{a}{100} \\times b$.',
    noteKind: 'trik',
    rumus: [{ tex: 'a\\%\\ \\text{dari}\\ b = \\tfrac{a}{100} \\times b' }],
    note: '$a\\%$ dari $b$ sama dengan $b\\%$ dari $a$.',
    example: {
      question: '15% dari 240 adalah …',
      solution: '$\\frac{15}{100} \\times 240 = 36$.',
      expression: '15 / 100 * 240',
      answer: 36,
    },
  },
  {
    id: 'perubahan-persen',
    topic: 'Aritmetika',
    title: 'Kenaikan atau penurunan dalam persen',
    formula: 'Perubahan $= \\frac{\\text{baru} - \\text{lama}}{\\text{lama}} \\times 100\\%$.',
    noteKind: 'jebakan',
    rumus: [{ label: 'Perubahan', tex: '\\dfrac{\\text{baru} - \\text{lama}}{\\text{lama}} \\times 100\\%' }],
    note: 'Pembaginya selalu nilai lama, bukan nilai baru.',
    example: {
      question: 'Harga naik dari Rp80.000 menjadi Rp92.000. Kenaikannya … persen.',
      solution: '$\\frac{92.000 - 80.000}{80.000} \\times 100\\% = 15\\%$.',
      expression: '(92000 - 80000) / 80000 * 100',
      answer: 15,
    },
  },
  {
    id: 'diskon-bertingkat',
    topic: 'Aritmetika',
    title: 'Diskon bertingkat',
    formula: 'Harga akhir $= \\text{harga} \\times (1 - d_1)(1 - d_2)$.',
    noteKind: 'jebakan',
    rumus: [{ label: 'Harga akhir', tex: '\\text{harga} \\times (1 - d_1)(1 - d_2)' }],
    note: 'Diskon 50% lalu 50% bukan gratis, melainkan diskon 75%.',
    example: {
      question: 'Barang Rp200.000 didiskon 20%, lalu didiskon lagi 10%. Harga akhirnya …',
      solution: '$200.000 \\times 0{,}8 \\times 0{,}9 = 144.000$.',
      expression: '200000 * (1 - 0.2) * (1 - 0.1)',
      answer: 144000,
    },
  },
  {
    id: 'rata-rata-gabungan',
    topic: 'Aritmetika',
    title: 'Rata-rata gabungan',
    formula: '$\\bar{x}_{gab} = \\frac{n_1 \\bar{x}_1 + n_2 \\bar{x}_2}{n_1 + n_2}$.',
    noteKind: 'jebakan',
    rumus: [{ tex: '\\bar{x}_{gab} = \\dfrac{n_1 \\bar{x}_1 + n_2 \\bar{x}_2}{n_1 + n_2}' }],
    note: 'Bukan rata-rata dari kedua rata-rata, kecuali banyak datanya sama.',
    example: {
      question: 'Kelas A (30 siswa) rata-ratanya 70, kelas B (20 siswa) rata-ratanya 80. Rata-rata gabungannya …',
      solution: '$\\frac{30 \\times 70 + 20 \\times 80}{50} = \\frac{3.700}{50} = 74$.',
      expression: '(30 * 70 + 20 * 80) / (30 + 20)',
      answer: 74,
    },
  },

  /* ------------------------------------------------------------ Pasangan Bernilai Sama */
  {
    id: 'pasangan-faktor-prima',
    topic: 'Pasangan Bernilai Sama',
    title: 'Faktor prima kedua ruas',
    formula: 'Uraikan setiap bilangan menjadi faktor prima. $a \\times b = c \\times d$ benar bila faktor prima kedua ruas sama persis.',
    noteKind: 'trik',
    note: 'Faktor prima yang hanya ada di satu ruas langsung menggugurkan pilihan itu, tanpa menghitung hasil kalinya.',
    example: {
      question: 'Manakah yang sama dengan $26 \\times 36$: $24 \\times 39$ atau $18 \\times 54$?',
      solution:
        '$26 \\times 36 = 2^3 \\cdot 3^2 \\cdot 13$ dan $24 \\times 39 = 2^3 \\cdot 3^2 \\cdot 13$, sama. $18 \\times 54$ tidak punya faktor 13. Jadi $24 \\times 39 = 936$.',
      expression: '24 * 39',
      answer: 936,
    },
  },
  {
    id: 'pasangan-banding-silang',
    topic: 'Pasangan Bernilai Sama',
    title: 'Banding silang perkalian',
    formula: '$a \\times b = c \\times d$ berarti $\\frac{a}{c} = \\frac{d}{b}$: bila satu faktor dibagi suatu bilangan, faktor lainnya dikali bilangan yang sama.',
    rumus: [{ tex: 'a \\times b = c \\times d \\iff \\dfrac{a}{c} = \\dfrac{d}{b}' }],
    keterangan: 'Bila satu faktor dibagi suatu bilangan, faktor lainnya dikali bilangan yang sama.',
    example: {
      question: '$28 \\times 15 = 14 \\times \\ldots$',
      solution: '28 dibagi 2 menjadi 14, jadi 15 dikali 2: $14 \\times 30 = 420$.',
      expression: '28 * 15 / 14',
      answer: 30,
    },
  },
  {
    id: 'pasangan-pembagian',
    topic: 'Pasangan Bernilai Sama',
    title: 'Pembagian bernilai sama',
    formula: '$a \\div b = c \\div d$ benar bila $a \\times d = b \\times c$ (kali silang).',
    rumus: [{ tex: 'a \\div b = c \\div d \\iff a \\times d = b \\times c' }],
    keterangan: 'Kali silang.',
    example: {
      question: 'Apakah $84 \\div 12 = 42 \\div 6$?',
      solution: '$84 \\times 6 = 504$ dan $12 \\times 42 = 504$, sama. Keduanya bernilai 7.',
      expression: '84 / 12',
      answer: 7,
    },
  },

  /* ------------------------------------------------------------ Nilai Paling Mendekati */
  {
    id: 'mendekati-kelipatan-pembagi',
    topic: 'Nilai Paling Mendekati',
    title: 'Bulatkan ke kelipatan pembagi',
    formula: 'Untuk $\\dfrac{a \\times b}{c}$, geser salah satu bilangan ke kelipatan $c$ yang terdekat, bukan sekadar ke puluhan, supaya pembagiannya habis.',
    noteKind: 'trik',
    note: 'Bandingkan dengan pilihan: bila jaraknya lebar, pembulatan kasar sudah cukup.',
    example: {
      question: 'Nilai yang paling mendekati $\\dfrac{717 \\times 32}{38}$ adalah …',
      solution: '$717 \\approx 722 = 38 \\times 19$, jadi hasilnya $\\approx 19 \\times 32 = 608$. Pilih opsi terdekat, misalnya 600 (hasil persisnya 603,8).',
      expression: '19 * 32',
      answer: 608,
    },
  },
  {
    id: 'mendekati-desimal-persen',
    topic: 'Nilai Paling Mendekati',
    title: 'Desimal dan persen jadi pecahan sederhana',
    formula: 'Ganti dengan pecahan terdekat: $0{,}499 \\approx \\frac{1}{2}$, $19{,}9\\% \\approx \\frac{1}{5}$, $0{,}33 \\approx \\frac{1}{3}$, $1.998 \\approx 2.000$.',
    rumus: [{ tex: '0{,}249 \\approx \\tfrac{1}{4} \\qquad 12{,}4\\% \\approx \\tfrac{1}{8}' }, { tex: '0{,}33 \\approx \\tfrac{1}{3} \\qquad 4.995 \\approx 5.000' }],
    keterangan: 'Ganti dengan pecahan atau bilangan bulat terdekat.',
    example: {
      question: 'Nilai yang paling mendekati $0{,}499 \\times 1.998 + 19{,}9\\% \\times 503$ adalah …',
      solution: '$\\approx \\frac{1}{2} \\times 2.000 + \\frac{1}{5} \\times 500 = 1.000 + 100 = 1.100$ (persisnya 1.097,1).',
      expression: '2000 / 2 + 500 / 5',
      answer: 1100,
    },
  },
  {
    id: 'mendekati-akar',
    topic: 'Nilai Paling Mendekati',
    title: 'Akar yang tidak bulat',
    formula: 'Cari dua kuadrat sempurna yang mengapit: $35^2 = 1.225$ dan $36^2 = 1.296$, jadi $\\sqrt{1.230}$ sedikit di atas 35.',
    rumus: [{ tex: 'n^2 \\le x < (n + 1)^2 \\implies \\sqrt{x} \\approx n' }],
    keterangan: 'Cari dua kuadrat sempurna yang mengapit bilangan di bawah akar; hafalkan kuadrat 11 sampai 40.',
    example: {
      question: 'Nilai yang paling mendekati $\\sqrt{1.230} \\times 9{,}8$ adalah …',
      solution: '$\\approx 35 \\times 10 = 350$ (persisnya sekitar 343,7).',
      expression: '35 * 10',
      answer: 350,
    },
  },

  /* ------------------------------------------------------------ Selisih Kuadrat & Aljabar */
  {
    id: 'selisih-kuadrat',
    topic: 'Selisih Kuadrat & Aljabar',
    title: 'Selisih dua kuadrat',
    formula: '$a^2 - b^2 = (a + b)(a - b)$.',
    noteKind: 'trik',
    rumus: [{ tex: 'a^2 - b^2 = (a + b)(a - b)' }],
    note: 'Hitung isi kurung dulu, lalu cari pasangan yang selisihnya kecil.',
    example: {
      question: '$(234 - 13)^2 - (161 + 59)^2 = \\ldots$',
      solution: '$221^2 - 220^2 = (221 + 220)(221 - 220) = 441$.',
      expression: '(234 - 13)^2 - (161 + 59)^2',
      answer: 441,
    },
  },
  {
    id: 'kuadrat-dan-tetangganya',
    topic: 'Selisih Kuadrat & Aljabar',
    title: 'Kuadrat dikurangi hasil kali tetangganya',
    formula: '$a^2 - (a - 1)(a + 1) = 1$, karena $(a - 1)(a + 1) = a^2 - 1$.',
    rumus: [{ tex: 'a^2 - (a - 1)(a + 1) = 1' }],
    keterangan: 'Karena $(a - 1)(a + 1) = a^2 - 1$.',
    example: {
      question: '$65432^2 - 65431 \\times 65433 = \\ldots$',
      solution: '$65431 \\times 65433 = 65432^2 - 1$, jadi hasilnya $1$.',
      expression: '65432^2 - 65431 * 65433',
      answer: 1,
    },
  },
  {
    id: 'kuadrat-jumlah',
    topic: 'Selisih Kuadrat & Aljabar',
    title: 'Kuadrat jumlah',
    formula: '$(a + b)^2 = a^2 + 2ab + b^2$, jadi $a^2 + b^2 = (a + b)^2 - 2ab$.',
    rumus: [{ tex: '(a + b)^2 = a^2 + 2ab + b^2' }, { tex: 'a^2 + b^2 = (a + b)^2 - 2ab' }],
    example: {
      question: 'Jika $x + y = 12$ dan $xy = 20$, maka $x^2 + y^2 = \\ldots$',
      solution: '$12^2 - 2 \\times 20 = 104$.',
      expression: '12^2 - 2 * 20',
      answer: 104,
    },
  },

  /* ------------------------------------------------------------ Soal Cerita */
  {
    id: 'untung-rugi',
    topic: 'Soal Cerita',
    title: 'Untung dan rugi',
    formula: 'Untung $= \\text{jual} - \\text{beli}$. Persentase untung $= \\frac{\\text{untung}}{\\text{beli}} \\times 100\\%$.',
    noteKind: 'jebakan',
    rumus: [
      { label: 'Untung', tex: '\\text{jual} - \\text{beli}' },
      { label: 'Persen untung', tex: '\\dfrac{\\text{untung}}{\\text{beli}} \\times 100\\%' },
    ],
    note: 'Persentase untung atau rugi dihitung dari harga beli.',
    example: {
      question: 'Barang dibeli Rp50.000 dan dijual Rp60.000. Persentase untungnya …',
      solution: '$\\frac{10.000}{50.000} \\times 100\\% = 20\\%$.',
      expression: '(60000 - 50000) / 50000 * 100',
      answer: 20,
    },
  },
  {
    id: 'bunga-tunggal',
    topic: 'Soal Cerita',
    title: 'Bunga tunggal',
    formula: 'Bunga $= M \\times p \\times t$, dengan $M$ modal, $p$ suku bunga per tahun, dan $t$ lama dalam tahun.',
    rumus: [{ label: 'Bunga', tex: 'M \\times p \\times t' }],
    keterangan: '$M$ modal, $p$ suku bunga per tahun, $t$ lama dalam tahun.',
    example: {
      question: 'Tabungan Rp5.000.000 dengan bunga tunggal 6% per tahun. Bunga setelah 2 tahun …',
      solution: '$5.000.000 \\times 0{,}06 \\times 2 = 600.000$.',
      expression: '5000000 * 0.06 * 2',
      answer: 600000,
    },
  },
  {
    id: 'umur',
    topic: 'Soal Cerita',
    title: 'Umur',
    formula: 'Selisih umur dua orang selalu tetap, berapa tahun pun berlalu.',
    example: {
      question: 'Umur ayah 3 kali umur anaknya, dan selisih umur mereka 26 tahun. Umur anak … tahun.',
      solution: '$3x - x = 26$, jadi $x = 13$.',
      expression: '26 / 2',
      answer: 13,
    },
  },

  /* ------------------------------------------------------------ Pekerjaan & Kran */
  {
    id: 'kerja-bersama',
    topic: 'Pekerjaan & Kran',
    title: 'Kerja bersama',
    formula: '$\\frac{1}{T} = \\frac{1}{A} + \\frac{1}{B}$, jadi untuk dua orang $T = \\frac{A \\times B}{A + B}$.',
    rumus: [{ tex: '\\dfrac{1}{T} = \\dfrac{1}{A} + \\dfrac{1}{B}' }, { label: 'Dua orang', tex: 'T = \\dfrac{A \\times B}{A + B}' }],
    example: {
      question: 'A menyelesaikan pekerjaan dalam 6 hari, B dalam 3 hari. Bila bekerja bersama, selesai dalam … hari.',
      solution: '$\\frac{6 \\times 3}{6 + 3} = 2$ hari.',
      expression: '6 * 3 / (6 + 3)',
      answer: 2,
    },
  },
  {
    id: 'kran-saluran-buang',
    topic: 'Pekerjaan & Kran',
    title: 'Kran pengisi dan saluran buang',
    formula: 'Total pekerjaan = KPK waktu. Kecepatan kran pengisi dijumlahkan, saluran buang dikurangkan.',
    example: {
      question: 'Kran A mengisi bak sampai penuh dalam 6 jam, saluran buang mengosongkannya dalam 12 jam. Bila keduanya dibuka bersamaan, bak kosong penuh dalam … jam.',
      solution: 'KPK 6 dan 12 adalah 12 bagian. Kran 2 bagian per jam, saluran 1 bagian per jam, bersih 1 bagian per jam: $12 : 1 = 12$ jam.',
      expression: '12 / (12 / 6 - 12 / 12)',
      answer: 12,
    },
  },
  {
    id: 'tambahan-pekerja',
    topic: 'Pekerjaan & Kran',
    title: 'Tambahan pekerja',
    formula: 'Pekerja × hari tetap (berbalik nilai). Sisa pekerjaan dalam orang-hari dibagi sisa waktu.',
    example: {
      question: 'Proyek dikerjakan 20 orang dalam 30 hari. Setelah 10 hari, pekerjaan terhenti 4 hari. Agar selesai tepat waktu, perlu tambahan … orang.',
      solution: 'Sisa pekerjaan $20 \\times 20 = 400$ orang-hari, sisa waktu 16 hari: $400 : 16 = 25$ orang, jadi tambahan 5 orang.',
      expression: '20 * 20 / 16 - 20',
      answer: 5,
    },
  },

  /* ------------------------------------------------------------ Jarak, Waktu, Kecepatan */
  {
    id: 'jarak-waktu-kecepatan',
    topic: 'Jarak, Waktu, Kecepatan',
    title: 'Jarak, waktu, dan kecepatan',
    formula: '$s = v \\times t$, jadi $v = \\frac{s}{t}$ dan $t = \\frac{s}{v}$.',
    rumus: [{ tex: 's = v \\times t' }, { tex: 'v = \\dfrac{s}{t} \\qquad t = \\dfrac{s}{v}' }],
    keterangan: '$s$ jarak, $v$ kecepatan, $t$ waktu.',
    note: 'Samakan satuan dulu: menit ke jam dibagi 60.',
    example: {
      question: 'Mobil melaju 60 km/jam selama 2 jam 30 menit. Jarak yang ditempuh … km.',
      solution: '$2$ jam $30$ menit $= 2{,}5$ jam, jadi $60 \\times 2{,}5 = 150$ km.',
      expression: '60 * 2.5',
      answer: 150,
    },
  },
  {
    id: 'berpapasan',
    topic: 'Jarak, Waktu, Kecepatan',
    title: 'Berpapasan (saling mendekat)',
    formula: '$t = \\frac{\\text{jarak}}{v_1 + v_2}$ bila keduanya berangkat bersamaan.',
    rumus: [{ tex: 't = \\dfrac{\\text{jarak}}{v_1 + v_2}' }],
    keterangan: 'Bila keduanya berangkat bersamaan.',
    example: {
      question: 'Kota A dan B berjarak 300 km. Dari A melaju 70 km/jam, dari B 50 km/jam, berangkat bersamaan. Mereka berpapasan setelah … jam.',
      solution: '$\\frac{300}{70 + 50} = 2{,}5$ jam.',
      expression: '300 / (70 + 50)',
      answer: 2.5,
    },
  },
  {
    id: 'menyusul',
    topic: 'Jarak, Waktu, Kecepatan',
    title: 'Menyusul',
    formula: '$t = \\frac{\\text{jarak yang sudah ditempuh yang di depan}}{v_2 - v_1}$, dihitung sejak yang menyusul berangkat.',
    rumus: [{ tex: 't = \\dfrac{\\text{jarak di depan}}{v_2 - v_1}' }],
    keterangan: 'Jarak di depan: jarak yang sudah ditempuh yang di depan saat yang menyusul berangkat.',
    example: {
      question: 'A berangkat pukul 07.00 dengan 40 km/jam. B menyusul pukul 08.00 dengan 60 km/jam. B menyusul A setelah berkendara … jam.',
      solution: 'Saat B berangkat, A sudah menempuh $40$ km. Jadi $\\frac{40}{60 - 40} = 2$ jam (pukul 10.00).',
      expression: '40 * 1 / (60 - 40)',
      answer: 2,
    },
  },
  {
    id: 'kecepatan-rata-rata',
    topic: 'Jarak, Waktu, Kecepatan',
    title: 'Kecepatan rata-rata',
    formula: 'Rata-rata = total jarak : total waktu. Pergi-pulang pada jarak sama: $\\bar{v} = \\frac{2 v_1 v_2}{v_1 + v_2}$.',
    noteKind: 'jebakan',
    rumus: [
      { label: 'Rata-rata', tex: '\\dfrac{\\text{total jarak}}{\\text{total waktu}}' },
      { label: 'Pergi-pulang', tex: '\\bar{v} = \\dfrac{2 v_1 v_2}{v_1 + v_2}' },
    ],
    note: 'Bukan rata-rata biasa: 30 dan 60 km/jam menghasilkan 40, bukan 45.',
    example: {
      question: 'Pergi dengan kecepatan 60 km/jam dan pulang 40 km/jam lewat jalan yang sama. Kecepatan rata-ratanya … km/jam.',
      solution: '$\\frac{2 \\times 60 \\times 40}{60 + 40} = 48$ km/jam.',
      expression: '2 * 60 * 40 / (60 + 40)',
      answer: 48,
    },
  },
  {
    id: 'kereta-terowongan',
    topic: 'Jarak, Waktu, Kecepatan',
    title: 'Kereta melewati terowongan',
    formula: 'Jarak = panjang kereta + panjang terowongan (atau jembatan).',
    rumus: [{ label: 'Jarak', tex: '\\text{panjang kereta} + \\text{panjang terowongan}' }],
    keterangan: 'Sama untuk jembatan.',
    example: {
      question: 'Kereta sepanjang 200 m melaju 72 km/jam melewati terowongan 600 m. Dari ujung depan masuk sampai ujung belakang keluar perlu … detik.',
      solution: '72 km/jam = 20 m/detik, jadi $(200 + 600) : 20 = 40$ detik.',
      expression: '(200 + 600) / (72 * 1000 / 3600)',
      answer: 40,
    },
  },

  /* ------------------------------------------------------------ Perbandingan Kuantitatif */
  {
    id: 'perbandingan-senilai',
    topic: 'Perbandingan Kuantitatif',
    title: 'Perbandingan senilai',
    formula: '$\\frac{a_1}{b_1} = \\frac{a_2}{b_2}$: bila yang satu naik, yang lain naik sebanding.',
    rumus: [{ tex: '\\dfrac{a_1}{b_1} = \\dfrac{a_2}{b_2}' }],
    keterangan: 'Bila yang satu naik, yang lain naik sebanding.',
    example: {
      question: '4 kg beras seharga Rp30.000. Harga 10 kg …',
      solution: '$\\frac{30.000}{4} \\times 10 = 75.000$.',
      expression: '30000 / 4 * 10',
      answer: 75000,
    },
  },
  {
    id: 'perbandingan-berbalik-nilai',
    topic: 'Perbandingan Kuantitatif',
    title: 'Perbandingan berbalik nilai',
    formula: '$a_1 \\times b_1 = a_2 \\times b_2$: bila yang satu naik, yang lain turun.',
    rumus: [{ tex: 'a_1 \\times b_1 = a_2 \\times b_2' }],
    keterangan: 'Bila yang satu naik, yang lain turun.',
    note: 'Contoh khas: banyak pekerja dan lama pekerjaan.',
    example: {
      question: '12 pekerja menyelesaikan bangunan dalam 15 hari. Dengan 18 pekerja, selesai dalam … hari.',
      solution: '$\\frac{12 \\times 15}{18} = 10$ hari.',
      expression: '12 * 15 / 18',
      answer: 10,
    },
  },
  {
    id: 'membagi-perbandingan',
    topic: 'Perbandingan Kuantitatif',
    title: 'Membagi menurut perbandingan',
    formula: 'Bagian $= \\frac{\\text{angka perbandingannya}}{\\text{jumlah angka perbandingan}} \\times \\text{total}$.',
    rumus: [{ label: 'Bagian', tex: '\\dfrac{\\text{angka perbandingannya}}{\\text{jumlah angka perbandingan}} \\times \\text{total}' }],
    example: {
      question: 'Uang Rp1.200.000 dibagi kepada tiga orang dengan perbandingan 2 : 3 : 5. Bagian terbesar …',
      solution: '$\\frac{5}{2 + 3 + 5} \\times 1.200.000 = 600.000$.',
      expression: '5 / (2 + 3 + 5) * 1200000',
      answer: 600000,
    },
  },
  {
    id: 'membandingkan-p-q',
    topic: 'Perbandingan Kuantitatif',
    title: 'Membandingkan dua besaran (P dan Q)',
    formula: 'Hitung atau sederhanakan P dan Q sampai bentuknya sama, lalu bandingkan: P > Q, P < Q, P = Q, atau tidak dapat ditentukan.',
    noteKind: 'jebakan',
    note: 'Pilih "tidak dapat ditentukan" hanya bila hubungannya bergantung pada nilai yang tidak diketahui.',
    example: {
      question: 'P = 25% dari 80, Q = 80% dari 25. Hubungan P dan Q …',
      solution: '$P = 0{,}25 \\times 80 = 20$ dan $Q = 0{,}8 \\times 25 = 20$, jadi $P = Q$.',
      expression: '0.25 * 80 - 0.8 * 25',
      answer: 0,
    },
  },

  /* ------------------------------------------------------------ Silogisme */
  {
    id: 'modus-ponens',
    topic: 'Silogisme',
    title: 'Modus ponens',
    formula: 'Jika $p$ maka $q$. $p$ terjadi. Kesimpulan: $q$.',
    pola: [{ premis: ['Jika $p$ maka $q$', '$p$'], jadi: '$q$' }],
    example: {
      question: 'Jika hujan, jalan basah. Hari ini hujan. Kesimpulannya …',
      solution: 'Jalan basah.',
    },
  },
  {
    id: 'modus-tollens',
    topic: 'Silogisme',
    title: 'Modus tollens',
    formula: 'Jika $p$ maka $q$. $q$ tidak terjadi. Kesimpulan: $p$ tidak terjadi.',
    pola: [{ premis: ['Jika $p$ maka $q$', 'bukan $q$'], jadi: 'bukan $p$' }],
    example: {
      question: 'Jika hujan, jalan basah. Jalan tidak basah. Kesimpulannya …',
      solution: 'Tidak hujan.',
    },
  },
  {
    id: 'silogisme-hipotetis',
    topic: 'Silogisme',
    title: 'Silogisme (rantai jika–maka)',
    formula: 'Jika $p$ maka $q$. Jika $q$ maka $r$. Kesimpulan: jika $p$ maka $r$.',
    pola: [{ premis: ['Jika $p$ maka $q$', 'Jika $q$ maka $r$'], jadi: 'Jika $p$ maka $r$' }],
    example: {
      question: 'Jika rajin belajar, nilai bagus. Jika nilai bagus, lulus seleksi. Kesimpulannya …',
      solution: 'Jika rajin belajar, lulus seleksi.',
    },
  },
  {
    id: 'silogisme-kategoris',
    topic: 'Silogisme',
    title: 'Silogisme kategoris (semua dan sebagian)',
    formula: 'Semua A adalah B, dan semua B adalah C, jadi semua A adalah C. Semua A adalah B, dan sebagian C adalah A, jadi sebagian C adalah B.',
    noteKind: 'jebakan',
    pola: [
      { premis: ['Semua A adalah B', 'Semua B adalah C'], jadi: 'Semua A adalah C' },
      { premis: ['Semua A adalah B', 'Sebagian C adalah A'], jadi: 'Sebagian C adalah B' },
    ],
    note: 'Bila kedua premis memakai "sebagian", tidak ada kesimpulan yang pasti.',
    example: {
      question: 'Semua pegawai negeri wajib mengikuti apel. Sebagian warga desa adalah pegawai negeri. Kesimpulannya …',
      solution: 'Sebagian warga desa wajib mengikuti apel.',
    },
  },
  {
    id: 'kekeliruan-penalaran',
    topic: 'Silogisme',
    title: 'Dua kekeliruan yang sering menjebak',
    formula:
      'Dari "jika $p$ maka $q$" dan "$q$ terjadi" **tidak** bisa disimpulkan $p$ (menegaskan konsekuen). Dari "jika $p$ maka $q$" dan "$p$ tidak terjadi" **tidak** bisa disimpulkan $q$ tidak terjadi (mengingkari anteseden).',
    pola: [
      { premis: ['Jika $p$ maka $q$', '$q$'], jadi: '$p$', keliru: 'Menegaskan konsekuen' },
      { premis: ['Jika $p$ maka $q$', 'bukan $p$'], jadi: 'bukan $q$', keliru: 'Mengingkari anteseden' },
    ],
    example: {
      question: 'Jika hujan, jalan basah. Jalan basah. Apakah pasti hujan?',
      solution: 'Tidak pasti: jalan bisa basah karena hal lain, misalnya disiram. Jawaban yang benar biasanya "tidak dapat disimpulkan".',
    },
  },
  {
    id: 'silogisme-individu',
    topic: 'Silogisme',
    title: 'Individu dan negasi',
    formula: 'Semua A adalah B. X bukan B, jadi X bukan A. Arah panah A → B tidak bisa dibalik.',
    noteKind: 'jebakan',
    pola: [{ premis: ['Semua A adalah B', 'X bukan B'], jadi: 'X bukan A' }],
    note: '"Sebagian" tidak pernah naik menjadi "semua".',
    example: {
      question: 'Semua guru berstamina baik. Budi tidak berstamina baik. Kesimpulannya …',
      solution: 'Budi bukan guru.',
    },
  },

  /* ------------------------------------------------------------ Analogi Verbal */
  {
    id: 'analogi-kalimat-penghubung',
    topic: 'Analogi Verbal',
    title: 'Kalimat penghubung',
    formula: 'Ubah pasangan pertama menjadi satu kalimat yang paling khas, misalnya "A dipakai untuk B". Lalu uji kalimat yang sama pada setiap pilihan.',
    noteKind: 'trik',
    note: 'Bila lebih dari satu pilihan cocok, buat kalimatnya lebih spesifik.',
    example: {
      question: 'PENA : MENULIS = GUNTING : …',
      solution: 'Pena dipakai untuk menulis, jadi gunting dipakai untuk memotong. Jawaban: memotong.',
    },
  },
  {
    id: 'analogi-jenis-hubungan',
    topic: 'Analogi Verbal',
    title: 'Jenis hubungan yang sering dipakai',
    formula:
      'Alat dan fungsinya, bagian dan keseluruhan, sebab dan akibat, pelaku dan pekerjaannya, bahan dan hasil olahannya, tempat dan kegiatannya, serta tingkatan (kecil ke besar, lemah ke kuat).',
    example: {
      question: 'PADI : BERAS = KAPAS : …',
      solution: 'Beras adalah hasil olahan padi (bahan dan hasil olahan), jadi hasil olahan kapas adalah benang.',
    },
  },
  {
    id: 'analogi-arah-hubungan',
    topic: 'Analogi Verbal',
    title: 'Arah hubungan harus sama',
    formula: 'Urutan kata ikut menentukan. "A : B" dan "B : A" adalah hubungan yang berbeda, jadi pilih pasangan dengan urutan yang sama.',
    noteKind: 'jebakan',
    note: 'Pengecoh sering memakai kata yang masih berkaitan, tetapi hubungannya berbeda.',
    example: {
      question: 'DOKTER : PASIEN = GURU : …  (pilihan: sekolah, murid, kapur, kelas)',
      solution: 'Dokter melayani pasien, jadi guru melayani murid. "Sekolah" dan "kelas" adalah tempatnya, bukan yang dilayani.',
    },
  },
  {
    id: 'analogi-dua-pasang',
    topic: 'Analogi Verbal',
    title: 'Soal dua pasang ("A : B = … : …")',
    formula: 'Tentukan hubungan pasangan yang diketahui, lalu uji setiap pasangan pilihan dengan kalimat penghubung yang sama, termasuk arahnya.',
    example: {
      question: 'AIR : HAUS = … : …  (pilihan: makanan : lapar, piring : nasi, tidur : malam, lapar : makanan)',
      solution: 'Air menghilangkan haus, jadi pasangan yang cocok adalah makanan : lapar. "Lapar : makanan" berarah terbalik.',
    },
  },

  /* ------------------------------------------------------------ Penalaran Analitis */
  {
    id: 'analitis-syarat-pasti',
    topic: 'Penalaran Analitis',
    title: 'Mulai dari syarat yang pasti',
    formula:
      'Gambar kotak atau tabel posisi. Isi dulu syarat yang menetapkan satu tempat ("di ujung kanan", "hari Rabu"), lalu syarat relatif ("tepat di sebelah kiri"), terakhir syarat larangan ("tidak di ujung").',
    example: {
      question:
        'Ani, Budi, Citra, dan Dedi duduk berjajar dari kiri ke kanan. Budi di ujung kanan. Ani tepat di sebelah kiri Budi. Citra tidak di ujung kiri. Siapa yang duduk di ujung kiri?',
      solution: 'Budi di kursi 4 dan Ani di kursi 3. Tersisa Citra dan Dedi untuk kursi 1 dan 2. Citra tidak di kursi 1, jadi Dedi di ujung kiri.',
    },
  },
  {
    id: 'analitis-pasti-mungkin',
    topic: 'Penalaran Analitis',
    title: '"Pasti benar" dan "mungkin benar"',
    formula: 'Tulis semua susunan yang memenuhi syarat. Pernyataan yang pasti benar berlaku di semua susunan; yang mungkin benar hanya berlaku di sebagian.',
    example: {
      question: 'P, Q, R, dan S piket Senin sampai Kamis, satu orang sehari. P piket sebelum Q, dan R piket hari Rabu. Pernyataan yang pasti benar adalah …',
      solution:
        'Susunan yang mungkin: P Senin, Q Selasa, S Kamis; P Senin, S Selasa, Q Kamis; S Senin, P Selasa, Q Kamis. Di ketiganya Q tidak piket Senin, jadi itu pasti benar. "S piket Kamis" hanya mungkin benar.',
    },
  },
  {
    id: 'analitis-kontraposisi',
    topic: 'Penalaran Analitis',
    title: 'Syarat jika–maka dan kontraposisinya',
    formula: '"Jika $X$ maka $Y$" sama artinya dengan "jika bukan $Y$ maka bukan $X$". Pakai bentuk kedua saat yang diketahui adalah $Y$ tidak terjadi.',
    pola: [{ premis: ['Jika $X$ maka $Y$', 'bukan $Y$'], jadi: 'bukan $X$' }],
    example: {
      question: 'Jika X dipilih, Y juga dipilih. Y dan Z tidak boleh dipilih bersama. Ternyata Z dipilih. Kesimpulannya …',
      solution: 'Z dipilih, jadi Y tidak dipilih. Dari kontraposisi syarat pertama, karena Y tidak dipilih, X juga tidak dipilih.',
    },
  },
];
