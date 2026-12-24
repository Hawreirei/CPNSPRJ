import type { VideoMateri } from '../domain/video';
import RENDER from './videoRender.json';

/*
 * Video Pembahasan, written by hand per question type and rendered from the sources in video/<slug>/
 * (#175). The measured part (file, length, size, chapters, data fingerprint) comes from videoRender.json,
 * written by scripts/video/manifest.mjs. src/__tests__/video.test.ts checks each entry against the
 * data it shows: the topic exists, chapters fit the video, every sum in the script adds up and the
 * answers match the tricks, and the data has not changed since the video was rendered.
 * Loaded with the page that shows it, like trikTiu.ts.
 */
const R = RENDER as Record<string, Omit<VideoMateri, 'id' | 'subtest' | 'topic' | 'access' | 'poster' | 'captions' | 'naskah'>>;

export const VIDEO_MATERI: VideoMateri[] = [
  {
    id: 'tiu-deret-angka',
    subtest: 'TIU',
    topic: 'Deret Angka',
    access: 'free',
    poster: 'video/tiu-deret-angka.jpg',
    captions: 'video/tanpa-narasi.vtt',
    ...R['tiu-deret-angka'],
    naskah: {
      Hook: ['3, 4, 7, 12, 19, 28, … Suku berikutnya adalah …', 'Pilihan: (A) 37, (B) 39, (C) 41, (D) 38, (E) 46.', 'Target 35 detik.'],
      Kenali: [
        'Ciri soal: deretan bilangan dengan satu atau dua suku kosong.',
        'Ditanya: suku berikutnya, suku yang hilang, atau suku ke-n.',
        'Tipe KILAT: target 35 detik per soal.',
      ],
      'Cara cepat': [
        'Selalu cek dengan urutan yang sama: (1) selisih, tambah atau kurang tetap; (2) rasio, kali atau bagi tetap; (3) selisih tingkat dua, selisihnya membentuk pola; (4) loncat, dua deret selang-seling; (5) Fibonacci atau pangkat, a + b = c atau n² ± c.',
        'Urutan tetap = tidak melompat-lompat menebak.',
        'Contoh 3, 4, 7, 12, 19, 28: selisihnya +1, +3, +5, +7, +9, belum tetap. Rasionya 4 ÷ 3, 7 ÷ 4, …, tidak tetap. Selisih tingkat dua: +2, +2, +2, +2, tetap.',
        'Selisih berikutnya 9 + 2 = 11, jadi 28 + 11 = 39. Sekitar 20 detik.',
      ],
      'Trik lain': [
        'Dua deret: 7 suku atau lebih, atau naik-turun? Pisahkan suku ganjil dan suku genap.',
        '2, 10, 4, 15, 8, 20, …: suku ganjil 2, 4, 8 (dikali 2), suku genap 10, 15, 20 (ditambah 5). Suku ke-7 ikut deret ganjil: 8 × 2 = 16.',
        'Naik cepat: melonjak? Cek rasio, misalnya 2, 6, 18, 54 (dikali 3). Dekat bilangan kuadrat? Cek n² ± c.',
        '2, 5, 10, 17, 26 sama dengan n² + 1, jadi suku ke-6: 6² + 1 = 37.',
      ],
      Jebakan: [
        'Pola yang cocok di 3 suku pertama belum tentu benar. Uji polanya sampai suku terakhir yang diketahui.',
        'Contoh pengecoh di soal tadi: 37 = 28 + 9 salah, karena selisihnya lupa dinaikkan. Yang benar 39 = 28 + 11.',
        'Lupa cek selisih tingkat dua sebelum menyerah.',
      ],
      Penutup: ['Target paling lama 35 detik. Latihan berikutnya: Drill Kilat Deret Angka.'],
    },
  },
  {
    id: 'tiu-silogisme',
    subtest: 'TIU',
    topic: 'Silogisme',
    access: 'free',
    poster: 'video/tiu-silogisme.jpg',
    captions: 'video/tanpa-narasi.vtt',
    ...R['tiu-silogisme'],
    naskah: {
      Hook: [
        'Semua pegawai yang lulus pelatihan mendapat sertifikat. Sebagian pegawai baru lulus pelatihan. Kesimpulan yang tepat adalah …',
        'Pilihan: (A) Semua pegawai baru mendapat sertifikat. (B) Sebagian pegawai yang mendapat sertifikat bukan pegawai baru. (C) Semua yang mendapat sertifikat lulus pelatihan. (D) Sebagian pegawai baru mendapat sertifikat. (E) Sebagian pegawai baru tidak mendapat sertifikat.',
        'Target 35 detik.',
      ],
      Kenali: [
        'Ciri soal: 2 atau 3 pernyataan dengan semua, sebagian, atau tidak ada.',
        'Ditanya: kesimpulan yang tepat.',
        'Yang dinilai hubungannya, bukan isinya di dunia nyata.',
        'Tipe KILAT: target 35 detik per soal.',
      ],
      'Cara cepat': [
        'Selalu kerjakan dengan urutan yang sama: (1) ubah ke huruf, tulis tiap premis sebagai huruf; (2) cari suku tengah, suku yang sama di kedua premis; (3) pakai aturan sebagian dan negatif; (4) coret opsi yang lebih luas dari premis.',
        'Urutan tetap = tidak menimbang mana yang terasa benar.',
        'Contoh: L = lulus pelatihan, S = mendapat sertifikat, B = pegawai baru. Semua L adalah S: lingkaran L di dalam lingkaran S. Sebagian B adalah L: lingkaran B beririsan dengan L.',
        'Irisan B dan L pasti di dalam S, jadi sebagian B adalah S. Jawabannya opsi D: sebagian pegawai baru mendapat sertifikat. Sekitar 15 detik.',
      ],
      'Trik lain': [
        'Premis sebagian, kesimpulan sebagian: opsi "semua …" langsung dicoret.',
        'Premis negatif, kesimpulan negatif. Semua peserta seleksi memiliki NIK. Dina tidak memiliki NIK. Dina di luar lingkaran NIK, berarti di luar lingkaran peserta: Dina bukan peserta seleksi.',
        'Dua premis sebagian: tidak ada kesimpulan pasti. Sebagian guru suka membaca. Sebagian yang suka membaca adalah penulis. Guru dan penulis bisa bersinggungan, bisa tidak, jadi jawabannya tidak dapat disimpulkan.',
      ],
      Jebakan: [
        'Membalik arah: semua kucing adalah hewan, tetapi itu tidak berarti semua hewan adalah kucing.',
        'Menyangkal yang depan: dari "semua A adalah B" dan "Budi bukan A" belum tentu Budi bukan B.',
        'Memilih opsi yang benar di dunia nyata tetapi tidak mengikuti premis.',
      ],
      Penutup: ['Target paling lama 35 detik. Latihan berikutnya: Drill Kilat Silogisme.'],
    },
  },
  {
    id: 'tiu-penalaran-induktif',
    subtest: 'TIU',
    topic: 'Penalaran Induktif',
    access: 'free',
    poster: 'video/tiu-penalaran-induktif.jpg',
    captions: 'video/tanpa-narasi.vtt',
    ...R['tiu-penalaran-induktif'],
    naskah: {
      Hook: [
        'Di tiga kecamatan, layanan KTP yang membuka pendaftaran daring mencatat antrean lebih pendek. Di dua kecamatan lain yang hanya melayani secara langsung, antrean tetap panjang. Jumlah petugas di kelima kecamatan itu sama. Kesimpulan yang paling mungkin adalah …',
        'Pilihan: (A) Antrean di semua layanan publik akan hilang dengan pendaftaran daring. (B) Jumlah petugas menjadi penyebab utama panjangnya antrean. (C) Pendaftaran daring membantu memperpendek antrean layanan KTP. (D) Warga di dua kecamatan lain belum terbiasa memakai internet. (E) Layanan langsung perlu dihapus di kecamatan yang antreannya panjang.',
        'Target 70 detik.',
      ],
      Kenali: [
        'Ciri soal: beberapa fakta khusus yang sejenis, misalnya data atau kejadian.',
        'Ditanya: kesimpulan atau dugaan sebab yang paling mungkin.',
        'Kata kunci: "berdasarkan fakta di atas".',
        'Tipe SEDANG: target 70 detik per soal.',
      ],
      'Cara cepat': [
        'Selalu kerjakan dengan urutan yang sama: (1) tandai yang sama, yang muncul di semua fakta; (2) tandai yang beda, pembeda antar kelompok; (3) pilih opsi yang memakai keduanya; (4) coret opsi yang lebih luas dari fakta.',
        'Urutan tetap = hanya pakai fakta di soal.',
        'Contoh sebagai tabel: kecamatan A, B, C memakai pendaftaran daring dan antreannya pendek; D dan E tidak memakai daring dan antreannya panjang; petugas sama di semua kecamatan.',
        'Petugas sama di semua baris, jadi bukan penyebab. Daring hadir setiap kali antrean pendek, jadi daring memperpendek antrean. Jawabannya opsi C: pendaftaran daring membantu memperpendek antrean layanan KTP. Sekitar 25 detik.',
      ],
      'Trik lain': [
        'Unsur yang sama di semua fakta = kunci. Desa 1, 2, dan 3: posyandu aktif, gizi buruk menurun. Unsur yang sama: posyandu aktif dan gizi buruk menurun; kuncinya menghubungkan keduanya. Opsi yang tidak memakai unsur ini hampir pasti pengecoh.',
        'Kesimpulan tidak boleh lebih luas dari fakta. Fakta: tiga sekolah. Coret "seluruh sekolah di provinsi …" (melampaui fakta), "pasti selalu …" (terlalu pasti), dan "perlu, harus …" (saran, bukan kesimpulan). "Di ketiga sekolah itu …" sesuai fakta.',
        'Cakupan kesimpulan = cakupan fakta.',
      ],
      Jebakan: [
        'Benar di dunia nyata, tetapi tidak ada di fakta, misalnya opsi D: warga belum terbiasa memakai internet.',
        'Faktor yang sama dianggap penyebab: petugas sama di kelima kecamatan, jadi bukan penyebab.',
        'Saran tindakan, padahal yang ditanya kesimpulan, misalnya opsi E: layanan langsung "perlu dihapus".',
      ],
      Penutup: ['Target paling lama 70 detik. Latihan berikutnya: Drill Kilat Penalaran Induktif.'],
    },
  },
  {
    id: 'tiu-penalaran-analitis',
    subtest: 'TIU',
    topic: 'Penalaran Analitis',
    access: 'free',
    poster: 'video/tiu-penalaran-analitis.jpg',
    captions: 'video/tanpa-narasi.vtt',
    ...R['tiu-penalaran-analitis'],
    naskah: {
      Hook: [
        'Lima pegawai, P, Q, R, S, dan T, tiba di kantor satu per satu. Q tiba sebelum R. S tiba tepat sesudah P. T tiba paling akhir. Pernyataan yang pasti benar adalah …',
        'Pilihan: (A) Q tiba paling awal. (B) P tiba sebagai orang pertama. (C) S tiba sebelum R. (D) R tiba di urutan genap. (E) Q tiba tepat sebelum R.',
        'Target 120 detik.',
      ],
      Kenali: [
        'Ciri soal: 5 atau 6 orang atau benda dengan beberapa syarat.',
        'Bentuknya urutan, jadwal dalam tabel, atau tempat duduk.',
        'Kata kunci: "tepat sebelum", "tidak bersebelahan".',
        'Ditanya: yang PASTI benar, kadang yang MUNGKIN benar.',
        'Tipe BERAT: target 120 detik per soal.',
      ],
      'Cara cepat': [
        'Selalu kerjakan dengan urutan yang sama: (1) gambar kotak posisi 1 sampai 5; (2) kerjakan dulu syarat yang paling mengikat; (3) tulis semua susunan yang sah, biasanya 2 sampai 4; (4) uji opsi ke semua susunan: pasti berarti benar di semua.',
        'Urutan tetap = tidak menebak susunan.',
        'Contoh: T paling akhir, jadi T di kotak 5. S tepat sesudah P, jadi blok PS. Q sebelum R, jadi Q < R.',
        'Susunan yang sah: P S Q R T, Q P S R T, dan Q R P S T. R ada di urutan 4, 4, dan 2, selalu genap. R di urutan genap: pasti. Jawabannya opsi D: R tiba di urutan genap. Sekitar 60 detik.',
      ],
      'Trik lain': [
        'Tulis syarat sebagai simbol, bukan kalimat: Q sebelum R menjadi Q < R; P tepat sebelum S menjadi PS; A dan B tidak bersebelahan menjadi A ≠ B; T paling akhir menjadi T = 5. Simbol lebih cepat diperiksa.',
        'Meja bundar: kunci satu orang di kursi 1, lalu isi yang lain relatif terhadapnya.',
        'PASTI benar = benar di SEMUA susunan. MUNGKIN benar = benar di satu susunan sudah cukup.',
        'Opsi A, "Q tiba paling awal", salah di susunan pertama (P S Q R T), benar di dua susunan lain. Pasti? Tidak, coret. Mungkin? Ya. Satu susunan salah = bukan pasti. Sekitar 20 detik.',
      ],
      Jebakan: [
        'Opsi yang benar di satu susunan saja itu MUNGKIN benar, bukan PASTI benar: opsi A, B, C, dan E.',
        'Kiri dan kanan di meja bundar dilihat dari sudut pandang pembaca. Yang benar: lihat dari orang yang duduk menghadap ke tengah meja.',
        'Lebih dari 4 menit di satu soal: tandai ragu, lanjut, lalu kembali di lintasan terakhir.',
      ],
      Penutup: ['Target paling lama 120 detik. Latihan berikutnya: Drill Kilat Penalaran Analitis.'],
    },
  },
  {
    id: 'tiu-aritmetika',
    subtest: 'TIU',
    topic: 'Aritmetika',
    access: 'free',
    poster: 'video/tiu-aritmetika.jpg',
    captions: 'video/tanpa-narasi.vtt',
    ...R['tiu-aritmetika'],
    naskah: {
      Hook: ['Hasil dari 16% dari 25 ditambah 12,5% dari 48 adalah …', 'Pilihan: (A) 9, (B) 12, (C) 10, (D) 7, (E) 14.', 'Target 35 detik.'],
      Kenali: [
        'Ciri soal: pecahan, desimal, dan persen tanpa cerita, kadang dengan pangkat dan akar.',
        'Kata kunci: "12,5% dari …", "0,375 × …", "Hasil dari …".',
        'Tipe KILAT: target 35 detik per soal.',
      ],
      'Cara cepat': [
        'Selalu kerjakan dengan urutan yang sama: (1) lihat jarak antaropsi; bila jauh, cukup perkiraan; (2) ubah persen dan desimal ke pecahan, misalnya 12,5% sama dengan 1/8; (3) tukar persen bila lebih mudah: a% dari b sama dengan b% dari a; (4) cek angka satuan dan besaran untuk mencoret opsi yang mustahil.',
        'Urutan tetap = hitung sesedikit mungkin.',
        'Contoh, bagian pertama: 16% dari 25 ditukar menjadi 25% dari 16, yaitu 16 ÷ 4 = 4.',
        'Bagian kedua: 12,5% sama dengan 1/8, jadi 12,5% dari 48 adalah 48 ÷ 8 = 6.',
        'Jumlahnya 4 + 6 = 10. Jawabannya opsi C: 10. Sekitar 15 detik.',
      ],
      'Trik lain': [
        'Hafal pecahan kelipatan 1/8: 12,5% sama dengan 1/8, 37,5% sama dengan 3/8, 62,5% sama dengan 5/8, 87,5% sama dengan 7/8, dan 0,125 juga 1/8.',
        'Jadi 0,375 × 64 menjadi 3/8 × 64, yaitu 64 ÷ 8 × 3 = 24, tanpa perkalian desimal. Sekitar 10 detik, bukan 40 detik dengan perkalian bersusun.',
        'Kali 25 sama dengan kali 100 lalu bagi 4; kali 125 sama dengan kali 1000 lalu bagi 8; bagi 0,125 sama dengan kali 8; bagi 0,25 sama dengan kali 4.',
        'Contoh: 48 × 25 = 4800 ÷ 4 = 1200. Lalu 7 ÷ 0,125 sama dengan 7 × 8 = 56.',
        'Cek angka satuan dan besaran dulu: sering dua atau tiga opsi langsung gugur.',
      ],
      Jebakan: [
        'Naik 20% lalu turun 20% tidak kembali ke awal: 100 menjadi 120, lalu 96. Hasilnya 96%.',
        'Menjumlahkan persen dari bilangan yang berbeda: hitung tiap bagian dulu, 4 dan 6, bukan 16% ditambah 12,5%.',
        'Salah menaruh koma: 0,375 sama dengan 3/8, sedangkan 0,0375 sama dengan 3/80.',
      ],
      Penutup: ['Target paling lama 35 detik. Latihan berikutnya: Drill Kilat Aritmetika.'],
    },
  },
  {
    id: 'tiu-pasangan-bernilai-sama',
    subtest: 'TIU',
    topic: 'Pasangan Bernilai Sama',
    access: 'free',
    poster: 'video/tiu-pasangan-bernilai-sama.jpg',
    captions: 'video/tanpa-narasi.vtt',
    ...R['tiu-pasangan-bernilai-sama'],
    naskah: {
      Hook: [
        'Sebuah aula menyusun 26 baris kursi, masing-masing 36 kursi. Pasangan yang bernilai sama adalah …',
        'Pilihan: (A) 28 × 45 = 35 × 34, (B) 32 × 27 = 36 × 25, (C) 26 × 36 = 24 × 39, (D) 42 × 15 = 18 × 36, (E) 22 × 35 = 14 × 56.',
        'Target 35 detik.',
      ],
      Kenali: [
        'Ciri soal: opsi berupa dua bentuk yang dihubungkan "=" atau "dan".',
        'Ditanya: pasangan mana yang bernilai sama.',
        'Jangan hitung hasil kali penuh dulu.',
        'Tipe KILAT: target 35 detik per soal.',
      ],
      'Cara cepat': [
        'Selalu kerjakan dengan urutan yang sama: (1) cek angka satuan, lalu akar digit, dan coret yang beda; (2) cari faktor prima yang hanya ada di satu ruas, lalu coret; (3) banding silang untuk pembagian; (4) hitung penuh hanya bila tersisa dua opsi.',
        'Urutan tetap = coret dulu, hitung belakangan.',
        'Contoh, angka satuan tiap ruas: A 0 dan 0, B 4 dan 0, C 6 dan 6, D 0 dan 8, E 0 dan 4. B, D, dan E langsung dicoret.',
        'Lalu akar digit: A berakhiran 0 dan 0, tetapi akar digitnya 9 dan 2, jadi A dicoret. Di C, kedua ruas sama-sama 2³ · 3² · 13: 26 × 36 = 24 × 39 = 936.',
        'Jawabannya opsi C: 26 × 36 = 24 × 39. Sekitar 20 detik.',
      ],
      'Trik lain': [
        'Bila angka satuan semua opsi sama, misalnya berakhiran 0 semua, pakai akar digit: jumlahkan angka-angkanya sampai tinggal satu angka. Contoh: 48 menjadi 4 + 8 = 12, lalu 1 + 2 = 3.',
        'Akar digit hasil kali dihitung dari akar digit faktornya: untuk 48 × 25, akar digitnya 3 dan 7, lalu 3 × 7 = 21, jadi 3.',
        'Contoh, semua berakhiran 0: (A) 36 × 15 dan 24 × 25, akar digit 9 dan 6, coret. (B) 45 × 16 dan 32 × 25, akar digit 9 dan 8, coret. (C) 48 × 25 dan 40 × 30, akar digit 3 dan 3, sisa. (D) 35 × 22 dan 28 × 25, akar digit 5 dan 7, coret. (E) 64 × 15 dan 32 × 35, akar digit 6 dan 4, coret.',
        'Akar digit berbeda = coret. Akar digit sama belum tentu bernilai sama, dan kelipatan 9 selalu berakar digit 9. Sekitar 15 detik, bukan 60.',
        'Banding silang: a ÷ b = c ÷ d benar bila a × d = b × c, tanpa pembagian yang tidak habis.',
        'Contoh: 84 ÷ 12 = 42 ÷ 6? Hitung 84 × 6 = 504 dan 12 × 42 = 504. Keduanya 504, jadi sama. Sekitar 15 detik.',
        'Bila pecahan, desimal, dan persen bercampur, ubah semuanya ke desimal dulu.',
        'Contoh: 0,475 + 1/8 menjadi 0,475 + 0,125, yaitu 0,6. Lalu 85% − 1/4 menjadi 0,85 − 0,25, yaitu 0,6. Keduanya 0,6, jadi bernilai sama. Bisa juga semua ke pecahan berpenyebut sama. Sekitar 20 detik.',
      ],
      Jebakan: [
        'Pengecoh yang hanya beda satu faktor prima: angka satuannya bisa sama, seperti opsi A (0 dan 0), tetapi tetap tidak sama.',
        'Akar digit yang sama dianggap bernilai sama: akar digit hanya bisa mencoret. Di soal tadi, B, C, dan D semuanya berakar digit 9.',
        'Menyamakan 30% + 7/25 dengan 0,6: ubah ke desimal dulu, 0,30 + 0,28, hasilnya 0,58.',
      ],
      Penutup: ['Target paling lama 35 detik. Latihan berikutnya: Drill Kilat Pasangan Bernilai Sama.'],
    },
  },
  {
    id: 'tiu-nilai-paling-mendekati',
    subtest: 'TIU',
    topic: 'Nilai Paling Mendekati',
    access: 'free',
    poster: 'video/tiu-nilai-paling-mendekati.jpg',
    captions: 'video/tanpa-narasi.vtt',
    ...R['tiu-nilai-paling-mendekati'],
    naskah: {
      Hook: ['Nilai yang paling mendekati 717 × 32 per 38 adalah …', 'Pilihan: (A) 500, (B) 600, (C) 700, (D) 800, (E) 900.', 'Target 35 detik.'],
      Kenali: [
        'Ciri soal: pecahan a × b per c yang tidak habis dibagi.',
        'Ditanya: nilai yang paling mendekati.',
        'Opsinya biasanya kelipatan 100 atau 10.',
        'Tipe KILAT: target 35 detik per soal.',
      ],
      'Cara cepat': [
        'Selalu kerjakan dengan urutan yang sama: (1) lihat jarak antaropsi; bila berjarak 100, boleh kasar; (2) bulatkan ke kelipatan penyebut supaya pembagian hilang; (3) sederhanakan dulu dengan mencoret faktor yang sama; (4) pilih opsi terdekat, bukan nilai tepat.',
        'Urutan tetap = bulatkan, jangan hitung tepat.',
        'Contoh: 717 × 32 per 38. Opsi berjarak 100, jadi boleh kasar. Kelipatan 38 terdekat dari 717 adalah 722, karena 38 × 19 = 722.',
        'Jadi hasilnya kira-kira 722 ÷ 38 × 32 = 19 × 32 = 608.',
        'Di garis bilangan, 608 paling dekat ke 600. Jawabannya opsi B: 600; nilai tepatnya sekitar 603,8. Sekitar 15 detik, bukan 75.',
      ],
      'Trik lain': [
        'Sederhanakan dulu: coret faktor yang sama dari atas dan bawah; sering hasilnya bulat.',
        'Contoh: 309 × 24 per 9. 24 dan 9 dibagi 3 menjadi 309 × 8 per 3. Lalu 309 dibagi 3 menjadi 103 × 8 = 824, paling dekat 800. Sekitar 15 detik.',
        'Jarak opsi: bila opsi berjarak 100 dan hasilnya sekitar 600, galat sampai 5% masih aman. Makin jauh jarak opsi, makin kasar pembulatan yang boleh dipakai.',
        'Bila dua bilangan perlu dibulatkan, bulatkan berlawanan arah: 47 × 53 menjadi 50 × 50 = 2500, padahal 47 × 53 = 2491. Bila keduanya ke atas, 50 × 60 = 3000, meleset. Satu ke atas, satu ke bawah: galatnya saling menutup.',
      ],
      Jebakan: [
        'Membulatkan semua bilangan ke atas sehingga meleset satu opsi: 3000, padahal sekitar 2500.',
        'Menghitung tepat sampai desimal: tidak perlu, opsinya kelipatan 100. Nilai 603,8 cukup dibaca sekitar 600.',
      ],
      Penutup: ['Target paling lama 35 detik. Latihan berikutnya: Drill Kilat Nilai Paling Mendekati.'],
    },
  },
  {
    id: 'tiu-selisih-kuadrat',
    subtest: 'TIU',
    topic: 'Selisih Kuadrat & Aljabar',
    access: 'free',
    poster: 'video/tiu-selisih-kuadrat.jpg',
    captions: 'video/tanpa-narasi.vtt',
    ...R['tiu-selisih-kuadrat'],
    naskah: {
      Hook: ['Nilai dari 1007² - 993² adalah …', 'Pilihan: (A) 196, (B) 2.000, (C) 14.000, (D) 28.000, (E) 56.000.', 'Target 35 detik.'],
      Kenali: [
        'Ciri soal: angka besar yang tidak mungkin dihitung langsung.',
        'Bentuknya kuadrat dikurangi kuadrat, a² - b², atau kuadrat dikurangi hasil kali dua tetangganya.',
        'Tipe KILAT: target 35 detik per soal.',
      ],
      'Cara cepat': [
        'Selalu kerjakan dengan urutan yang sama: (1) kenali bentuk aljabarnya; (2) ganti angka dengan huruf, di sini a adalah 1007 dan b adalah 993; (3) pakai rumus a² - b² sama dengan (a + b)(a - b); (4) hitung angka kecil yang tersisa.',
        'Urutan tetap: jangan kuadratkan angka besar.',
        'Contoh: 1007 + 993 = 2000, dan 1007 - 993 = 14.',
        'Lalu 2000 × 14 = 28000. Jadi 1007² - 993² = 28000: opsi D, 28.000.',
        'Opsi A, 196, adalah (1007 - 993)², jebakan yang khas. Sekitar 10 detik, bukan 120.',
      ],
      'Trik lain': [
        'Dua tetangga: a² - (a - 1)(a + 1) selalu bernilai 1, sebab (a - 1)(a + 1) sama dengan a² - 1.',
        'Contoh: 65432² - 65431 × 65433 = 1, berapa pun a-nya. Sekitar 5 detik, bukan 240.',
        'Varian: a² - (a - 2)(a + 2) selalu bernilai 4.',
        'Kuadrat bilangan berakhiran 5: untuk n5, kalikan n × (n + 1), lalu tulis 25 di belakangnya.',
        'Contoh: 105², n adalah 10, 10 × 11 = 110, jadi 105² = 11025. Lalu 65², n adalah 6, 6 × 7 = 42, jadi 65² = 4225. Sekitar 5 detik.',
      ],
      Jebakan: [
        'Mulai mengalikan angka lima digit: tanda soal ini punya bentuk aljabar, cari a² - b².',
        '(a - b)² dikira sama dengan a² - b²: (1007 - 993)² adalah 196, opsi A yang keliru.',
      ],
      Penutup: ['Target paling lama 35 detik. Latihan berikutnya: Drill Kilat Selisih Kuadrat & Aljabar.'],
    },
  },
  {
    id: 'tiu-tabel-angka',
    subtest: 'TIU',
    topic: 'Tabel Angka',
    access: 'free',
    poster: 'video/tiu-tabel-angka.jpg',
    captions: 'video/tanpa-narasi.vtt',
    ...R['tiu-tabel-angka'],
    naskah: {
      Hook: [
        'Tabel 3 × 3: baris 1 berisi 2, 3, 7; baris 2 berisi 4, 5, 21; baris 3 berisi 6, 7, dan tanda tanya. Bilangan yang tepat untuk mengisi tanda tanya adalah …',
        'Pilihan: (A) 15, (B) 19, (C) 43, (D) 44, (E) 49.',
        'Target 70 detik.',
      ],
      Kenali: [
        'Ciri soal: tabel 3 × 3 dengan satu sel kosong.',
        'Setiap baris (atau kolom) mengubah dua angka menjadi angka ketiga dengan rumus yang sama.',
        'Tipe SEDANG: target 70 detik per soal.',
      ],
      'Cara cepat': [
        'Selalu kerjakan dengan urutan yang sama: (1) uji rumus di baris 1; (2) pastikan di baris 2; (3) baru pakai di baris 3; (4) bila tidak ada rumus yang cocok di dua baris, coba kolom.',
        'Cocok di satu baris belum berarti rumusnya benar.',
        'Baris 1, dari 2 dan 3 menjadi 7: tiga rumus cocok, yaitu 2 × 3 + 1 = 7, 2 + 3 + 2 = 7, dan 2 × 2 + 3 = 7.',
        'Baris 2, dari 4 dan 5 menjadi 21: tinggal satu, 4 × 5 + 1 = 21. Dua rumus lain gagal: 4 + 5 + 2 = 11 dan 4 × 2 + 5 = 13.',
        'Rumusnya a × b + 1. Baris 3: 6 × 7 + 1 = 43, opsi C. Pengecoh 15 dan 19 adalah hasil rumus yang hanya cocok di baris 1. Sekitar 25 detik.',
      ],
      'Trik lain': [
        'Urutan rumus yang dicoba: a + b, a × b, a × b ± k, a² ± b, lalu (a + b) × k.',
        'Di baris 1: 2 + 3 = 5 dan 2 × 3 = 6 tidak cocok; 2 × 3 + 1 = 7 dan 2² + 3 = 7 cocok; (a + b) × k memberi kelipatan 5, bukan 7.',
        'Bila angka ketiga jauh lebih besar dari kedua angka, seperti 6 dan 7 menjadi 43, mulai dari perkalian atau kuadrat.',
        'Baris gagal: coba kolom. Tabel 2, 4, 6; 3, 5, 7; 7, 21, tanda tanya: dari 2 dan 4 menjadi 6, lalu dari 3 dan 5 menjadi 7, tidak ada satu rumus yang cocok di kedua baris.',
        'Per kolom: dari 2 dan 3 menjadi 7, dari 4 dan 5 menjadi 21, rumusnya a × b + 1. Kolom 3: 6 × 7 + 1 = 43. Langkahnya sama, hanya per kolom.',
      ],
      Jebakan: [
        'Rumus yang hanya cocok di baris pertama: a × 2 + b cocok di baris 1, 2 × 2 + 3 = 7, tetapi di baris 2 hasilnya 4 × 2 + 5 = 13, bukan 21.',
        'Mengira tabel dibaca per baris, padahal per kolom: bila tidak ada rumus yang cocok di dua baris, coba kolom.',
      ],
      Penutup: ['Target paling lama 70 detik. Latihan berikutnya: Drill Kilat Tabel Angka.'],
    },
  },
  {
    id: 'tiu-perbandingan-kuantitatif',
    subtest: 'TIU',
    topic: 'Perbandingan Kuantitatif',
    access: 'free',
    poster: 'video/tiu-perbandingan-kuantitatif.jpg',
    captions: 'video/tanpa-narasi.vtt',
    ...R['tiu-perbandingan-kuantitatif'],
    naskah: {
      Hook: [
        'Diketahui P = 3/7 dan Q = 4/9. Hubungan P dan Q yang tepat adalah …',
        'Pilihan: (A) P > Q, (B) P < Q, (C) P = Q, (D) hubungan P dan Q tidak dapat ditentukan, (E) P = 2Q.',
        'Target 70 detik.',
      ],
      Kenali: [
        'Ciri soal: dua besaran P dan Q dengan opsi baku: P > Q, P < Q, P = Q, atau tidak dapat ditentukan.',
        'Atau soal kecukupan data dengan pernyataan (1) dan (2).',
        'Tipe SEDANG: target 70 detik per soal.',
      ],
      'Cara cepat': [
        'Selalu kerjakan dengan urutan yang sama: (1) tentukan yang dibandingkan; (2) hitung P - Q atau P/Q saja, bukan nilai lengkapnya; (3) bila ada variabel, uji tiga nilai; (4) pilih relasinya.',
        'Yang ditanya hanya mana yang lebih besar.',
        'Contoh, banding silang 3/7 dengan 4/9: 3 × 9 = 27 untuk P, dan 4 × 7 = 28 untuk Q.',
        'Karena 27 < 28, P < Q: opsi B. Penyebutnya harus positif.',
        'Tidak perlu menyamakan penyebut menjadi 27/63 dan 28/63. Sekitar 10 detik, bukan 40.',
      ],
      'Trik lain': [
        'Hitung selisihnya saja: coret bagian yang sama di P dan Q, lalu bandingkan sisanya.',
        'Contoh: P adalah 25% dari 80, Q adalah 80% dari 25. Persennya ditukar, sebab 25 × 80 sama dengan 80 × 25, jadi keduanya 20 dan P = Q. Sekitar 10 detik.',
        'Ada variabel: uji tiga nilai, yaitu x besar, x nol atau negatif, dan x pecahan. Contoh P = x² dan Q = x.',
        'Untuk x = 2: P adalah 4 dan Q adalah 2, jadi P > Q. Untuk x nol: keduanya 0. Untuk x = 1/2: P adalah 1/4, Q adalah 1/2, jadi P < Q. Hubungannya berubah, jadi tidak dapat ditentukan.',
        'Kecukupan data: jangan hitung jawabannya. Nilai pernyataan (1) sendiri, lalu (2) sendiri, baru keduanya bersama; cukup tahu apakah jawabannya bisa dihitung.',
      ],
      Jebakan: [
        'Menyimpulkan dari satu nilai uji: x = 2 saja memberi P > Q, padahal x = 1/2 memberi P < Q.',
        'Membandingkan pembilang saja atau penyebut saja: 3 < 4 dan 7 < 9 belum menjawab apa pun.',
        'Di soal kecukupan data, menghitung sampai tuntas padahal cukup tahu apakah bisa dihitung.',
      ],
      Penutup: ['Target paling lama 70 detik. Latihan berikutnya: Drill Kilat Perbandingan Kuantitatif.'],
    },
  },
  {
    id: 'tiu-soal-cerita',
    subtest: 'TIU',
    topic: 'Soal Cerita',
    access: 'free',
    poster: 'video/tiu-soal-cerita.jpg',
    captions: 'video/tanpa-narasi.vtt',
    ...R['tiu-soal-cerita'],
    naskah: {
      Hook: [
        'Harga sebuah printer Rp2.500.000. Toko memberi diskon 20%, lalu diskon tambahan 10% dari harga setelah diskon pertama. Harga yang dibayar adalah …',
        'Pilihan: (A) Rp1.750.000, (B) Rp2.000.000, (C) Rp1.825.000, (D) Rp1.700.000, (E) Rp1.800.000.',
        'Target 120 detik.',
      ],
      Kenali: [
        'Ciri soal: cerita dengan harga, diskon, untung rugi, pekerja dan hari.',
        'Atau pilihan paket: mana yang paling hemat.',
        'Ditanya satu angka atau satu pilihan.',
        'Tipe BERAT: target 120 detik per soal.',
      ],
      'Cara cepat': [
        'Selalu kerjakan dengan urutan yang sama: (1) tulis yang diketahui sebagai angka; (2) kenali jenisnya, di sini diskon bertingkat; (3) pakai rumus singkatnya; (4) cocokkan atau masukkan opsi.',
        'Diskon bertingkat dikalikan, bukan dijumlahkan.',
        'Diskon 20% berarti membayar 0,8 dari harga, lalu diskon 10% berarti membayar 0,9 dari sisanya. 0,8 kali 0,9 menjadi 0,72, jadi potongannya 28%, bukan 30%.',
        'Harga yang dibayar: 2.500.000 kali 0,72 menjadi 1.800.000, opsi E: Rp1.800.000.',
        'Opsi A, Rp1.750.000, menjumlahkan kedua diskon menjadi 30%: jebakan. Sekitar 15 detik, bukan 50.',
      ],
      'Trik lain': [
        'Untung dan rugi: persennya selalu dihitung dari harga beli. Untung 25% berarti harga jual 1,25 kali harga beli.',
        'Contoh: dijual 150.000 dengan untung 25%. Harga beli adalah 150.000 dibagi 1,25, yaitu 120.000. Mengurangi 25% dari harga jual memberi 112.500: keliru. Sekitar 15 detik.',
        'Berbalik nilai: bila pekerja bertambah, waktu berkurang, dan orang × hari tetap. 12 orang 15 hari, lalu 18 orang: 12 × 15 / 18, yaitu 12 × 15 = 180, lalu 180 ÷ 18 = 10 hari. Sekitar 10 detik.',
        'Paling hemat: hitung harga per unit tiap paket, per lembar, per kilogram, atau per bulan, lalu sesuaikan dengan kebutuhan. Sisa yang terbuang ikut dihitung.',
        'Bila menyusun persamaan terasa lama, masukkan opsi ke cerita, mulai dari opsi yang di tengah. Dari hasilnya terlihat harus naik atau turun.',
      ],
      Jebakan: [
        'Menjumlahkan persen diskon: 20% dan 10% dijumlah menjadi 30%, opsi A, padahal potongannya 28%.',
        'Menghitung persen untung dari harga jual: 150.000 dikurangi 25% memberi 112.500, bukan 120.000.',
        'Menganggap pekerja dan hari berbanding lurus: 18 orang butuh 10 hari, bukan 22,5 hari.',
      ],
      Penutup: ['Target paling lama 120 detik. Latihan berikutnya: Drill Kilat Soal Cerita.'],
    },
  },
  {
    id: 'tiu-pekerjaan-kran',
    subtest: 'TIU',
    topic: 'Pekerjaan & Kran',
    access: 'free',
    poster: 'video/tiu-pekerjaan-kran.jpg',
    captions: 'video/tanpa-narasi.vtt',
    ...R['tiu-pekerjaan-kran'],
    naskah: {
      Hook: [
        'Kran A dapat mengisi penuh sebuah bak dalam 4 jam, sedangkan saluran B dapat mengosongkan bak penuh dalam 6 jam. Bak mula-mula kosong, lalu A dan B dibuka bersamaan. Bak akan penuh setelah … jam.',
        'Pilihan: (A) 2,4, (B) 5, (C) 10, (D) 12, (E) 24.',
        'Target 70 detik.',
      ],
      Kenali: [
        'Ciri soal: dua orang atau dua kran mengerjakan satu pekerjaan.',
        'Bersama, bergantian, atau satu mengisi dan satu membuang.',
        'Tipe SEDANG: target 70 detik per soal.',
      ],
      'Cara cepat': [
        'Selalu kerjakan dengan urutan yang sama: (1) misalkan total pekerjaan sama dengan KPK waktunya; (2) hitung bagian per jam tiap pihak; (3) jumlahkan, dan saluran buang dikurangkan; (4) bagi total dengan laju gabungan.',
        'KPK membuat semua laju menjadi bilangan bulat.',
        'Contoh: misalkan bak 12 bagian, KPK 4 dan 6. A mengisi 12 ÷ 4 = 3 bagian per jam, B membuang 12 ÷ 6 = 2 bagian per jam.',
        'Bersih 3 - 2 = 1 bagian per jam, jadi 12 ÷ 1 = 12 jam: opsi D.',
        'Opsi A, 2,4, menjumlahkan laju buang: 3 + 2 = 5, lalu 12 ÷ 5 menjadi 2,4. Sekitar 15 detik.',
      ],
      'Trik lain': [
        'Total pekerjaan sama dengan KPK waktu: A 6 jam, B 3 jam, bersama. Daripada menjumlahkan pecahan seperenam dan sepertiga, misalkan pekerjaannya 6 bagian.',
        'A 1 bagian dan B 2 bagian per jam, bersama 3 bagian per jam, jadi 6 ÷ 3 = 2 jam. Sekitar 15 detik, bukan 40.',
        'Rumus dua pihak bersama: a × b ÷ (a + b). Contoh 6 × 3 / (6 + 3), yaitu 18 ÷ 9 = 2 jam. Sekitar 10 detik.',
        'Bergantian: hitung per siklus. A 4 jam dan B 6 jam, bergantian per jam mulai A. KPK 12: A 3 dan B 2 bagian per jam; satu siklus 2 jam berisi 5 bagian.',
        'Dua siklus: 2 × (3 + 2) = 10 bagian dalam 4 jam. Sisa 2 bagian dikerjakan A dalam 2/3 jam. Total 4 jam 40 menit; dalam menit, 4 × 60 + 40 = 280.',
      ],
      Jebakan: [
        'Merata-ratakan waktu: 6 dan 3 jam menjadi 4,5 jam, padahal bersama 2 jam.',
        'Menjumlahkan laju saluran buang, bukan mengurangkannya: hasilnya 2,4 jam, opsi A yang keliru.',
      ],
      Penutup: ['Target paling lama 70 detik. Latihan berikutnya: Drill Kilat Pekerjaan & Kran.'],
    },
  },
];

/** The video of a question type, if it has one. */
export const videoFor = (subtest: string, topic: string) => VIDEO_MATERI.find((v) => v.subtest === subtest && v.topic === topic);
