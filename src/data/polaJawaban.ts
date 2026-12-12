import type { OptionLabel } from '../domain/types';

/*
 * Pola Jawaban TWK & TKP: for each form of question the newest SKD grid names, what the best answer
 * looks like, the traps, and one worked example. Written by hand for this app, not official BKN
 * material. TWK examples have one right option; TKP examples score every option 1 to 5, as the exam
 * does. src/__tests__/polaJawaban.test.ts checks both.
 */

export type PolaSubtest = 'TWK' | 'TKP';

export interface PolaOption {
  label: OptionLabel;
  text: string;
  /** TKP only: the option's score, 1 to 5. */
  score?: number;
}

export interface PolaEntry {
  id: string;
  subtest: PolaSubtest;
  /** The app's topic, as in TOPICS. */
  topic: string;
  /** The form of question. */
  title: string;
  /** What the best answer does. */
  ciri: string[];
  /** Options that look right and are not, or score low. */
  jebakan: string[];
  example: {
    question: string;
    options: PolaOption[];
    /** TWK: the right option. TKP: the option scored 5. */
    answer: OptionLabel;
    /** Why, read after the answer is shown. */
    why: string;
  };
}

/** The topics of the page, in the order of the grid, each under its sub-test. */
export const POLA_TOPICS: Record<PolaSubtest, string[]> = {
  TWK: ['Nasionalisme', 'Integritas', 'Bela Negara', 'Bhinneka Tunggal Ika', 'Bahasa Indonesia'],
  TKP: ['Pelayanan Publik', 'Profesionalisme', 'Jejaring Kerja', 'Sosial Budaya', 'Teknologi Informasi & Komunikasi', 'Anti Radikalisme'],
};

/** How each sub-test is scored, said once above its topics. */
export const POLA_SCORING: Record<PolaSubtest, string> = {
  TWK: 'Satu jawaban benar bernilai 5; jawaban lain dan soal yang dikosongkan bernilai 0.',
  TKP: 'Setiap pilihan bernilai 1 sampai 5 dan tidak ada yang bernilai 0. Nilai 5 biasanya pilihan yang paling proaktif dan tuntas menyelesaikan masalah, dalam batas kewenangan dan aturan.',
};

export { polaPath } from '../domain/pola';

export const POLA_JAWABAN: PolaEntry[] = [
  /* ----------------------------------------------------------------- TWK */
  {
    id: 'nas-hoaks-sara',
    subtest: 'TWK',
    topic: 'Nasionalisme',
    title: 'Hoaks dan isu SARA di media sosial',
    ciri: [
      'Memeriksa kebenaran informasi ke sumber resmi sebelum menanggapi.',
      'Tidak ikut menyebarkan, lalu meluruskan dengan santun.',
      'Mengutamakan persatuan di atas kepentingan kelompok.',
    ],
    jebakan: [
      'Meneruskan pesan "supaya waspada": tetap ikut menyebarkan.',
      'Keluar dari grup atau diam: aman, tetapi tidak menjaga persatuan.',
      'Membalas dengan hinaan: memperkeruh suasana.',
    ],
    example: {
      question:
        'Di grup percakapan warga beredar pesan berantai bahwa pendatang dari suku tertentu akan menguasai pasar desa, disertai ajakan memboikot dagangan mereka. Sikap yang paling mencerminkan nasionalisme adalah…',
      options: [
        { label: 'A', text: 'Meneruskan pesan itu ke grup lain agar warga waspada.' },
        { label: 'B', text: 'Keluar dari grup supaya tidak ikut terlibat.' },
        { label: 'C', text: 'Memeriksa kebenarannya ke sumber resmi, lalu mengingatkan anggota grup agar tidak menyebarkan isu SARA yang belum terbukti.' },
        { label: 'D', text: 'Membalas dengan pesan yang menjelekkan pembuat pesan.' },
        { label: 'E', text: 'Menunggu tokoh masyarakat menanggapi lebih dulu.' },
      ],
      answer: 'C',
      why: 'C memeriksa dulu dan menjaga persatuan. A ikut menyebarkan isu SARA, B dan E pasif, D memperkeruh suasana.',
    },
  },
  {
    id: 'nas-produk-data',
    subtest: 'TWK',
    topic: 'Nasionalisme',
    title: 'Produk dalam negeri, UMKM digital, dan kedaulatan data',
    ciri: [
      'Mengutamakan produk dan layanan dalam negeri yang memenuhi standar.',
      'Menjaga data pribadi dan data negara tetap aman, sebaiknya tersimpan di Indonesia.',
      'Tetap terbuka pada kerja sama dengan bangsa lain.',
    ],
    jebakan: ['Alasan ekonomi semata ("lebih murah") tanpa menimbang kepentingan nasional.', 'Menolak semua yang berasal dari luar negeri: itu chauvinisme, bukan nasionalisme.'],
    example: {
      question:
        'Sebuah instansi akan memilih layanan penyimpanan dokumen. Ada layanan buatan dalam negeri yang memenuhi standar keamanan dan menyimpan data di Indonesia, serta layanan luar negeri yang sedikit lebih murah. Pilihan yang paling mencerminkan nasionalisme adalah…',
      options: [
        { label: 'A', text: 'Layanan luar negeri, karena lebih hemat anggaran.' },
        { label: 'B', text: 'Menolak semua layanan digital dan kembali ke arsip kertas.' },
        { label: 'C', text: 'Memakai keduanya agar data tersebar di banyak tempat.' },
        { label: 'D', text: 'Layanan dalam negeri, karena memenuhi standar dan menjaga data tetap di Indonesia.' },
        { label: 'E', text: 'Menyerahkan pilihan kepada penyedia yang menawar paling cepat.' },
      ],
      answer: 'D',
      why: 'D mendukung produk dalam negeri sekaligus menjaga kedaulatan data. A hanya menimbang harga, B menolak kemajuan, C justru membuat data lebih rawan, E melepas tanggung jawab.',
    },
  },
  {
    id: 'int-gratifikasi',
    subtest: 'TWK',
    topic: 'Integritas',
    title: 'Gratifikasi dan konflik kepentingan',
    ciri: [
      'Menolak pemberian yang berhubungan dengan jabatan, dengan santun.',
      'Bila terlanjur diterima, melaporkannya kepada KPK paling lambat 30 hari kerja.',
      'Memisahkan urusan pribadi dari tugas.',
    ],
    jebakan: [
      '"Diberikan saat hari raya" atau "tidak meminta": tetap gratifikasi bila terkait jabatan.',
      'Menerima lalu membagikannya kepada rekan: tidak menghapus pelanggarannya.',
      '"Asal penilaian tetap objektif": konflik kepentingannya sudah terjadi.',
    ],
    example: {
      question: 'Seorang pegawai bagian pengadaan menerima parsel bernilai tinggi dari rekanan yang sedang mengikuti lelang di kantornya. Tindakan yang paling tepat adalah…',
      options: [
        { label: 'A', text: 'Menerimanya karena diberikan saat hari raya.' },
        { label: 'B', text: 'Menolak dengan santun, dan bila sudah terlanjur diterima, melaporkannya kepada KPK melalui unit pengendalian gratifikasi.' },
        { label: 'C', text: 'Menerima lalu membagikannya kepada rekan kerja.' },
        { label: 'D', text: 'Menerima asalkan penilaian lelang tetap objektif.' },
        { label: 'E', text: 'Mengembalikannya dan meminta rekanan memberi dalam bentuk lain.' },
      ],
      answer: 'B',
      why: 'Pemberian dari peserta lelang jelas berhubungan dengan jabatan, jadi harus ditolak atau dilaporkan (UU 20/2001 Pasal 12B dan 12C). Pilihan lain tetap menerima atau mengalihkan pemberian.',
    },
  },
  {
    id: 'int-jujur',
    subtest: 'TWK',
    topic: 'Integritas',
    title: 'Jujur dan konsisten walau tidak diawasi',
    ciri: ['Jujur meski merugikan diri sendiri.', 'Mengakui dan memperbaiki kesalahan.', 'Sama antara kata dan perbuatan, diawasi atau tidak.'],
    jebakan: [
      '"Sudah biasa" atau "semua orang melakukannya": kebiasaan salah tetap salah.',
      'Menutupi kesalahan demi nama baik unit.',
      'Niat baik yang menutupi cara curang, seperti menyumbangkan uang hasil mark-up.',
    ],
    example: {
      question:
        'Saat menyusun laporan perjalanan dinas, Anda menyadari harga tiket pulang lebih murah daripada pagu anggaran. Rekan menyarankan agar dicatat sesuai pagu seperti biasanya. Sikap Anda…',
      options: [
        { label: 'A', text: 'Mengikuti saran rekan karena sudah menjadi kebiasaan.' },
        { label: 'B', text: 'Mencatat sesuai pagu lalu menyumbangkan selisihnya.' },
        { label: 'C', text: 'Menyerahkan keputusan kepada atasan.' },
        { label: 'D', text: 'Tidak mengajukan penggantian biaya sama sekali.' },
        { label: 'E', text: 'Mencatat sesuai biaya sebenarnya dan melampirkan bukti aslinya.' },
      ],
      answer: 'E',
      why: 'E jujur dan sesuai aturan. A dan B tetap memalsukan laporan, C menghindari keputusan yang sudah jelas, D tidak tertib administrasi.',
    },
  },
  {
    id: 'bn-nilai-dasar',
    subtest: 'TWK',
    topic: 'Bela Negara',
    title: 'Nilai dasar bela negara sehari-hari',
    ciri: [
      'Bela negara sesuai profesi: bekerja sebaik-baiknya, taat hukum, menjaga lingkungan.',
      'Lima nilai dasar: cinta tanah air; sadar berbangsa dan bernegara; setia pada Pancasila; rela berkorban; kemampuan awal bela negara (UU 23/2019 Pasal 7 ayat (3)).',
    ],
    jebakan: ['Menyamakan bela negara dengan mengangkat senjata saja.', 'Tindakan yang tampak heroik tetapi di luar hukum.'],
    example: {
      question: 'Contoh sikap "rela berkorban untuk bangsa dan negara" yang paling sesuai bagi seorang ASN adalah…',
      options: [
        { label: 'A', text: 'Bersedia ditempatkan di daerah terpencil untuk memberi layanan publik.' },
        { label: 'B', text: 'Mengikuti latihan militer setiap akhir pekan.' },
        { label: 'C', text: 'Menolak mutasi agar tetap dekat keluarga.' },
        { label: 'D', text: 'Mengkritik kebijakan pemerintah di media sosial.' },
        { label: 'E', text: 'Menyumbang kepada partai politik pilihannya.' },
      ],
      answer: 'A',
      why: 'A mendahulukan kepentingan negara sesuai profesi ASN. B bukan kewajiban ASN, C mendahulukan diri sendiri, D dan E tidak berkaitan dengan pengorbanan untuk negara (E bahkan melanggar netralitas).',
    },
  },
  {
    id: 'bn-nonmiliter',
    subtest: 'TWK',
    topic: 'Bela Negara',
    title: 'Ancaman nonmiliter: siber, narkoba, bencana',
    ciri: ['Bertindak sesuai kewenangan dan segera melapor ke pihak yang berwenang.', 'Mengamankan bukti dan mencegah kerusakan meluas.'],
    jebakan: ['Bertindak sendiri di luar wewenang.', 'Mengumumkan masalah ke publik sebelum ditangani.', 'Membiarkan karena "bukan tugas saya".'],
    example: {
      question: 'Anda mendapati akun media sosial kantor diretas dan mulai menyebarkan propaganda separatis. Tindakan pertama yang paling tepat adalah…',
      options: [
        { label: 'A', text: 'Menghapus akun itu agar unggahannya hilang.' },
        { label: 'B', text: 'Membalas setiap unggahan dengan bantahan.' },
        { label: 'C', text: 'Mengumumkan di akun pribadi bahwa akun kantor diretas.' },
        { label: 'D', text: 'Segera melapor kepada pengelola TI dan atasan agar akun diamankan dan buktinya disimpan.' },
        { label: 'E', text: 'Membiarkannya karena bukan tugas Anda.' },
      ],
      answer: 'D',
      why: 'D menghentikan ancaman lewat jalur yang berwenang dan menjaga bukti. A menghapus bukti, B dan C tidak menghentikan peretasan, E pasif.',
    },
  },
  {
    id: 'bti-toleransi',
    subtest: 'TWK',
    topic: 'Bhinneka Tunggal Ika',
    title: 'Toleransi antarumat beragama',
    ciri: ['Menghormati dan memberi kesempatan beribadah tanpa mencampuri keyakinan.', 'Mencari jalan tengah yang melibatkan semua pihak.'],
    jebakan: ['"Sudah disepakati mayoritas": suara terbanyak tidak boleh menyingkirkan yang lain.', 'Ikut beribadah agama lain: toleransi berlebihan, mencampuri keyakinan.'],
    example: {
      question: 'Panitia lomba 17 Agustus di lingkungan Anda menjadwalkan acara pada Minggu pagi, saat sebagian warga beribadah. Sikap yang paling tepat adalah…',
      options: [
        { label: 'A', text: 'Tetap menjalankan jadwal karena sudah disepakati mayoritas.' },
        { label: 'B', text: 'Meminta warga yang beribadah tidak usah ikut.' },
        { label: 'C', text: 'Mengusulkan agar jadwal digeser ke waktu yang memungkinkan semua warga ikut.' },
        { label: 'D', text: 'Membatalkan seluruh lomba.' },
        { label: 'E', text: 'Ikut beribadah bersama mereka agar kompak.' },
      ],
      answer: 'C',
      why: 'C menghormati ibadah sekaligus menjaga kebersamaan. A dan B menyingkirkan sebagian warga, D berlebihan, E mencampuri keyakinan.',
    },
  },
  {
    id: 'bti-kerja',
    subtest: 'TWK',
    topic: 'Bhinneka Tunggal Ika',
    title: 'Keberagaman di tempat kerja',
    ciri: ['Menilai orang dari kinerja, bukan asal daerah, suku, atau logatnya.', 'Menegur perilaku yang merendahkan dengan cara yang baik.'],
    jebakan: ['Ikut tertawa "agar suasana cair".', 'Meminta yang berbeda menyesuaikan diri, padahal perbedaannya tidak salah.'],
    example: {
      question: 'Rekan baru dari daerah lain sering ditertawakan karena logatnya setiap kali berbicara dalam rapat. Sikap Anda…',
      options: [
        { label: 'A', text: 'Ikut tertawa agar suasana rapat tidak tegang.' },
        { label: 'B', text: 'Menyarankan rekan itu mengubah logatnya.' },
        { label: 'C', text: 'Diam saja karena bukan urusan Anda.' },
        { label: 'D', text: 'Melaporkan semua rekan kepada atasan.' },
        { label: 'E', text: 'Mengingatkan rekan-rekan dengan baik bahwa logat bukan bahan ejekan, dan menanggapi isi pendapatnya.' },
      ],
      answer: 'E',
      why: 'E menghargai perbedaan dan memusatkan perhatian pada isi. A dan B merendahkan, C membiarkan, D berlebihan sebelum ditegur langsung.',
    },
  },
  {
    id: 'bi-ide-pokok',
    subtest: 'TWK',
    topic: 'Bahasa Indonesia',
    title: 'Ide pokok paragraf',
    ciri: [
      'Ada di kalimat utama: di awal (deduktif), di akhir (induktif), atau keduanya.',
      'Bersifat umum; kalimat lain menjelaskan atau memberi contoh.',
      'Kata seperti "jadi", "karena itu", "dengan demikian" sering menandai kalimat utama di akhir.',
    ],
    jebakan: ['Detail atau contoh yang benar menurut bacaan, tetapi bukan inti.', 'Kalimat pertama, padahal paragrafnya induktif.'],
    example: {
      question:
        'Sampah plastik sulit terurai dan mencemari laut. Ikan dan penyu sering memakan serpihannya. Sebagian serpihan itu akhirnya masuk ke tubuh manusia melalui makanan laut. Karena itu, pemakaian plastik sekali pakai perlu segera dikurangi.\n\nIde pokok paragraf tersebut adalah…',
      options: [
        { label: 'A', text: 'Ikan dan penyu memakan serpihan plastik.' },
        { label: 'B', text: 'Plastik sulit terurai di alam.' },
        { label: 'C', text: 'Manusia mengonsumsi makanan laut.' },
        { label: 'D', text: 'Pemakaian plastik sekali pakai perlu segera dikurangi.' },
        { label: 'E', text: 'Laut tercemar oleh sampah.' },
      ],
      answer: 'D',
      why: 'Paragraf induktif: tiga kalimat pertama memberi alasan, kalimat terakhir yang diawali "Karena itu" menyimpulkan. A, B, C, dan E hanya rincian.',
    },
  },
  {
    id: 'bi-simpulan',
    subtest: 'TWK',
    topic: 'Bahasa Indonesia',
    title: 'Simpulan bacaan',
    ciri: ['Didukung seluruh isi bacaan, bukan hanya satu kalimat.', 'Tidak menambah informasi atau pendapat dari luar bacaan.'],
    jebakan: ['Terlalu luas: "selalu", "semua", "menghapus sama sekali".', 'Saran atau opini yang tidak ada di bacaan.'],
    example: {
      question:
        'Sejak layanan perpanjangan SIM daring dibuka, antrean di kantor layanan berkurang hampir separuh. Namun, warga di desa yang sinyalnya lemah masih harus datang langsung.\n\nSimpulan yang tepat adalah…',
      options: [
        { label: 'A', text: 'Layanan daring sudah menghapus antrean.' },
        { label: 'B', text: 'Warga desa tidak mau memakai layanan daring.' },
        { label: 'C', text: 'Layanan daring mengurangi antrean, tetapi belum menjangkau semua warga.' },
        { label: 'D', text: 'Kantor layanan sebaiknya ditutup.' },
        { label: 'E', text: 'Sinyal di semua desa lemah.' },
      ],
      answer: 'C',
      why: 'C memuat kedua kalimat bacaan. A dan E terlalu luas, B salah membaca alasan (sinyal, bukan kemauan), D saran dari luar bacaan.',
    },
  },
  {
    id: 'bi-kalimat-efektif',
    subtest: 'TWK',
    topic: 'Bahasa Indonesia',
    title: 'Kalimat efektif',
    ciri: [
      'Subjek dan predikatnya jelas; kata depan tidak mendahului subjek ("Di dalam rapat itu membahas…" tidak bersubjek).',
      'Hemat: tidak ada kata yang bermakna sama dua kali (pleonasme), seperti "naik ke atas", "sangat … sekali", "agar supaya", "para hadirin-hadirin".',
      'Logis dan memakai bentuk baku.',
    ],
    jebakan: ['Kalimat panjang yang terdengar resmi tetapi tidak bersubjek.', 'Kata ulang setelah "para" atau "banyak".'],
    example: {
      question: 'Kalimat yang efektif adalah…',
      options: [
        { label: 'A', text: 'Para hadirin-hadirin dimohon berdiri.' },
        { label: 'B', text: 'Di dalam rapat itu membahas anggaran tahun depan.' },
        { label: 'C', text: 'Kami sangat senang sekali atas kehadiran Bapak.' },
        { label: 'D', text: 'Rapat itu membahas anggaran tahun depan.' },
        { label: 'E', text: 'Agar supaya tertib, peserta diminta antre.' },
      ],
      answer: 'D',
      why: 'D bersubjek "rapat itu" dan hemat. A, C, dan E berlebihan (pleonasme), B tidak bersubjek karena diawali kata depan "di dalam".',
    },
  },

  /* ----------------------------------------------------------------- TKP */
  {
    id: 'pp-keluhan',
    subtest: 'TKP',
    topic: 'Pelayanan Publik',
    title: 'Warga mengeluh atau marah',
    ciri: ['Tetap tenang dan ramah, mendengarkan, lalu meminta maaf atas ketidaknyamanan.', 'Langsung mencari solusi dan memberi kepastian, sesuai prosedur.'],
    jebakan: ['Membela diri atau menyalahkan pihak lain: nilai rendah.', 'Melempar warga ke petugas atau saluran lain tanpa membantu.'],
    example: {
      question: 'Seorang warga marah di loket karena berkasnya belum selesai melewati waktu yang dijanjikan. Anda petugas loket. Tindakan Anda…',
      options: [
        { label: 'A', text: 'Meminta maaf dan menjelaskan bahwa berkasnya masih diproses.', score: 4 },
        { label: 'B', text: 'Menjelaskan bahwa keterlambatan itu bukan kesalahan Anda.', score: 1 },
        { label: 'C', text: 'Meminta maaf, memeriksa posisi berkasnya saat itu juga, dan memberi kepastian waktu selesainya.', score: 5 },
        { label: 'D', text: 'Menyarankan warga mengajukan pengaduan resmi.', score: 2 },
        { label: 'E', text: 'Meminta warga menunggu kabar lewat telepon.', score: 3 },
      ],
      answer: 'C',
      why: 'C berempati dan langsung menyelesaikan. A berempati tetapi belum memberi kepastian, E menunda, D melempar masalah, B membela diri.',
    },
  },
  {
    id: 'pp-adil',
    subtest: 'TKP',
    topic: 'Pelayanan Publik',
    title: 'Permintaan didahulukan',
    ciri: [
      'Adil: mengikuti antrean dan prosedur untuk semua orang.',
      'Tetap sopan dan memberi informasi yang membantu, misalnya perkiraan waktu.',
      'Prioritas hanya untuk yang berhak menurut aturan, seperti lansia dan penyandang disabilitas.',
    ],
    jebakan: ['Mendahulukan kenalan atau orang penting.', 'Menolak dengan ketus walau benar secara aturan.'],
    example: {
      question: 'Kenalan atasan Anda datang ke loket dan meminta dilayani tanpa antre. Tindakan Anda…',
      options: [
        { label: 'A', text: 'Langsung melayaninya karena ia kenalan atasan.', score: 1 },
        { label: 'B', text: 'Menanyakan dulu kepada atasan.', score: 3 },
        { label: 'C', text: 'Melayaninya di sela antrean agar cepat selesai.', score: 2 },
        { label: 'D', text: 'Memintanya mengambil nomor antrean.', score: 4 },
        { label: 'E', text: 'Dengan sopan memintanya mengambil nomor antrean seperti warga lain, sambil memberi tahu perkiraan waktunya.', score: 5 },
      ],
      answer: 'E',
      why: 'E adil dan tetap melayani dengan baik. D adil tetapi seadanya, B ragu pada aturan yang sudah jelas, C dan A mendahulukan kenalan.',
    },
  },
  {
    id: 'pro-tenggat',
    subtest: 'TKP',
    topic: 'Profesionalisme',
    title: 'Tugas mendesak dan tenggat',
    ciri: ['Menyelesaikan tugas sampai tuntas dan tepat waktu.', 'Mengatur prioritas dan mengomunikasikannya.'],
    jebakan: ['Menolak karena sudah lewat jam kerja.', 'Menyerahkan tugas kepada rekan.'],
    example: {
      question: 'Menjelang akhir jam kerja, atasan meminta laporan yang harus dikirim besok pagi, padahal Anda sudah berjanji pulang cepat. Tindakan Anda…',
      options: [
        { label: 'A', text: 'Mengerjakan sebagian hari ini dan menyelesaikannya pagi-pagi besok sebelum tenggat.', score: 4 },
        { label: 'B', text: 'Meminta rekan mengerjakannya.', score: 2 },
        { label: 'C', text: 'Menolak karena sudah lewat jam kerja.', score: 1 },
        { label: 'D', text: 'Membawa pekerjaan pulang tanpa memastikan selesai tepat waktu.', score: 3 },
        { label: 'E', text: 'Menyelesaikan laporan hari itu, lalu mengabari keluarga bahwa Anda pulang terlambat.', score: 5 },
      ],
      answer: 'E',
      why: 'E menuntaskan tugas dan tetap berkomunikasi. A masih tepat waktu tetapi berisiko, D tidak pasti, B melempar tugas, C menolak.',
    },
  },
  {
    id: 'pro-kesalahan',
    subtest: 'TKP',
    topic: 'Profesionalisme',
    title: 'Kesalahan sendiri dan aturan kerja (SOP)',
    ciri: ['Mengakui kesalahan, segera memperbaikinya, dan mencegahnya terulang.', 'Taat SOP walau ada jalan pintas.'],
    jebakan: ['Memperbaiki diam-diam tanpa memberi tahu yang terdampak.', 'Menyalahkan sistem atau orang lain.'],
    example: {
      question: 'Anda menemukan kesalahan data dalam laporan yang sudah Anda kirim kepada atasan. Tindakan Anda…',
      options: [
        { label: 'A', text: 'Menyalahkan sumber datanya.', score: 1 },
        { label: 'B', text: 'Segera memberi tahu atasan, mengirim laporan yang sudah diperbaiki, dan memeriksa ulang data lainnya.', score: 5 },
        { label: 'C', text: 'Memperbaikinya diam-diam di laporan berikutnya.', score: 3 },
        { label: 'D', text: 'Memberi tahu atasan dan memperbaikinya.', score: 4 },
        { label: 'E', text: 'Menunggu sampai atasan menyadarinya.', score: 2 },
      ],
      answer: 'B',
      why: 'B jujur, memperbaiki, dan mencegah kesalahan lain. D benar tetapi belum mencegah, C tidak terbuka, E pasif, A melempar tanggung jawab.',
    },
  },
  {
    id: 'jk-tim',
    subtest: 'TKP',
    topic: 'Jejaring Kerja',
    title: 'Anggota tim yang tertinggal',
    ciri: ['Berkomunikasi langsung untuk mengetahui kendalanya.', 'Menyusun solusi bersama demi tujuan tim.'],
    jebakan: ['Mengambil alih semua pekerjaan sendiri.', 'Melapor kepada atasan sebelum berbicara langsung.'],
    example: {
      question: 'Seorang anggota tim tidak menyelesaikan bagiannya sehingga proyek terancam terlambat. Sebagai ketua tim, Anda…',
      options: [
        { label: 'A', text: 'Membagi bagiannya kepada anggota lain.', score: 3 },
        { label: 'B', text: 'Mengerjakan sendiri bagian itu.', score: 1 },
        { label: 'C', text: 'Mengingatkannya agar segera menyelesaikan bagiannya.', score: 4 },
        { label: 'D', text: 'Mengajaknya bicara untuk mengetahui kendalanya, lalu bersama tim menyusun pembagian ulang dan tenggat baru.', score: 5 },
        { label: 'E', text: 'Melaporkannya kepada atasan.', score: 2 },
      ],
      answer: 'D',
      why: 'D memahami masalah dan menyelesaikannya bersama tim. C mengingatkan tetapi tidak mencari tahu, A memindahkan beban, E melapor sebelum berbicara, B tidak bekerja sama.',
    },
  },
  {
    id: 'jk-luar',
    subtest: 'TKP',
    topic: 'Jejaring Kerja',
    title: 'Membangun jejaring dengan instansi lain',
    ciri: ['Proaktif menjalin hubungan untuk kepentingan tugas.', 'Melalui jalur resmi, lalu merawat komunikasinya.'],
    jebakan: ['Menunggu pihak lain lebih dulu.', 'Memakai data lama yang tidak sesuai demi praktis.'],
    example: {
      question: 'Unit Anda memerlukan data dari instansi lain yang belum pernah bekerja sama. Tindakan Anda…',
      options: [
        { label: 'A', text: 'Mengirim surat resmi permintaan data.', score: 4 },
        { label: 'B', text: 'Menunggu instansi itu menawarkan datanya.', score: 2 },
        { label: 'C', text: 'Mengirim surat resmi dan menjalin komunikasi dengan petugasnya agar kerja sama berlanjut.', score: 5 },
        { label: 'D', text: 'Memakai data lama yang sudah ada.', score: 1 },
        { label: 'E', text: 'Meminta bantuan kenalan di instansi itu secara informal.', score: 3 },
      ],
      answer: 'C',
      why: 'C resmi sekaligus membangun hubungan jangka panjang. A resmi tetapi sekali jalan, E tidak resmi, B pasif, D tidak menyelesaikan kebutuhan.',
    },
  },
  {
    id: 'sb-adaptasi',
    subtest: 'TKP',
    topic: 'Sosial Budaya',
    title: 'Beradaptasi di lingkungan baru',
    ciri: ['Mempelajari dan menghormati adat setempat.', 'Membaur dan ikut kegiatan warga.'],
    jebakan: ['Bergaul hanya dengan orang dari daerah yang sama.', 'Meminta pindah atau menuntut lingkungan yang menyesuaikan.'],
    example: {
      question: 'Anda ditempatkan di daerah dengan adat yang jauh berbeda dari daerah asal Anda. Sikap Anda…',
      options: [
        { label: 'A', text: 'Meminta pindah tugas.', score: 1 },
        { label: 'B', text: 'Menyesuaikan diri seperlunya saja.', score: 3 },
        { label: 'C', text: 'Bergaul hanya dengan rekan dari daerah yang sama.', score: 2 },
        { label: 'D', text: 'Mempelajari adat setempat lewat bacaan.', score: 4 },
        { label: 'E', text: 'Mempelajari adat setempat, ikut kegiatan warga, dan menyesuaikan diri dengan kebiasaan yang baik.', score: 5 },
      ],
      answer: 'E',
      why: 'E belajar sekaligus membaur. D belajar tanpa membaur, B setengah hati, C menutup diri, A menghindar.',
    },
  },
  {
    id: 'sb-menghargai',
    subtest: 'TKP',
    topic: 'Sosial Budaya',
    title: 'Menghargai perbedaan dalam kelompok',
    ciri: ['Peka terhadap keyakinan dan kebiasaan orang lain.', 'Mencari cara agar semua tetap nyaman tanpa ada yang dikucilkan.'],
    jebakan: ['"Itu hak masing-masing" tanpa kepedulian.', 'Memaksa orang lain mengikuti kebiasaan kelompok.'],
    example: {
      question: 'Seorang rekan sedang berpuasa menurut agamanya, sementara tim berencana makan siang bersama di ruang kerja. Sikap Anda…',
      options: [
        { label: 'A', text: 'Mengajak rekan itu tetap ikut makan.', score: 1 },
        { label: 'B', text: 'Mengusulkan agar tim makan di kantin supaya rekan itu tetap nyaman, tanpa membuatnya merasa dikucilkan.', score: 5 },
        { label: 'C', text: 'Makan di ruang kerja karena itu hak masing-masing.', score: 2 },
        { label: 'D', text: 'Meminta izin kepada rekan itu sebelum makan di ruang kerja.', score: 4 },
        { label: 'E', text: 'Tidak ikut makan siang bersama tim.', score: 3 },
      ],
      answer: 'B',
      why: 'B menghormati rekan dan menjaga kebersamaan. D peduli tetapi masih membebani rekan, E menghindar, C tidak peka, A tidak menghormati keyakinannya.',
    },
  },
  {
    id: 'tik-adopsi',
    subtest: 'TKP',
    topic: 'Teknologi Informasi & Komunikasi',
    title: 'Memakai teknologi baru di kantor',
    ciri: ['Cepat mempelajari dan memanfaatkan teknologi untuk kerja yang lebih efektif.', 'Berbagi kemampuan dengan rekan.'],
    jebakan: ['Bertahan dengan cara manual sampai diwajibkan.', 'Mengerjakan bagian rekan alih-alih mengajarinya.'],
    example: {
      question: 'Kantor Anda mulai memakai aplikasi persuratan elektronik, tetapi beberapa rekan senior kesulitan. Tindakan Anda…',
      options: [
        { label: 'A', text: 'Mengerjakan surat rekan senior agar cepat selesai.', score: 2 },
        { label: 'B', text: 'Menyarankan rekan senior mengikuti pelatihan.', score: 3 },
        { label: 'C', text: 'Tetap memakai cara manual sampai diwajibkan.', score: 1 },
        { label: 'D', text: 'Mempelajari aplikasi dengan baik untuk pekerjaan sendiri.', score: 4 },
        { label: 'E', text: 'Mempelajari aplikasinya lebih dulu, lalu membantu rekan senior memakainya sampai lancar.', score: 5 },
      ],
      answer: 'E',
      why: 'E menguasai teknologi dan membagikannya. D hanya untuk diri sendiri, B menyarankan tanpa membantu, A membuat rekan bergantung, C menolak perubahan.',
    },
  },
  {
    id: 'tik-keamanan',
    subtest: 'TKP',
    topic: 'Teknologi Informasi & Komunikasi',
    title: 'Keamanan data dan tautan mencurigakan',
    ciri: ['Menjaga kata sandi dan data pribadi atau data kantor.', 'Memastikan keaslian lewat saluran resmi, lalu melaporkan.'],
    jebakan: ['Percaya karena tampilannya resmi.', 'Membalas surel penipu untuk bertanya.'],
    example: {
      question: 'Anda menerima surel yang tampak dari bagian TI, meminta Anda memasukkan kata sandi lewat sebuah tautan. Tindakan Anda…',
      options: [
        { label: 'A', text: 'Tidak membuka tautan, memastikan ke bagian TI lewat saluran resmi, dan melaporkannya sebagai dugaan penipuan (phishing).', score: 5 },
        { label: 'B', text: 'Membalas surel itu untuk menanyakan keasliannya.', score: 2 },
        { label: 'C', text: 'Tidak membuka tautan dan menghapus surel itu.', score: 4 },
        { label: 'D', text: 'Memasukkan kata sandi karena surelnya tampak resmi.', score: 1 },
        { label: 'E', text: 'Bertanya kepada rekan apakah mereka menerima surel yang sama.', score: 3 },
      ],
      answer: 'A',
      why: 'A aman sekaligus melindungi rekan lain. C aman untuk diri sendiri, E belum memastikan, B menghubungi penipu, D menyerahkan kata sandi.',
    },
  },
  {
    id: 'ar-paham',
    subtest: 'TKP',
    topic: 'Anti Radikalisme',
    title: 'Paham radikal di lingkungan kerja',
    ciri: ['Menolak dengan tegas tetapi santun.', 'Tidak ikut menyebarkan, menyimpan bukti, dan melapor sesuai prosedur.'],
    jebakan: ['Menyebarkan tangkapan layar ke media sosial: main hakim sendiri.', 'Keluar dari grup dan diam.'],
    example: {
      question: 'Seorang rekan membagikan materi di grup kantor yang mengajak menolak Pancasila dan menganggap kelompok lain sebagai musuh. Tindakan Anda…',
      options: [
        { label: 'A', text: 'Menegurnya secara pribadi agar berhenti.', score: 4 },
        { label: 'B', text: 'Menyebarkan tangkapan layar pesan itu ke media sosial.', score: 1 },
        { label: 'C', text: 'Melaporkannya kepada atasan tanpa menegur lebih dulu.', score: 3 },
        { label: 'D', text: 'Keluar dari grup kantor.', score: 2 },
        { label: 'E', text: 'Menegurnya dengan santun, tidak ikut menyebarkan, menyimpan bukti, dan melaporkannya kepada atasan sesuai prosedur.', score: 5 },
      ],
      answer: 'E',
      why: 'E menolak, mencegah penyebaran, dan menempuh jalur resmi. A belum melapor, C melapor tanpa dialog, D menghindar, B main hakim sendiri dan menyebarkan materinya.',
    },
  },
  {
    id: 'ar-provokasi',
    subtest: 'TKP',
    topic: 'Anti Radikalisme',
    title: 'Konten provokatif dan ajakan kekerasan',
    ciri: ['Tidak terpancing dan tidak menyebarkan.', 'Mengingatkan orang lain, lalu melapor ke kanal aduan konten resmi.'],
    jebakan: ['Membagikan "agar orang lain tahu".', 'Mengabaikan karena merasa tidak terpengaruh.'],
    example: {
      question: 'Di grup alumni beredar video yang mengajak mengangkat senjata melawan pemerintah. Tindakan Anda…',
      options: [
        { label: 'A', text: 'Mengingatkan anggota grup agar tidak terpengaruh.', score: 3 },
        { label: 'B', text: 'Ikut membagikannya agar orang lain tahu.', score: 1 },
        { label: 'C', text: 'Tidak menyebarkannya, mengingatkan anggota grup bahwa ajakan kekerasan melanggar hukum, dan melaporkan konten itu ke kanal aduan resmi.', score: 5 },
        { label: 'D', text: 'Mengabaikannya karena Anda tidak terpengaruh.', score: 2 },
        { label: 'E', text: 'Melaporkan konten itu ke kanal aduan resmi.', score: 4 },
      ],
      answer: 'C',
      why: 'C mencegah penyebaran, mengingatkan, dan melapor. E melapor tanpa mengingatkan, A mengingatkan tanpa melapor, D pasif, B ikut menyebarkan.',
    },
  },
];
