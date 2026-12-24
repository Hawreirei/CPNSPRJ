/** Subtitle per adegan: tiap frasa berisi [kata, detik mulai diucapkan] sejak awal berkas suaranya. */
export type Frasa = [kata: string, mulai: number][];
export const NASKAH: Record<number, Frasa[]> = {
  '1': [
    [
      ['SKD', 0.14],
      ['punya', 0.54],
      ['tiga', 0.86],
      ['ambang', 1.24],
      ['batas.', 1.5],
    ],
    [
      ['Satu', 2.32],
      ['saja', 2.6],
      ['tidak', 2.94],
      ['tercapai,', 3.14],
    ],
    [
      ['kamu', 4.04],
      ['belum', 4.3],
      ['lulus.', 4.52],
    ],
  ],
  '2': [
    [
      ['Latih', 0.14],
      ['ketiganya', 0.42],
      ['di', 0.86],
      ['SKORIN.', 0.96],
    ],
    [
      ['Satu', 1.66],
      ['web,', 1.98],
      ['semua', 2.48],
      ['latihan.', 2.86],
    ],
  ],
  '3': [
    [
      ['Mulai', 0.215],
      ['dari', 0.495],
      ['trial', 0.715],
      ['gratis', 0.995],
      ['2', 1.395],
      ['hari.', 1.595],
    ],
    [
      ['Begitu', 2.255],
      ['masuk,', 2.555],
    ],
    [
      ['2', 3.175],
      ['set', 3.395],
      ['tryout', 3.575],
      ['langsung', 4.055],
      ['siap,', 4.435],
    ],
    [
      ['masing-masing', 4.935],
      ['110', 5.575],
      ['soal.', 6.255],
    ],
  ],
  '4': [
    [
      ['Kerjakan', 0.025],
      ['seperti', 0.525],
      ['ujian', 0.865],
      ['CAT,', 1.205],
    ],
    [
      ['lengkap', 1.985],
      ['dengan', 2.265],
      ['timer,', 2.545],
    ],
    [
      ['grid', 3.245],
      ['nomor,', 3.465],
      ['dan', 3.965],
      ['tanda', 4.185],
      ['ragu-ragu.', 4.485],
    ],
  ],
  '5': [
    [
      ['Begitu', 0.06],
      ['selesai,', 0.38],
      ['skormu', 1.1],
      ['dibandingkan', 1.5],
    ],
    [
      ['dengan', 2.06],
      ['ambang', 2.38],
      ['batas', 2.7],
      ['tiap', 3.08],
      ['sub-tes.', 3.34],
    ],
    [
      ['Topik', 4.14],
      ['lemah', 4.44],
      ['dan', 4.82],
      ['waktu', 5.02],
      ['per', 5.32],
      ['soal', 5.32],
    ],
    [
      ['ikut', 5.9],
      ['terlihat.', 6.16],
    ],
  ],
  '6': [
    [
      ['Ketuk', 0.06],
      ['nomor', 0.34],
      ['yang', 0.58],
      ['salah', 0.72],
    ],
    [
      ['untuk', 1.18],
      ['membuka', 1.4],
      ['pembahasannya.', 1.82],
    ],
    [
      ['Masih', 2.98],
      ['bingung?', 3.22],
    ],
    [
      ['Tanya', 3.92],
      ['AI', 4.28],
      ['soal', 4.579],
      ['itu', 4.82],
      ['juga.', 5.02],
    ],
  ],
  '7': [
    [
      ['Soal', 0.145],
      ['yang', 0.405],
      ['salah', 0.545],
      ['masuk', 1.005],
      ['Buku', 1.365],
      ['Kesalahan', 1.605],
    ],
    [
      ['dan', 2.365],
      ['muncul', 2.525],
      ['lagi', 2.825],
      ['sesuai', 3.185],
      ['jadwal.', 3.605],
    ],
    [
      ['Progres,', 4.425],
      ['target', 5.165],
      ['harian,', 5.505],
    ],
    [
      ['dan', 6.025],
      ['streak-mu', 6.205],
      ['ikut', 6.845],
      ['tercatat.', 7.065],
    ],
  ],
  '8': [
    [
      ['Untuk', 0.08],
      ['TWK', 0.42],
      ['dan', 0.96],
      ['TKP,', 1.14],
    ],
    [
      ['ada', 1.98],
      ['kisi-kisi', 2.16],
      ['terbaru,', 2.64],
    ],
    [
      ['kartu', 3.44],
      ['hafalan,', 3.74],
    ],
    [
      ['dan', 4.38],
      ['pola', 4.64],
      ['jawaban.', 4.94],
    ],
  ],
  '9': [
    [
      ['Untuk', 0.065],
      ['TIU,', 0.365],
      ['ada', 1.105],
      ['kamus', 1.265],
      ['rumus,', 1.585],
    ],
    [
      ['61', 2.245],
      ['trik', 2.905],
      ['cepat,', 3.085],
      ['Drill', 3.765],
      ['Kilat,', 4.025],
    ],
    [
      ['dan', 4.505],
      ['Lab', 4.745],
      ['Pola', 4.965],
      ['untuk', 5.285],
      ['soal', 5.565],
      ['gambar.', 5.845],
    ],
  ],
  '12': [
    [
      ['Setelah', 0.125],
      ['2', 0.485],
      ['hari,', 0.705],
    ],
    [
      ['akses', 1.525],
      ['trial', 1.845],
      ['berakhir.', 2.185],
    ],
    [
      ['Dengan', 3.065],
      ['berlangganan,', 3.285],
    ],
    [
      ['semuanya', 4.085],
      ['terbuka', 4.645],
      ['lagi,', 5.005],
    ],
    [
      ['ditambah', 5.525],
      ['19', 6.105],
      ['Tryout', 6.865],
      ['Premium.', 7.245],
    ],
  ],
  '13': [
    [
      ['Totalnya', 0.04],
      ['21', 0.62],
      ['set,', 1.34],
    ],
    [
      ['lebih', 1.84],
      ['dari', 2.24],
      ['2.300', 2.54],
      ['soal.', 3.48],
    ],
  ],
  '15': [
    [
      ['Rp60.000', 0.1],
      ['untuk', 1.22],
      ['30', 1.52],
      ['hari,', 2.0],
    ],
    [
      ['tanpa', 2.5],
      ['perpanjangan', 2.84],
      ['otomatis.', 3.34],
    ],
    [
      ['Atau', 4.34],
      ['Rp99.000,', 4.78],
    ],
    [
      ['sekali', 6.22],
      ['bayar,', 6.58],
      ['selamanya.', 7.12],
    ],
  ],
  '16': [
    [
      ['Coba', 0.1],
      ['dulu', 0.34],
      ['gratis', 0.56],
    ],
    [
      ['di', 1.36],
      ['skorin.pages.dev', 1.5],
    ],
  ],
};
