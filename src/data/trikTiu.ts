import type { TrikTopik } from '../domain/trik';

/*
 * Tips & Trik TIU, written by hand for this app (never by AI); not official BKN material. Every
 * number a trick or a try-it question states is recomputed by src/__tests__/trikTiu.test.ts: a
 * trick's `check` with mathjs, and each try-it question with the same validators AI questions go
 * through (its key, the distractor checks), so a wrong number or an easy-to-guess key cannot ship.
 * Times in seconds are rough guides for a learner who knows the material.
 */
export const TRIK_TIU: TrikTopik[] = [
  /* ================================================================ Verbal */
  {
    topic: 'Silogisme',
    materi: 'Silogisme',
    kenali: {
      teks: 'Dua atau tiga pernyataan berbentuk "semua", "sebagian", atau "tidak ada", lalu ditanya kesimpulan yang tepat. Kebenaran isi pernyataan di dunia nyata tidak penting; yang dinilai hanya hubungannya.',
      frasa: ['Semua A adalah B', 'Sebagian A …', 'Tidak ada A yang …', 'Budi bukan …'],
    },
    urutan: ['Tulis tiap premis sebagai huruf', 'Cari suku yang sama di kedua premis', 'Pakai aturan "sebagian" dan "negatif"', 'Coret opsi yang lebih luas dari premis'],
    trik: [
      {
        id: 'silo-huruf',
        title: 'Ubah ke huruf dan lingkaran',
        inti: '"Semua A adalah B" berarti lingkaran A ada di dalam lingkaran B. Arahnya tidak bisa dibalik: semua kucing hewan tidak berarti semua hewan kucing.',
        biasa: { langkah: 'Membaca ulang kalimat panjang berkali-kali dan menimbang mana yang "terasa" benar.', detik: 60 },
        cepat: { langkah: '**Semua P adalah S, semua S adalah D** → P ⊂ S ⊂ D, jadi **semua P adalah D**. Tidak perlu membaca isi kalimat lagi.', detik: 20 },
      },
      {
        id: 'silo-sebagian',
        title: 'Ada "sebagian" di premis, kesimpulannya "sebagian"',
        inti: 'Bila salah satu premis memakai "sebagian", kesimpulan yang sah juga memakai "sebagian". Opsi yang memakai "semua" langsung dicoret.',
        cepat: {
          langkah: '**Semua yang lulus mendapat sertifikat. Sebagian pegawai baru lulus.** → sebagian pegawai baru mendapat sertifikat. Opsi "semua pegawai baru …" gugur.',
          detik: 15,
        },
      },
      {
        id: 'silo-negatif',
        title: 'Premis negatif, kesimpulan negatif',
        inti: 'Bila ada premis "tidak" atau "bukan", kesimpulannya juga negatif. Dari "semua A adalah B" dan "Budi bukan B" boleh disimpulkan "Budi bukan A". Dari "Budi bukan A" tidak bisa disimpulkan apa-apa tentang B.',
        cepat: { langkah: '**Semua peserta seleksi memiliki NIK. Dina tidak memiliki NIK.** → Dina bukan peserta seleksi.', detik: 15 },
      },
      {
        id: 'silo-tidak-dapat',
        title: 'Jangan takut opsi "tidak dapat disimpulkan"',
        inti: 'Dua premis "sebagian", atau suku tengah yang tidak menghubungkan kedua premis, tidak menghasilkan kesimpulan pasti. Di soal seperti itu, opsi "tidak dapat disimpulkan" adalah kuncinya.',
        cepat: { langkah: '**Sebagian guru suka membaca. Sebagian yang suka membaca adalah penulis.** → tidak ada kesimpulan pasti tentang guru dan penulis.', detik: 15 },
      },
    ],
    jebakan: [
      'Membalik arah: dari "semua A adalah B" menyimpulkan "semua B adalah A".',
      'Menyangkal yang depan: "semua A adalah B" dan "Budi bukan A" tidak berarti Budi bukan B.',
      'Memilih opsi yang benar di dunia nyata tetapi tidak mengikuti premis.',
    ],
    coba: {
      difficulty: 'sedang',
      stem: 'Semua pegawai yang lulus pelatihan mendapat sertifikat. Sebagian pegawai baru lulus pelatihan.\n\nKesimpulan yang tepat adalah …',
      options: [
        'Semua pegawai baru mendapat sertifikat.',
        'Sebagian pegawai yang mendapat sertifikat bukan pegawai baru.',
        'Semua yang mendapat sertifikat lulus pelatihan.',
        'Sebagian pegawai baru mendapat sertifikat.',
        'Sebagian pegawai baru tidak mendapat sertifikat.',
      ],
      answer: 'D',
      explanation:
        'Jawaban: D. Ada "sebagian" di premis, jadi kesimpulannya "sebagian" (Trik 2): pegawai baru yang lulus pelatihan pasti mendapat sertifikat. A terlalu luas. C membalik arah premis pertama (Trik 1). B dan E mungkin benar, tetapi tidak pasti dari kedua premis.',
    },
  },
  {
    topic: 'Penalaran Induktif',
    materi: 'Penalaran induktif',
    kenali: {
      teks: 'Beberapa fakta khusus yang sejenis (hasil pengamatan, data, atau kejadian), lalu ditanya kesimpulan atau dugaan sebab yang paling mungkin.',
      frasa: ['kesimpulan yang paling mungkin', 'dugaan penyebab', 'berdasarkan fakta di atas'],
    },
    urutan: ['Garis bawahi yang sama di semua fakta', 'Garis bawahi yang berbeda', 'Pilih opsi yang hanya memakai keduanya', 'Coret opsi yang melampaui fakta'],
    trik: [
      {
        id: 'ind-sama',
        title: 'Cari unsur yang sama di semua fakta',
        inti: 'Kesimpulan induktif lahir dari kesamaan. Tandai unsur yang muncul di setiap fakta; opsi yang tidak memakai unsur itu hampir pasti pengecoh.',
        cepat: {
          langkah: 'Tiga desa dengan posyandu aktif mencatat gizi buruk menurun. Unsur yang sama: **posyandu aktif** dan **gizi buruk menurun**. Kuncinya menghubungkan keduanya.',
          detik: 25,
        },
      },
      {
        id: 'ind-luas',
        title: 'Kesimpulan tidak boleh lebih luas dari fakta',
        inti: 'Fakta dari tiga desa tidak cukup untuk "semua desa di Indonesia". Opsi dengan cakupan atau kepastian yang lebih besar dari faktanya dicoret, begitu pula saran tindakan ("perlu", "harus") bila yang ditanya kesimpulan.',
        cepat: { langkah: 'Fakta: tiga sekolah. Opsi "seluruh sekolah di provinsi …" melampaui fakta, **coret**.', detik: 10 },
      },
      {
        id: 'ind-sebab',
        title: 'Sebab: hadir setiap kali akibat terjadi',
        inti: 'Untuk dugaan sebab, cari faktor yang ada di setiap kejadian dengan akibat yang sama dan tidak ada saat akibatnya tidak terjadi. Faktor yang sama di kedua kelompok bukan penyebabnya.',
        cepat: {
          langkah:
            'Kantor yang memakai antrean daring antreannya pendek, yang tidak memakai panjang, dan jumlah petugas sama di semua kantor: penyebabnya **antrean daring**, bukan petugas.',
          detik: 25,
        },
      },
    ],
    jebakan: [
      'Pernyataan yang benar di dunia nyata tetapi tidak didukung fakta di soal.',
      'Faktor yang sama di kedua kelompok dianggap penyebab.',
      'Saran tindakan, padahal yang ditanya kesimpulan.',
    ],
    coba: {
      difficulty: 'sedang',
      stem: 'Di tiga kecamatan, layanan KTP yang membuka pendaftaran daring mencatat antrean lebih pendek. Di dua kecamatan lain yang hanya melayani secara langsung, antrean tetap panjang. Jumlah petugas di kelima kecamatan itu sama.\n\nKesimpulan yang paling mungkin adalah …',
      options: [
        'Antrean di semua layanan publik akan hilang dengan pendaftaran daring.',
        'Jumlah petugas menjadi penyebab utama panjangnya antrean.',
        'Pendaftaran daring membantu memperpendek antrean layanan KTP.',
        'Warga di dua kecamatan lain belum terbiasa memakai internet.',
        'Layanan langsung perlu dihapus di kecamatan yang antreannya panjang.',
      ],
      answer: 'C',
      explanation:
        'Jawaban: C. Faktor yang hadir setiap kali antrean pendek adalah pendaftaran daring, dan jumlah petugas sama di semua kecamatan sehingga bukan penyebabnya (Trik 3). A melampaui fakta (Trik 2). D mungkin benar, tetapi tidak ada di fakta. E saran tindakan, bukan kesimpulan.',
    },
  },
  {
    topic: 'Penalaran Analitis',
    materi: 'Penalaran analitis',
    kenali: {
      teks: 'Lima atau enam orang atau benda dengan beberapa syarat: urutan, jadwal dalam tabel, atau tempat duduk. Yang ditanya biasanya pernyataan yang PASTI benar, kadang yang MUNGKIN benar.',
      frasa: ['tepat sebelum', 'tidak bersebelahan', 'meja bundar', 'pasti benar', 'mungkin benar'],
    },
    urutan: ['Gambar kotak posisi', 'Isi syarat yang paling mengikat dulu', 'Tulis semua susunan yang sah', 'Uji opsi terhadap semua susunan'],
    trik: [
      {
        id: 'ana-ikat',
        title: 'Mulai dari syarat paling mengikat',
        inti: 'Jangan mengikuti urutan syarat di soal. Kerjakan dulu syarat yang mengunci posisi ("paling akhir", "di kursi 3"), lalu yang menempelkan dua orang ("tepat sesudah"), baru yang longgar ("sebelum").',
        biasa: { langkah: 'Mencoba susunan dari syarat pertama, gagal di syarat keempat, lalu mengulang.', detik: 180 },
        cepat: { langkah: '**T paling akhir** → T di kotak 5. **S tepat sesudah P** → blok PS. Tinggal menyusun PS, Q, dan R di kotak 1–4.', detik: 60 },
      },
      {
        id: 'ana-notasi',
        title: 'Notasi singkat, bukan kalimat',
        inti: 'Tulis syarat sebagai simbol: Q < R (Q sebelum R), PS (P tepat sebelum S), A ≠ B (tidak bersebelahan). Simbol lebih cepat diperiksa daripada kalimat.',
      },
      {
        id: 'ana-pasti',
        title: '"Pasti benar" vs "mungkin benar"',
        inti: 'Untuk "pasti benar", satu susunan sah yang membuat opsi salah sudah cukup untuk mencoretnya. Untuk "mungkin benar", satu susunan sah yang membuat opsi benar sudah cukup untuk memilihnya.',
        cepat: { langkah: 'Tiga susunan sah: P S Q R T, Q P S R T, Q R P S T. "Q paling awal" salah di susunan pertama, **coret**.', detik: 20 },
      },
      {
        id: 'ana-bundar',
        title: 'Meja bundar: kunci satu orang di kursi 1',
        inti: 'Memutar meja tidak mengubah susunan, jadi tetapkan satu orang di kursi 1 dan isi yang lain relatif terhadapnya. Kiri dan kanan dilihat dari orang yang duduk menghadap ke tengah meja.',
      },
    ],
    jebakan: [
      'Opsi yang benar di satu susunan saja: itu mungkin benar, bukan pasti benar.',
      'Kiri dan kanan di meja bundar dilihat dari sudut pandang pembaca, bukan orang yang duduk.',
      'Menghabiskan lebih dari 4 menit: tandai ragu, lanjut, kembali di lintasan terakhir.',
    ],
    coba: {
      difficulty: 'sedang',
      stem: 'Lima pegawai, P, Q, R, S, dan T, tiba di kantor satu per satu. Q tiba sebelum R. S tiba tepat sesudah P. T tiba paling akhir.\n\nPernyataan yang pasti benar adalah …',
      options: ['Q tiba paling awal.', 'P tiba sebagai orang pertama.', 'S tiba sebelum R.', 'R tiba di urutan genap.', 'Q tiba tepat sebelum R.'],
      answer: 'D',
      explanation:
        'Jawaban: D. Syarat paling mengikat dulu (Trik 1): T di urutan kelima dan P–S selalu berdempetan. Tersisa tiga susunan: P S Q R T, Q P S R T, dan Q R P S T. R ada di urutan 4, 4, dan 2, selalu genap. Opsi lain benar di satu atau dua susunan saja, jadi hanya mungkin benar (Trik 3).',
    },
  },

  /* =============================================================== Numerik */
  {
    topic: 'Aritmetika',
    materi: 'Berhitung',
    kenali: {
      teks: 'Operasi pecahan, desimal, dan persen tanpa cerita, kadang dengan pangkat dan akar.',
      frasa: ['12,5% dari …', '0,375 × …', 'Hasil dari …', '√ …'],
    },
    urutan: ['Lihat jarak antaropsi', 'Ubah persen dan desimal ke pecahan', 'Tukar persen bila lebih mudah', 'Cek angka satuan dan besaran'],
    trik: [
      {
        id: 'ari-pecahan',
        title: 'Hafal pecahan kelipatan 1/8',
        inti: '12,5% = 1/8, 37,5% = 3/8, 62,5% = 5/8, 87,5% = 7/8, dan 0,125 = 1/8. Bilangan seperti 0,375 × 64 menjadi 3/8 × 64 = 24, tanpa perkalian desimal.',
        biasa: { langkah: '0,375 × 64 dikalikan bersusun dengan koma.', detik: 40 },
        cepat: { langkah: '0,375 = 3/8, jadi 64 ÷ 8 × 3 = **24**.', detik: 10 },
        check: [{ expression: '0.375 * 64', answer: 24 }],
      },
      {
        id: 'ari-tukar',
        title: 'Persen bisa ditukar: a% dari b = b% dari a',
        inti: 'Keduanya sama dengan a × b ÷ 100. Pilih urutan yang lebih mudah dihitung.',
        cepat: { langkah: '16% dari 25 = 25% dari 16 = **4**.', detik: 5 },
        check: [
          { expression: '0.16 * 25', answer: 4 },
          { expression: '0.25 * 16', answer: 4 },
        ],
      },
      {
        id: 'ari-kali-25',
        title: 'Kali 25 dan bagi 0,125',
        inti: '× 25 sama dengan × 100 ÷ 4; × 125 sama dengan × 1000 ÷ 8; ÷ 0,125 sama dengan × 8; ÷ 0,25 sama dengan × 4.',
        cepat: { langkah: '48 × 25 = 4.800 ÷ 4 = **1.200**. 7 ÷ 0,125 = 7 × 8 = **56**.', detik: 10 },
        check: [
          { expression: '48 * 25', answer: 1200 },
          { expression: '7 / 0.125', answer: 56 },
        ],
      },
      {
        id: 'ari-cek',
        title: 'Angka satuan dan besaran untuk mencoret',
        inti: 'Sebelum menghitung tuntas, perkirakan besarnya (puluhan, ratusan) dan angka satuannya. Sering dua atau tiga opsi langsung gugur.',
      },
    ],
    jebakan: ['Naik 20% lalu turun 20% tidak kembali ke awal: hasilnya 96%.', 'Menjumlahkan persen dari bilangan yang berbeda.', 'Salah menaruh koma saat mengubah desimal.'],
    coba: {
      difficulty: 'sedang',
      stem: 'Hasil dari 16% dari 25 ditambah 12,5% dari 48 adalah …',
      options: ['9', '12', '10', '7', '14'],
      answer: 'C',
      mathExpression: '0.16 * 25 + 0.125 * 48',
      explanation: 'Jawaban: C. Tukar persen (Trik 2): 16% dari 25 = 25% dari 16 = 4. Lalu 12,5% = 1/8 (Trik 1), dan 48 ÷ 8 = 6. Jumlahnya 4 + 6 = 10.',
    },
  },
  {
    topic: 'Pasangan Bernilai Sama',
    materi: 'Berhitung',
    kenali: {
      teks: 'Opsi berupa dua bentuk yang dihubungkan "=" atau "dan"; ditanya pasangan mana yang bernilai sama. Jangan hitung hasil kali penuh dulu.',
      frasa: ['pasangan yang bernilai sama', 'a × b = c × d', 'a ÷ b = c ÷ d', '0,475 + 1/8 dan …'],
    },
    urutan: ['Cek angka satuan, lalu akar digit; coret yang beda', 'Faktor prima yang hanya ada di satu sisi', 'Banding silang', 'Hitung penuh bila sisa dua'],
    trik: [
      {
        id: 'pbs-satuan',
        title: 'Angka satuan dulu',
        inti: 'Angka satuan hasil kali hanya bergantung pada angka satuan kedua faktornya. Bila angka satuan ruas kiri dan kanan berbeda, pasangan itu pasti tidak sama.',
        biasa: { langkah: 'Menghitung sepuluh perkalian dua digit lalu membandingkannya satu per satu.', detik: 90 },
        cepat: { langkah: '32 × 27 berakhiran **4**, 36 × 25 berakhiran **0**: coret. 42 × 15 berakhiran **0**, 18 × 36 berakhiran **8**: coret.', detik: 20 },
        check: [
          { expression: 'mod(32 * 27, 10)', answer: 4 },
          { expression: 'mod(36 * 25, 10)', answer: 0 },
          { expression: 'mod(42 * 15, 10)', answer: 0 },
          { expression: 'mod(18 * 36, 10)', answer: 8 },
        ],
      },
      {
        id: 'pbs-akar-digit',
        title: 'Akar digit bila angka satuannya sama',
        inti: 'Jumlahkan angka-angka sebuah bilangan sampai tinggal satu angka: itu akar digitnya, sama dengan sisa bagi 9 (sisa 0 ditulis 9). Akar digit hasil kali sama dengan akar digit dari perkalian akar digit faktor-faktornya. Bila akar digit kedua ruas berbeda, pasangan itu pasti tidak sama. Akar digit yang sama belum membuktikan sama, dan semua kelipatan 9 berakar digit 9.',
        biasa: { langkah: 'Semua opsi berakhiran 0, jadi angka satuan tidak mencoret apa pun, lalu kelima pasangan dihitung penuh.', detik: 60 },
        cepat: { langkah: '36 × 15 = 24 × 25: akar digit **9** dan **6**, coret. 48 × 25 = 40 × 30: akar digit **3** dan **3**, sisa.', detik: 15 },
        check: [
          { expression: 'mod(36 * 15, 9)', answer: 0 },
          { expression: 'mod(24 * 25, 9)', answer: 6 },
          { expression: 'mod(48 * 25, 9)', answer: 3 },
          { expression: 'mod(40 * 30, 9)', answer: 3 },
        ],
      },
      {
        id: 'pbs-prima',
        title: 'Faktor prima yang hanya ada di satu sisi',
        inti: 'Uraikan seperlunya. Satu faktor prima yang muncul di satu ruas saja sudah cukup untuk mencoret opsi.',
        biasa: { langkah: '28 × 45 = 1.260 dan 35 × 34 = 1.190, ternyata berbeda.', detik: 40 },
        cepat: { langkah: '34 = 2 × **17**, sedangkan 28 dan 45 tidak memuat 17: coret. 26 × 36 = 2³ · 3² · 13 = 24 × 39: **sama**.', detik: 10 },
        check: [
          { expression: '26 * 36', answer: 936 },
          { expression: '24 * 39', answer: 936 },
        ],
      },
      {
        id: 'pbs-silang',
        title: 'Banding silang untuk pembagian',
        inti: 'a ÷ b = c ÷ d benar bila a × d = b × c. Cara ini menghindari pembagian yang tidak habis.',
        cepat: { langkah: '84 ÷ 12 = 42 ÷ 6? 84 × 6 = **504** dan 12 × 42 = **504**: sama.', detik: 15 },
        check: [
          { expression: '84 * 6', answer: 504 },
          { expression: '12 * 42', answer: 504 },
        ],
      },
      {
        id: 'pbs-desimal',
        title: 'Bentuk campuran: semua ke desimal',
        inti: 'Bila opsi mencampur pecahan, desimal, dan persen, ubah semuanya ke desimal (atau semuanya ke pecahan berpenyebut sama) sebelum membandingkan.',
        cepat: { langkah: '0,475 + 1/8 = 0,475 + 0,125 = **0,6**, dan 85% − 1/4 = 0,85 − 0,25 = **0,6**.', detik: 20 },
        check: [
          { expression: '0.475 + 1/8', answer: 0.6 },
          { expression: '0.85 - 1/4', answer: 0.6 },
        ],
      },
    ],
    jebakan: [
      'Pengecoh yang hanya beda satu faktor prima: angka satuannya bisa sama.',
      'Akar digit yang sama belum membuktikan sama: akar digit hanya bisa mencoret, dan semua kelipatan 9 berakar digit 9.',
      'Menyamakan 30% + 7/25 dengan 0,6: ubah ke desimal dulu, hasilnya 0,58.',
    ],
    coba: {
      difficulty: 'sedang',
      stem: 'Sebuah aula menyusun 26 baris kursi, masing-masing 36 kursi.\n\nPasangan yang bernilai sama adalah …',
      options: ['28 × 45 = 35 × 34', '32 × 27 = 36 × 25', '26 × 36 = 24 × 39', '42 × 15 = 18 × 36', '22 × 35 = 14 × 56'],
      answer: 'C',
      explanation:
        'Jawaban: C. Angka satuan dulu (Trik 1): B (4 dan 0), D (0 dan 8), dan E (0 dan 4) gugur. A berakhiran 0 dan 0, tetapi akar digitnya 9 dan 2 (Trik 2), jadi gugur. Faktor prima juga mencoretnya (Trik 3): 34 = 2 × 17 dan 17 tidak ada di ruas kiri. Di C, kedua ruas sama-sama 2³ · 3² · 13 = 936.',
    },
  },
  {
    topic: 'Nilai Paling Mendekati',
    materi: 'Berhitung',
    kenali: {
      teks: 'Pecahan a × b per c yang tidak habis dibagi, ditanya nilai yang paling mendekati. Opsinya biasanya kelipatan 100 atau 10.',
      frasa: ['nilai yang paling mendekati', 'kelipatan 100', 'pecahan bersusun'],
    },
    urutan: ['Lihat jarak antaropsi', 'Bulatkan ke kelipatan penyebut', 'Sederhanakan sebelum mengalikan', 'Pilih opsi terdekat'],
    trik: [
      {
        id: 'npm-jarak',
        title: 'Lihat jarak opsi dulu',
        inti: 'Bila opsi berjarak 100 dan hasilnya sekitar 600, galat sampai 5% masih aman. Makin jauh jarak opsi, makin kasar pembulatan yang boleh dipakai.',
      },
      {
        id: 'npm-kelipatan',
        title: 'Bulatkan ke kelipatan penyebut',
        inti: 'Ubah sedikit pembilang supaya habis dibagi penyebut. Pembagian hilang, tinggal satu perkalian kecil.',
        biasa: { langkah: '717 × 32 = 22.944, lalu dibagi 38 dengan cara bersusun.', detik: 75 },
        cepat: { langkah: '717 ≈ 722 = 38 × 19, jadi hasilnya ≈ 19 × 32 = **608**, paling dekat **600**.', detik: 15 },
        check: [
          { expression: '38 * 19', answer: 722 },
          { expression: '19 * 32', answer: 608 },
        ],
      },
      {
        id: 'npm-sederhana',
        title: 'Sederhanakan sebelum mengalikan',
        inti: 'Coret faktor yang sama dari pembilang dan penyebut dulu. Sering hasilnya bulat.',
        cepat: { langkah: '309 × 24 / 9 = 309 × 8 / 3 = 103 × 8 = **824**, paling dekat 800.', detik: 15 },
        check: [{ expression: '309 * 24 / 9', answer: 824 }],
      },
      {
        id: 'npm-arah',
        title: 'Bulatkan berlawanan arah',
        inti: 'Bila dua bilangan perlu dibulatkan, bulatkan satu ke atas dan satu ke bawah supaya galatnya saling menutup. Membulatkan keduanya ke atas bisa meleset satu opsi.',
        cepat: { langkah: '47 × 53 ≈ 50 × 50 = **2.500**, tepatnya 2.491. Keduanya ke atas, 50 × 60 = 3.000: meleset jauh.', detik: 5 },
        check: [
          { expression: '47 * 53', answer: 2491 },
          { expression: '50 * 50', answer: 2500 },
          { expression: '50 * 60', answer: 3000 },
        ],
      },
    ],
    jebakan: ['Membulatkan semua bilangan ke atas sehingga meleset satu opsi.', 'Menghitung tepat sampai desimal: tidak perlu, opsinya kelipatan 100.'],
    coba: {
      difficulty: 'sedang',
      stem: 'Nilai yang paling mendekati $\\dfrac{717 \\times 32}{38}$ adalah …',
      options: ['500', '600', '700', '800', '900'],
      answer: 'B',
      mathExpression: '717 * 32 / 38',
      explanation: 'Jawaban: B. Bulatkan ke kelipatan penyebut (Trik 2): 717 ≈ 722 = 38 × 19, jadi hasilnya ≈ 19 × 32 = 608. Nilai tepatnya sekitar 603,8.',
    },
  },
  {
    topic: 'Selisih Kuadrat & Aljabar',
    materi: 'Berhitung',
    kenali: {
      teks: 'Angka besar yang tidak mungkin dihitung langsung: kuadrat dikurangi kuadrat, atau kuadrat dikurangi hasil kali dua tetangganya.',
      frasa: ['65432² − 65431 × 65433', 'a² − b²', '(a + b)²'],
    },
    urutan: ['Kenali bentuk aljabarnya', 'Ganti angka dengan huruf', 'Pakai rumus', 'Hitung angka kecil yang tersisa'],
    trik: [
      {
        id: 'ska-tetangga',
        title: 'a² − (a − 1)(a + 1) = 1',
        inti: '(a − 1)(a + 1) = a² − 1, jadi selisihnya selalu 1, berapa pun a. Varian a² − (a − 2)(a + 2) selalu 4.',
        biasa: { langkah: 'Mengkuadratkan 65432 dan mengalikan 65431 × 65433.', detik: 240 },
        cepat: { langkah: '65432² − 65431 × 65433 = **1**.', detik: 5 },
        check: [{ expression: '65432^2 - 65431 * 65433', answer: 1 }],
      },
      {
        id: 'ska-selisih',
        title: 'a² − b² = (a + b)(a − b)',
        inti: 'Jumlahkan dan kurangkan kedua bilangan, lalu kalikan. Biasanya keduanya angka bulat yang mudah.',
        biasa: { langkah: '1007² = 1.014.049 dan 993² = 986.049, lalu dikurangkan.', detik: 120 },
        cepat: { langkah: '(1007 + 993)(1007 − 993) = 2000 × 14 = **28.000**.', detik: 10 },
        check: [{ expression: '1007^2 - 993^2', answer: 28000 }],
      },
      {
        id: 'ska-lima',
        title: 'Kuadrat bilangan berakhiran 5',
        inti: 'Untuk n5², kalikan n × (n + 1), lalu tulis 25 di belakangnya.',
        cepat: { langkah: '105²: 10 × 11 = 110, jadi **11.025**. 65²: 6 × 7 = 42, jadi **4.225**.', detik: 5 },
        check: [
          { expression: '105^2', answer: 11025 },
          { expression: '65^2', answer: 4225 },
        ],
      },
    ],
    jebakan: ['Mulai mengalikan angka lima digit: tanda soal ini punya bentuk aljabar.', '(a − b)² dikira sama dengan a² − b².'],
    coba: {
      difficulty: 'sedang',
      stem: 'Nilai dari $1007^2 - 993^2$ adalah …',
      options: ['196', '2.000', '14.000', '28.000', '56.000'],
      answer: 'D',
      mathExpression: '1007^2 - 993^2',
      explanation: 'Jawaban: D. Selisih dua kuadrat (Trik 2): (1007 + 993)(1007 − 993) = 2000 × 14 = 28.000. Opsi 196 adalah (1007 − 993)², kekeliruan yang khas.',
    },
  },
  {
    topic: 'Deret Angka',
    materi: 'Deret angka',
    kenali: {
      teks: 'Deretan bilangan dengan satu atau dua suku kosong, ditanya suku berikutnya, suku yang hilang, atau suku ke-n.',
      frasa: ['… suku berikutnya adalah', 'suku ke-n', 'bilangan yang hilang'],
    },
    urutan: ['Selisih', 'Rasio', 'Selisih tingkat dua', 'Loncat (dua deret)', 'Fibonacci, pangkat'],
    trik: [
      {
        id: 'deret-urutan',
        title: 'Urutan cek yang tetap',
        inti: 'Selalu coba dengan urutan yang sama: selisih → rasio → selisih bertingkat → loncat → Fibonacci → pangkat ± c. Urutan tetap mencegah melompat-lompat menebak.',
        cepat: { langkah: '3, 4, 7, 12, 19, 28: selisih 1, 3, 5, 7, 9, naik 2. Berikutnya 28 + 11 = **39**.', detik: 20 },
        check: [{ expression: '28 + 11', answer: 39 }],
      },
      {
        id: 'deret-loncat',
        title: 'Panjang atau naik-turun: curigai dua deret',
        inti: 'Deret tujuh suku atau lebih, atau yang naik lalu turun, sering berupa dua deret berselang-seling. Pisahkan suku ganjil dan suku genap.',
        cepat: { langkah: '2, 10, 4, 15, 8, 20, …: suku ganjil 2, 4, 8 (kali 2), suku genap 10, 15, 20 (tambah 5). Berikutnya **16**.', detik: 20 },
        check: [{ expression: '8 * 2', answer: 16 }],
      },
      {
        id: 'deret-cepat',
        title: 'Naik sangat cepat: kali atau pangkat',
        inti: 'Bila suku melonjak (2, 6, 18, 54), cek rasio. Bila dekat bilangan kuadrat atau kubik (2, 5, 10, 17, 26), cek n² ± c.',
        cepat: { langkah: '2, 5, 10, 17, 26 = n² + 1. Suku keenam 6² + 1 = **37**.', detik: 15 },
        check: [{ expression: '6^2 + 1', answer: 37 }],
      },
      {
        id: 'deret-dua-pola',
        title: 'Pastikan pola cocok di semua suku',
        inti: 'Pola yang cocok di tiga suku pertama belum tentu benar. Sebelum memilih, uji polanya sampai suku terakhir yang diketahui.',
      },
    ],
    jebakan: ['Pola yang hanya cocok di tiga suku pertama.', 'Lupa mencoba selisih tingkat dua sebelum menyerah.'],
    coba: {
      difficulty: 'sedang',
      stem: '3, 4, 7, 12, 19, 28, …\n\nSuku berikutnya adalah …',
      options: ['37', '39', '41', '38', '46'],
      answer: 'B',
      mathExpression: '28 + 11',
      explanation: 'Jawaban: B. Selisihnya 1, 3, 5, 7, 9, naik 2 setiap kali (Trik 1), jadi selisih berikutnya 11 dan sukunya 28 + 11 = 39. Opsi 37 memakai selisih 9 lagi.',
    },
  },
  {
    topic: 'Tabel Angka',
    materi: 'Deret angka',
    kenali: {
      teks: 'Tabel 3 × 3 dengan satu sel kosong. Setiap baris (atau kolom) mengubah dua angka menjadi angka ketiga dengan rumus yang sama.',
      frasa: ['tabel angka', 'bilangan yang tepat untuk mengisi …'],
    },
    urutan: ['Uji rumus di baris 1', 'Pastikan di baris 2', 'Baru pakai di baris 3', 'Baris gagal: coba kolom'],
    trik: [
      {
        id: 'tab-dua-baris',
        title: 'Uji di baris 1, pastikan di baris 2',
        inti: 'Satu baris bisa cocok dengan banyak rumus. Rumus baru boleh dipakai bila juga cocok di baris kedua. Pengecohnya justru hasil rumus yang hanya cocok di baris pertama.',
        cepat: { langkah: 'Baris 1: 2, 3 → 7. Bisa 2 × 3 + 1 atau 2 + 3 + 2. Baris 2: 4, 5 → 21 = 4 × 5 + 1. Rumusnya **a × b + 1**.', detik: 25 },
        check: [
          { expression: '2 * 3 + 1', answer: 7 },
          { expression: '4 * 5 + 1', answer: 21 },
        ],
      },
      {
        id: 'tab-urutan',
        title: 'Urutan rumus yang dicoba',
        inti: 'a + b, a × b, a × b ± k, a² ± b, (a + b) × k. Bila angka ketiga jauh lebih besar dari keduanya, mulai dari perkalian atau kuadrat.',
      },
      {
        id: 'tab-kolom',
        title: 'Baris gagal: coba kolom',
        inti: 'Bila tidak ada rumus yang cocok di dua baris, rumusnya mungkin bekerja ke bawah. Ulangi langkah yang sama per kolom.',
      },
    ],
    jebakan: ['Rumus yang hanya cocok di baris pertama.', 'Mengira tabel dibaca per baris, padahal per kolom.'],
    lab: ['number-table'],
  },
  {
    topic: 'Perbandingan Kuantitatif',
    materi: 'Perbandingan kuantitatif',
    kenali: {
      teks: 'Dua besaran P dan Q dengan opsi baku (P > Q, P < Q, P = Q, tidak dapat ditentukan), atau pertanyaan dengan pernyataan (1) dan (2) untuk menilai kecukupan data.',
      frasa: ['Hubungan P dan Q', 'tidak dapat ditentukan', 'Pernyataan (1) saja cukup'],
    },
    urutan: ['Tentukan yang dibandingkan', 'Hitung P − Q atau P/Q saja', 'Ada variabel: uji tiga nilai', 'Pilih relasinya'],
    trik: [
      {
        id: 'pk-silang',
        title: 'Pecahan: banding silang',
        inti: 'Untuk membandingkan a/b dengan c/d (b dan d positif), bandingkan a × d dengan b × c. Tidak perlu menyamakan penyebut.',
        biasa: { langkah: 'Menyamakan penyebut: 3/7 = 27/63 dan 4/9 = 28/63.', detik: 40 },
        cepat: { langkah: '3 × 9 = **27**, 4 × 7 = **28**, jadi P < Q.', detik: 10 },
        check: [
          { expression: '3 * 9', answer: 27 },
          { expression: '4 * 7', answer: 28 },
        ],
      },
      {
        id: 'pk-selisih',
        title: 'Hitung selisihnya saja',
        inti: 'Yang ditanya hanya mana yang lebih besar. Coret bagian yang sama di P dan Q, lalu bandingkan sisanya.',
        cepat: { langkah: 'P = 25% dari 80, Q = 80% dari 25: persen ditukar, keduanya **20**, jadi P = Q.', detik: 10 },
        check: [
          { expression: '0.25 * 80', answer: 20 },
          { expression: '0.8 * 25', answer: 20 },
        ],
      },
      {
        id: 'pk-variabel',
        title: 'Ada variabel: uji tiga nilai',
        inti: 'Bila P atau Q memuat x, uji x positif besar, x = 0 atau negatif, dan x pecahan. Bila hubungannya berubah, jawabannya "tidak dapat ditentukan".',
        cepat: { langkah: 'P = x², Q = x. Untuk x = 2: P > Q. Untuk x = 1/2: P < Q. Jadi **tidak dapat ditentukan**.', detik: 20 },
      },
      {
        id: 'pk-cukup',
        title: 'Kecukupan data: jangan hitung jawabannya',
        inti: 'Cukup tahu apakah jawabannya bisa dihitung. Nilai pernyataan (1) sendiri, lalu (2) sendiri, baru keduanya bersama.',
      },
    ],
    jebakan: [
      'Menyimpulkan dari satu nilai uji saja.',
      'Membandingkan pembilang saja atau penyebut saja.',
      'Di soal kecukupan data, menghitung sampai tuntas padahal tidak perlu.',
    ],
    coba: {
      difficulty: 'sedang',
      stem: 'Diketahui P = 3/7 dan Q = 4/9.\n\nHubungan P dan Q yang tepat adalah …',
      options: ['P > Q', 'P < Q', 'P = Q', 'Hubungan P dan Q tidak dapat ditentukan', 'P = 2Q'],
      answer: 'B',
      mathExpression: '3/7 - 4/9',
      explanation: 'Jawaban: B. Banding silang (Trik 1): 3 × 9 = 27 dan 4 × 7 = 28. Karena 27 < 28, P < Q.',
    },
  },
  {
    topic: 'Soal Cerita',
    materi: 'Soal cerita',
    kenali: {
      teks: 'Cerita dengan harga, diskon, untung rugi, tabel kecil, pekerja dan hari, atau pilihan paket. Ditanya satu angka atau pilihan paling hemat.',
      frasa: ['diskon … lalu diskon tambahan', 'paling hemat', 'jika dikerjakan … orang'],
    },
    urutan: ['Tulis yang diketahui sebagai angka', 'Kenali jenisnya (diskon, perbandingan, optimasi)', 'Pakai rumus singkatnya', 'Cocokkan atau masukkan opsi'],
    trik: [
      {
        id: 'cer-diskon',
        title: 'Diskon bertingkat dikalikan, bukan dijumlahkan',
        inti: 'Diskon 20% lalu 10% berarti membayar 0,8 × 0,9 = 0,72 dari harga, jadi potongannya 28%, bukan 30%.',
        biasa: { langkah: 'Hitung harga setelah diskon pertama, lalu potong lagi 10% dari hasilnya.', detik: 50 },
        cepat: { langkah: '2.500.000 × 0,72 = **1.800.000**.', detik: 15 },
        check: [{ expression: '2500000 * 0.8 * 0.9', answer: 1800000 }],
      },
      {
        id: 'cer-untung',
        title: 'Untung dan rugi dari harga beli',
        inti: 'Persentase untung atau rugi selalu dihitung dari harga beli. Untung 25% berarti harga jual = 1,25 × harga beli.',
        cepat: { langkah: 'Dijual 150.000 dengan untung 25%: harga beli = 150.000 ÷ 1,25 = **120.000**.', detik: 15 },
        check: [{ expression: '150000 / 1.25', answer: 120000 }],
      },
      {
        id: 'cer-balik',
        title: 'Berbalik nilai: orang × hari tetap',
        inti: 'Bila pekerja bertambah, waktu berkurang. Hasil kali pekerja dan hari tetap sama.',
        cepat: { langkah: '12 orang 15 hari → 18 orang: 12 × 15 ÷ 18 = **10 hari**.', detik: 10 },
        check: [{ expression: '12 * 15 / 18', answer: 10 }],
      },
      {
        id: 'cer-unit',
        title: 'Optimasi biaya: bandingkan harga per unit',
        inti: 'Untuk "paling hemat", hitung harga per satuan tiap paket (per lembar, per kilogram, per bulan), lalu sesuaikan dengan kebutuhan. Sisa yang terbuang ikut dihitung.',
      },
      {
        id: 'cer-opsi',
        title: 'Masukkan opsi ke cerita',
        inti: 'Bila menyusun persamaan terasa lama, uji opsi ke cerita, mulai dari opsi yang nilainya di tengah. Dari hasilnya terlihat harus naik atau turun.',
      },
    ],
    jebakan: ['Menjumlahkan persen diskon (20% + 10% = 30%).', 'Menghitung persen untung dari harga jual.', 'Menganggap pekerja dan hari berbanding lurus.'],
    coba: {
      difficulty: 'sedang',
      stem: 'Harga sebuah printer Rp2.500.000. Toko memberi diskon 20%, lalu diskon tambahan 10% dari harga setelah diskon pertama.\n\nHarga yang dibayar adalah …',
      options: ['Rp1.750.000', 'Rp2.000.000', 'Rp1.825.000', 'Rp1.700.000', 'Rp1.800.000'],
      answer: 'E',
      mathExpression: '2500000 * 0.8 * 0.9',
      explanation: 'Jawaban: E. Diskon bertingkat dikalikan (Trik 1): 2.500.000 × 0,8 × 0,9 = 1.800.000. Opsi Rp1.750.000 menjumlahkan kedua diskon menjadi 30%.',
    },
  },
  {
    topic: 'Pekerjaan & Kran',
    materi: 'Soal cerita',
    kenali: {
      teks: 'Dua orang atau dua kran mengerjakan satu pekerjaan: bersama, bergantian, atau satu mengisi dan satu membuang.',
      frasa: ['jika dikerjakan bersama', 'bergantian', 'saluran pembuangan', 'bak penuh dalam'],
    },
    urutan: ['Misalkan total pekerjaan = KPK waktu', 'Hitung bagian per jam tiap pihak', 'Jumlahkan (buang: kurangkan)', 'Total dibagi laju gabungan'],
    trik: [
      {
        id: 'kran-kpk',
        title: 'Total pekerjaan = KPK waktu',
        inti: 'Daripada pecahan 1/6 + 1/3, misalkan pekerjaannya sebanyak KPK kedua waktu. Semua laju menjadi bilangan bulat.',
        biasa: { langkah: '1/6 + 1/3 = 1/6 + 2/6 = 3/6, lalu 1 ÷ 3/6.', detik: 40 },
        cepat: { langkah: 'A 6 jam, B 3 jam, KPK 6 bagian: A 1 bagian per jam, B 2 bagian per jam. Bersama 3 bagian per jam, jadi 6 ÷ 3 = **2 jam**.', detik: 15 },
        check: [{ expression: '6 / (6/6 + 6/3)', answer: 2 }],
      },
      {
        id: 'kran-rumus',
        title: 'Dua pihak bersama: ab / (a + b)',
        inti: 'Untuk dua pihak dengan waktu a dan b, waktu bersama = a × b ÷ (a + b).',
        cepat: { langkah: '6 × 3 ÷ (6 + 3) = 18 ÷ 9 = **2 jam**.', detik: 10 },
        check: [{ expression: '6 * 3 / (6 + 3)', answer: 2 }],
      },
      {
        id: 'kran-buang',
        title: 'Saluran buang dikurangkan',
        inti: 'Laju saluran buang dikurangkan dari laju pengisi. KPK tetap berguna.',
        cepat: { langkah: 'Isi 4 jam, buang 6 jam, KPK 12: +3 dan −2 bagian per jam, bersih 1 bagian per jam, jadi **12 jam**.', detik: 15 },
        check: [{ expression: '1 / (1/4 - 1/6)', answer: 12 }],
      },
      {
        id: 'kran-gantian',
        title: 'Bergantian: hitung per siklus',
        inti: 'Satu siklus = giliran semua pihak sekali. Hitung bagian per siklus, kurangi sampai sisa kurang dari satu siklus, lalu selesaikan sisanya.',
        cepat: {
          langkah:
            'A 4 jam dan B 6 jam, bergantian per jam mulai A. KPK 12: A 3 dan B 2 bagian per jam, satu siklus 2 jam berisi 5 bagian. Dua siklus: 10 bagian dalam 4 jam, sisa 2 bagian dikerjakan A dalam 2/3 jam. Total **4 jam 40 menit**.',
          detik: 25,
        },
        check: [
          { expression: '2 * (3 + 2)', answer: 10 },
          { expression: '(2 * 2 + (12 - 2 * (3 + 2)) / 3) * 60', answer: 280 },
        ],
      },
    ],
    jebakan: ['Merata-ratakan waktu (6 dan 3 jam menjadi 4,5 jam).', 'Menjumlahkan laju saluran buang, bukan mengurangkannya.'],
    coba: {
      difficulty: 'sedang',
      stem: 'Kran A dapat mengisi penuh sebuah bak dalam 4 jam, sedangkan saluran B dapat mengosongkan bak penuh dalam 6 jam. Bak mula-mula kosong, lalu A dan B dibuka bersamaan.\n\nBak akan penuh setelah … jam.',
      options: ['2,4', '5', '10', '12', '24'],
      answer: 'D',
      mathExpression: '1 / (1/4 - 1/6)',
      explanation:
        'Jawaban: D. Saluran buang dikurangkan (Trik 3): misalkan bak 12 bagian (KPK 4 dan 6). A mengisi 3 bagian per jam, B membuang 2, bersih 1 bagian per jam, jadi 12 jam. Opsi 2,4 menjumlahkan kedua laju.',
    },
  },
  {
    topic: 'Analisis Data',
    materi: 'Soal cerita',
    kenali: {
      teks: 'Tabel atau grafik batang, garis, atau lingkaran, dengan satu pertanyaan tentang selisih, persentase, rata-rata, atau perubahan.',
      frasa: ['berdasarkan tabel', 'kenaikan … persen', 'rata-rata per tahun', 'grafik lingkaran'],
    },
    urutan: ['Baca judul, satuan, dan sumbu', 'Temukan baris atau batang yang ditanya', 'Perkirakan dulu', 'Hitung tepat hanya bila opsi rapat'],
    trik: [
      {
        id: 'data-satuan',
        title: 'Judul, satuan, sumbu dulu',
        inti: 'Sepuluh detik untuk membaca "dalam ribuan", "persen", dan tahun di sumbu mencegah salah yang paling mahal: jawaban benar dengan satuan yang salah.',
      },
      {
        id: 'data-persen',
        title: 'Perubahan persen dari nilai lama',
        inti: 'Kenaikan atau penurunan persen = (baru − lama) ÷ lama × 100%. Penyebutnya selalu nilai lama.',
        cepat: { langkah: 'Dari 80 menjadi 100: (100 − 80) ÷ 80 = **25%**, bukan 20%.', detik: 15 },
        check: [{ expression: '(100 - 80) / 80 * 100', answer: 25 }],
      },
      {
        id: 'data-lingkaran',
        title: 'Grafik lingkaran: sudut ke persen',
        inti: '360° = 100%, jadi 90° = 25%, 72° = 20%, 36° = 10%. Bagian = persen × total.',
        cepat: { langkah: 'Juring 72° dari 450 pegawai: 20% × 450 = **90 pegawai**.', detik: 15 },
        check: [{ expression: '72 / 360 * 450', answer: 90 }],
      },
      {
        id: 'data-perkiraan',
        title: 'Perkirakan dulu',
        inti: 'Bulatkan angka di tabel, hitung kasar, lalu lihat opsi. Bila hanya satu opsi yang dekat, selesai tanpa menghitung tepat.',
      },
    ],
    jebakan: ['Persen dan poin persen tertukar (dari 20% ke 25% naik 5 poin persen, atau 25%).', 'Membaca kolom tahun di sebelahnya.', 'Lupa satuan "dalam ribuan".'],
  },

  /* =============================================================== Figural */
  {
    topic: 'Analogi Figural',
    materi: 'Analogi gambar',
    kenali: {
      teks: 'Tiga gambar dan satu tanda tanya: gambar pertama berubah menjadi gambar kedua, maka gambar ketiga berubah menjadi …? Tugasnya menyalin aturan, bukan bentuk.',
      frasa: ['… : … = … : ?', 'hubungan gambar'],
    },
    urutan: ['Tulis perubahan gambar 1 → 2', 'Cek satu unsur per putaran', 'Coret opsi yang gagal', 'Cek putar atau cermin terakhir'],
    trik: [
      {
        id: 'ana-daftar',
        title: 'Tulis perubahan sebagai daftar',
        inti: 'Sebelum melihat opsi, sebutkan setiap perubahan dari gambar pertama ke kedua: arah dan besar putaran, cermin, warna atau arsiran, jumlah, ukuran, letak. Misalnya: "putar 90° searah jarum jam; hitam menjadi putih".',
      },
      {
        id: 'ana-unsur',
        title: 'Satu unsur, satu putaran coretan',
        inti: 'Periksa kelima opsi untuk satu unsur saja, coret yang gagal, lalu lanjut ke unsur berikutnya. Jauh lebih cepat daripada membandingkan setiap opsi dengan semua unsur sekaligus.',
        biasa: { langkah: 'Membandingkan setiap opsi dengan semua perubahan sekaligus, lalu ragu dan mengulang.', detik: 90 },
        cepat: { langkah: 'Unsur warna: coret satu opsi. Unsur sudut: coret dua. Putar atau cermin: coret satu. **Tersisa satu**.', detik: 45 },
      },
      {
        id: 'ana-cermin',
        title: 'Putar atau cermin? Ikuti satu titik khas',
        inti: 'Pilih satu titik yang mudah dikenali (ujung panah, titik hitam). Putaran menjaga urutan titik-titik searah jarum jam; cermin membaliknya. Opsi cermin selalu disiapkan sebagai pengecoh.',
      },
    ],
    jebakan: [
      'Hanya menyalin satu unsur (sudut) dan lupa unsur lain (warna).',
      'Opsi cermin yang tampak seperti hasil putaran.',
      'Putar 90° ke arah yang salah: opsi 270° hampir selalu ada.',
    ],
    lab: ['glyph-analogy', 'scene-analogy', 'strokes-pairs', 'curve-analogy', 'cross-analogy'],
  },
  {
    topic: 'Deret Figural',
    materi: 'Serial gambar',
    kenali: {
      teks: 'Empat atau lima gambar berurutan dan satu tanda tanya di akhir atau di tengah. Ada satu atau dua unsur yang berubah dengan langkah tetap.',
      frasa: ['gambar selanjutnya', 'melanjutkan urutan'],
    },
    urutan: ['Lacak satu elemen saja', 'Hitung langkahnya', 'Cek elemen kedua', 'Cek pola selang-seling'],
    trik: [
      {
        id: 'dfig-satu',
        title: 'Lacak satu elemen saja',
        inti: 'Ikuti satu elemen (titik hitam, panah) melintasi semua gambar dan catat ke mana ia bergerak. Setelah polanya jelas, baru elemen berikutnya.',
      },
      {
        id: 'dfig-langkah',
        title: 'Hitung langkahnya: sudut atau jumlah',
        inti: 'Gerakan berputar biasanya 45° atau 90° per langkah; jumlah garis atau titik biasanya bertambah tetap. Tulis langkahnya sebagai angka.',
      },
      {
        id: 'dfig-selang',
        title: 'Cek selang-seling',
        inti: 'Bila langkah antar-gambar tidak tetap, bandingkan gambar 1, 3, 5 dan gambar 2, 4 secara terpisah. Bisa jadi ada dua deret.',
      },
      {
        id: 'dfig-orbit',
        title: 'Orbit dan estafet: posisi berpindah tetap',
        inti: 'Di deret orbit, elemen berpindah sejumlah posisi tetap mengelilingi bangun. Beri nomor posisinya 1–8 searah jarum jam dan hitung lompatannya.',
      },
    ],
    jebakan: ['Arah putar terbalik.', 'Langkah dihitung dari gambar yang salah.', 'Dua elemen berputar ke arah berbeda, tetapi hanya satu yang diperiksa.'],
    lab: ['glyph-series', 'orbit', 'regions', 'relay', 'pie', 'strokes-series', 'hair-series', 'spiral-series', 'rings-series', 'grain-series', 'growth-series'],
  },
  {
    topic: 'Matriks Figural',
    materi: 'Penalaran matriks',
    kenali: {
      teks: 'Gambar dalam susunan 2 × 2, 2 × 3, atau 3 × 3 dengan satu kotak kosong. Aturannya berlaku per baris, per kolom, atau keduanya.',
      frasa: ['kotak yang kosong', 'matriks gambar'],
    },
    urutan: ['Baca baris 1 dan 2', 'Cek kolom', 'Terapkan ke kotak kosong', 'Coret opsi per unsur'],
    trik: [
      {
        id: 'mat-baris',
        title: 'Baris dulu, lalu kolom',
        inti: 'Temukan aturan di baris pertama, pastikan di baris kedua, lalu terapkan di baris terakhir. Bila baris tidak membentuk aturan, ulangi per kolom.',
      },
      {
        id: 'mat-sudoku',
        title: 'Sudoku: tiap bentuk sekali per baris',
        inti: 'Banyak matriks 3 × 3 memuat setiap bentuk, warna, atau jumlah tepat sekali di setiap baris dan kolom. Kotak kosong diisi yang belum muncul.',
      },
      {
        id: 'mat-gabung',
        title: 'Gabung atau kurang',
        inti: 'Kotak ketiga bisa berupa gabungan kotak pertama dan kedua, atau hanya garis yang tidak sama. Tumpuk dua gambar di kepala dan bandingkan.',
      },
      {
        id: 'mat-dua',
        title: '2 × 2: kiri-kanan sama dengan atas-bawah',
        inti: 'Di matriks 2 × 2, perubahan dari kotak kiri ke kanan di baris atas sama dengan di baris bawah. Ini analogi gambar dalam bentuk kotak.',
      },
    ],
    jebakan: ['Aturan baris yang tidak berlaku di kolom.', 'Hanya memeriksa bentuk, lupa warna atau letak.'],
    lab: ['glyph-matrix', 'glyph-matrix-2x3', 'glyph-matrix-2x2', 'scene-matrix', 'curve-matrix', 'mixed-matrix', 'curls-matrix'],
  },
];

/** Strategi umum: what holds for every TIU question. Numbers that depend on settings are worked out on the page. */
export const STRATEGI_TIU = {
  lintasan: [
    { title: 'Kilat', teks: 'Jawab soal yang polanya langsung terlihat. Selebihnya tandai ragu-ragu dan lewati.' },
    { title: 'Sedang', teks: 'Kembali ke soal bertanda ragu yang tipenya sedang: perbandingan kuantitatif, gambar, tabel angka.' },
    { title: 'Berat', teks: 'Sisa waktu untuk penalaran analitis, soal cerita, dan analisis data. Tidak ada yang dikosongkan.' },
  ],
  jurus: [
    { title: 'Lihat opsi dulu.', teks: 'Jarak opsi jauh: bulatkan. Rapat: hitung tepat.' },
    { title: 'Angka satuan.', teks: 'Cukup kalikan digit terakhir untuk mencoret opsi.' },
    { title: 'Habis dibagi.', teks: 'Genap, jumlah digit habis dibagi 3 atau 9, berakhiran 0 atau 5.' },
    { title: 'Masukkan opsi.', teks: 'Uji opsi ke soal, mulai dari opsi yang nilainya di tengah.' },
    { title: 'Besaran.', teks: 'Perkirakan puluhan, ratusan, atau ribuan sebelum menghitung.' },
  ],
  batas:
    'Soal sulit sengaja dibuat tahan trik cepat: angka satuan pengecohnya sama, atau opsinya berjarak rapat. Trik membantu mencoret opsi, tetapi jalankan urutan kerja sampai satu opsi tersisa.',
};
