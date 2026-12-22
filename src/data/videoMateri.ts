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
      Hook: ['3, 4, 7, 12, 19, 28, … Suku berikutnya adalah …', 'Target 35 detik.'],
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
];

/** The video of a question type, if it has one. */
export const videoFor = (subtest: string, topic: string) => VIDEO_MATERI.find((v) => v.subtest === subtest && v.topic === topic);
