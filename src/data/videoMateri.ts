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
];

/** The video of a question type, if it has one. */
export const videoFor = (subtest: string, topic: string) => VIDEO_MATERI.find((v) => v.subtest === subtest && v.topic === topic);
