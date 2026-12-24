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

export const POLA_JAWABAN: PolaEntry[] = [
  /* ----------------------------------------------------------------- TWK */
  // Every example is written so it cannot be answered from the form of its options (#user feedback: "pengecoh
  // jawabannya sangat mudah tertebak, pasti yang paling panjang"): five options of the same kind and about the same
  // length, the answer never the longest, and each wrong option a mistake a learner really makes, one that sounds
  // right (good intent, the right choice for the wrong reason, a true detail that is not the point, a rule for another
  // case). src/__tests__/polaJawaban.test.ts checks the lengths.
  {
    id: 'nas-hoaks-sara',
    subtest: 'TWK',
    topic: 'Nasionalisme',
    title: 'Hoaks dan isu SARA di media sosial',
    ciri: [
      'Memeriksa kebenaran informasi ke sumber resmi sebelum menanggapi.',
      'Tidak ikut menyebarkan, lalu meluruskan dengan santun di tempat isu itu beredar.',
      'Mengutamakan persatuan di atas kepentingan kelompok.',
    ],
    jebakan: [
      'Meneruskan pesan "supaya waspada": tetap ikut menyebarkan.',
      'Menghapus pesan atau mengimbau persatuan tanpa meluruskan: yang sudah membaca tetap percaya.',
      'Menunggu sumber dari pengirim: isu terus memanas, padahal bisa diperiksa sendiri ke pihak resmi.',
    ],
    example: {
      question:
        'Di grup warga yang Anda kelola beredar pesan bahwa pedagang pendatang dari suku tertentu akan diberi lapak gratis di pasar baru, disertai ajakan memboikot dagangan mereka. Beberapa anggota mulai membalas dengan marah. Sikap yang paling mencerminkan nasionalisme adalah…',
      options: [
        { label: 'A', text: 'Menghapus pesan itu dari grup, lalu menegur pengirimnya secara pribadi agar tidak mengulanginya.' },
        { label: 'B', text: 'Meneruskan tangkapan layar pesan itu ke grup RT lain agar warga di sana tidak ikut terpancing.' },
        { label: 'C', text: 'Mengunggah ajakan menjaga persatuan antarsuku tanpa menyinggung isi pesan agar tidak memanas.' },
        { label: 'D', text: 'Memeriksa kebenarannya ke pengelola pasar dan perangkat desa, lalu meluruskannya di grup.' },
        { label: 'E', text: 'Meminta pengirim menyebutkan sumber beritanya di grup sebelum anggota lain ikut menanggapi.' },
      ],
      answer: 'D',
      why: 'D memeriksa ke sumber resmi, lalu meluruskan di tempat isu itu beredar, sehingga anggota yang sudah membaca tahu faktanya. A menghapus tanpa meluruskan: yang sudah membaca tetap percaya, dan pengirim ditegur sebelum faktanya jelas. B tetap ikut menyebarkan. C mengimbau tanpa meluruskan isinya. E menunggu sumber dari pengirim, padahal isu terus memanas dan bisa diperiksa sendiri ke pihak resmi.',
    },
  },
  {
    id: 'nas-produk-data',
    subtest: 'TWK',
    topic: 'Nasionalisme',
    title: 'Produk dalam negeri, UMKM digital, dan kedaulatan data',
    ciri: [
      'Mengutamakan produk dan layanan dalam negeri yang memenuhi standar.',
      'Menjaga data pribadi dan data negara tetap aman; data instansi pemerintah disimpan di Indonesia.',
      'Tetap terbuka pada kerja sama dengan bangsa lain.',
    ],
    jebakan: [
      'Alasan hemat atau teknis semata ("lebih murah", "dienkripsi") tanpa menimbang kedaulatan data.',
      'Pilihan benar dengan alasan keliru: menolak semua yang berasal dari luar negeri adalah chauvinisme, bukan nasionalisme.',
      'Cadangan di luar negeri: datanya tetap keluar dari Indonesia.',
    ],
    example: {
      question:
        'Sebuah instansi akan memilih layanan penyimpanan arsip digital berisi data kependudukan. Penyedia dalam negeri memenuhi standar keamanan dan pusat datanya di Indonesia. Penyedia luar negeri 15% lebih murah dan fiturnya lebih lengkap, tetapi pusat datanya di luar negeri. Pilihan yang paling mencerminkan nasionalisme adalah…',
      options: [
        { label: 'A', text: 'Penyedia luar negeri, karena anggaran yang dihemat dapat dipakai untuk pelayanan publik lain.' },
        { label: 'B', text: 'Penyedia dalam negeri, karena memenuhi standar keamanan dan menjaga data negara di Indonesia.' },
        { label: 'C', text: 'Penyedia dalam negeri, karena layanan buatan luar negeri harus ditolak demi kemandirian bangsa.' },
        { label: 'D', text: 'Kedua penyedia sekaligus, agar arsip punya cadangan di pusat data dalam dan luar negeri.' },
        { label: 'E', text: 'Penyedia luar negeri, asalkan perjanjiannya mewajibkan seluruh data dienkripsi sebelum dikirim.' },
      ],
      answer: 'B',
      why: 'B mendukung produk dalam negeri yang memenuhi standar sekaligus menjaga kedaulatan data; data instansi pemerintah memang wajib disimpan di Indonesia selama teknologinya tersedia di dalam negeri. A dan E menimbang hemat atau enkripsi, tetapi data kependudukan tetap keluar dari Indonesia. C benar pilihannya, keliru alasannya: menolak semua yang berasal dari luar negeri adalah chauvinisme. D tetap mengirim salinan data ke luar negeri.',
    },
  },
  {
    id: 'int-gratifikasi',
    subtest: 'TWK',
    topic: 'Integritas',
    title: 'Gratifikasi dan konflik kepentingan',
    ciri: [
      'Menolak pemberian yang berhubungan dengan jabatan, dengan santun.',
      'Bila terlanjur diterima, melaporkannya kepada KPK paling lambat 30 hari kerja; KPK yang menetapkan statusnya.',
      'Memisahkan urusan pribadi dari tugas.',
    ],
    jebakan: [
      '"Lelangnya sudah selesai" atau "hanya ucapan terima kasih": tetap gratifikasi bila terkait jabatan.',
      'Batas nilai pemberian yang tidak wajib dilaporkan hanya berlaku bila pemberian itu tidak terkait jabatan.',
      'Menyerahkan ke kantor atau menunggu arahan atasan: kewajiban melapor ke KPK tetap ada.',
    ],
    example: {
      question:
        'Dua hari setelah pemenang lelang diumumkan, seorang pegawai bagian pengadaan menerima kiriman jam tangan seharga sekitar Rp800 ribu dari rekanan yang menang, dengan kartu bertuliskan "ucapan terima kasih". Tindakan yang paling tepat adalah…',
      options: [
        { label: 'A', text: 'Menerimanya, karena lelang sudah selesai sehingga pemberian itu tidak lagi memengaruhi keputusan.' },
        { label: 'B', text: 'Menyerahkan jam itu kepada bagian umum agar dicatat sebagai barang milik kantor, bukan pribadi.' },
        { label: 'C', text: 'Melaporkan penerimaan jam itu kepada KPK paling lambat 30 hari kerja sejak jam itu diterima.' },
        { label: 'D', text: 'Menyimpan jam itu tanpa dipakai sambil menunggu arahan atasan tentang perlu tidaknya dilaporkan.' },
        { label: 'E', text: 'Menerimanya, karena nilainya di bawah Rp1 juta, batas pemberian yang tidak wajib dilaporkan.' },
      ],
      answer: 'C',
      why: 'C: jam dari rekanan pemenang lelang berhubungan dengan jabatan, jadi wajib dilaporkan kepada KPK paling lambat 30 hari kerja, dan KPK yang menetapkan statusnya (UU 20/2001 Pasal 12B dan 12C). A: pemberian sesudah keputusan tetap gratifikasi, bahkan bisa menjadi imbalan atas keputusan itu. B: kantor tidak berwenang menetapkan statusnya, dan kewajiban melapor tetap ada. D: kewajiban melapor tidak bergantung pada arahan atasan, dan tenggatnya bisa terlewat. E: batas nilai itu untuk pemberian yang tidak terkait jabatan, seperti hadiah pernikahan.',
    },
  },
  {
    id: 'int-jujur',
    subtest: 'TWK',
    topic: 'Integritas',
    title: 'Jujur dan konsisten walau tidak diawasi',
    ciri: ['Jujur meski merugikan diri sendiri atau tidak enak kepada rekan.', 'Mengakui dan memperbaiki kesalahan.', 'Sama antara kata dan perbuatan, diawasi atau tidak.'],
    jebakan: [
      '"Sudah biasa" atau "untuk kepentingan tim": kebiasaan salah tetap salah.',
      'Laporannya jujur, tetapi sisa uangnya dipakai untuk keperluan yang tidak dianggarkan.',
      'Terbuka tentang kecurangan ("selisihnya untuk konsumsi") tidak membuat laporannya benar.',
    ],
    example: {
      question:
        'Anda menerima uang muka perjalanan dinas sesuai pagu. Ternyata harga tiket pulang Rp400 ribu lebih murah. Rekan satu tim menyarankan agar tiket dicatat sesuai pagu, karena selisihnya biasa dipakai untuk konsumsi rapat tim yang tidak dianggarkan. Sikap Anda…',
      options: [
        { label: 'A', text: 'Mencatat sesuai pagu, karena selisihnya dipakai untuk kepentingan tim, bukan kepentingan pribadi.' },
        { label: 'B', text: 'Mencatat harga sesuai tiket, lalu memakai sisa uang muka untuk konsumsi rapat tim berikutnya.' },
        { label: 'C', text: 'Menyerahkan laporannya kepada bendahara agar dicatat menurut ketentuan yang ia pahami.' },
        { label: 'D', text: 'Mencatat sesuai pagu, lalu menulis keterangan bahwa selisihnya dipakai untuk konsumsi rapat.' },
        { label: 'E', text: 'Mencatat harga sesuai tiket, lalu mengembalikan sisa uang muka ke kas sesuai ketentuan.' },
      ],
      answer: 'E',
      why: 'Tiket perjalanan dinas dibayar sesuai biaya yang benar-benar dikeluarkan, jadi E jujur dan tertib: laporannya sesuai bukti dan sisa uangnya dikembalikan. A dan D tetap mencatat lebih dari yang dibayar; keterangan di D tidak membuat laporannya benar. B jujur di laporan, tetapi memakai uang negara untuk keperluan yang tidak dianggarkan. C melempar tanggung jawab atas laporan Anda sendiri.',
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
      'Soal "nilai yang paling tercermin": cari detail penentunya. Melepas kepentingan pribadi demi tugas berarti rela berkorban.',
    ],
    jebakan: [
      'Nilai yang juga tampak di soal, tetapi bukan yang paling tercermin dari detail penentunya.',
      'Alasan yang keliru membaca soal, misalnya "menjalankan kewajiban" padahal masa wajibnya sudah selesai.',
      'Menyamakan bela negara dengan mengangkat senjata saja.',
    ],
    example: {
      question:
        'Masa wajib seorang dokter ASN di puskesmas pulau terluar telah selesai. Ia mendapat tawaran bekerja di rumah sakit kota dengan penghasilan dua kali lipat, tetapi memilih tetap bertugas di pulau itu karena belum ada dokter pengganti. Nilai dasar bela negara yang paling tercermin dari sikapnya adalah…',
      options: [
        { label: 'A', text: 'Cinta tanah air, karena ia memilih tetap bertugas di wilayah terluar negara.' },
        { label: 'B', text: 'Kemampuan awal bela negara, karena ia sanggup bekerja di daerah yang serba terbatas.' },
        { label: 'C', text: 'Sadar berbangsa dan bernegara, karena ia menjalankan kewajibannya sebagai ASN.' },
        { label: 'D', text: 'Rela berkorban, karena ia mendahulukan tugas negara di atas kepentingan pribadinya.' },
        { label: 'E', text: 'Setia pada Pancasila, karena ia mewujudkan keadilan sosial bagi warga pulau terluar.' },
      ],
      answer: 'D',
      why: 'D. Detail penentunya: ia melepas penghasilan dua kali lipat karena tugasnya belum ada pengganti, yaitu mendahulukan kepentingan negara di atas kepentingan pribadi. A dan E tampak cocok, tetapi tempat tugas dan manfaatnya bukan inti sikapnya. B soal kesiapan diri, bukan pilihan yang ia ambil. C keliru membaca soal: masa wajibnya sudah selesai, jadi ia tidak sekadar menjalankan kewajiban.',
    },
  },
  {
    id: 'bn-nonmiliter',
    subtest: 'TWK',
    topic: 'Bela Negara',
    title: 'Ancaman nonmiliter: siber, narkoba, bencana',
    ciri: ['Bertindak sesuai kewenangan dan segera melapor ke pihak yang berwenang.', 'Mengamankan bukti dan mencegah kerusakan meluas.'],
    jebakan: [
      'Menghapus unggahan: buktinya hilang, peretasnya tetap bisa masuk.',
      'Mengumumkan masalah ke publik sebelum ditangani.',
      'Bertindak sendiri di luar wewenang, misalnya melaporkan akun resmi sebagai akun palsu.',
    ],
    example: {
      question:
        'Pukul 22.00 Anda, staf humas yang ikut memegang akun media sosial kantor, mendapati akun itu diretas dan mulai mengunggah propaganda separatis. Anda masih bisa masuk ke akun tersebut. Tindakan pertama yang paling tepat adalah…',
      options: [
        { label: 'A', text: 'Menyimpan bukti unggahan, lalu segera melapor ke tim TI dan atasan agar akun diamankan.' },
        { label: 'B', text: 'Menghapus semua unggahan propaganda itu secepatnya agar tidak sempat dibagikan warganet.' },
        { label: 'C', text: 'Mengunggah klarifikasi dari akun pribadi bahwa akun kantor diretas agar warganet tidak tertipu.' },
        { label: 'D', text: 'Melaporkan akun itu ke platform sebagai akun palsu agar segera diblokir beserta unggahannya.' },
        { label: 'E', text: 'Membalas setiap unggahan propaganda dengan bantahan dari akun kantor selama akun masih bisa dibuka.' },
      ],
      answer: 'A',
      why: 'A mengamankan bukti dan menyerahkan penanganan kepada yang berwenang, sehingga akun dapat dipulihkan dan pelakunya dilacak. B menghapus bukti, dan peretas masih bisa terus mengunggah. C mengumumkan masalah lewat akun pribadi sebelum ditangani. D keliru: akunnya resmi, bukan palsu; bila diblokir, kantor kehilangan akun beserta jejaknya. E membuat propaganda makin ramai dilihat, sementara akunnya tetap dikuasai peretas.',
    },
  },
  {
    id: 'bti-toleransi',
    subtest: 'TWK',
    topic: 'Bhinneka Tunggal Ika',
    title: 'Toleransi antarumat beragama',
    ciri: [
      'Menghormati dan memberi kesempatan beribadah tanpa mencampuri keyakinan.',
      'Mencari jalan tengah yang membuat semua pihak ikut sepenuhnya, bukan sebagian, dan tetap dalam aturan.',
    ],
    jebakan: [
      '"Ditentukan suara terbanyak": mayoritas tidak boleh menyingkirkan yang lain.',
      'Melibatkan sebagian saja: boleh menyusul di akhir atau menonton rekamannya.',
      'Ikut beribadah agama lain: toleransi berlebihan, mencampuri keyakinan.',
    ],
    example: {
      question:
        'Panitia lomba 17 Agustus di lingkungan Anda menjadwalkan acara puncak pada Minggu pukul 07.00 sampai 11.00, padahal sebagian warga beribadah di gereja hingga pukul 10.00. Lapangan desa hanya bisa dipakai pada hari Minggu. Sebagai anggota panitia, sikap yang paling tepat adalah…',
      options: [
        { label: 'A', text: 'Mengusulkan pemungutan suara agar jadwal acara puncak ditentukan oleh pilihan terbanyak warga.' },
        { label: 'B', text: 'Mengusulkan acara tetap pagi, lalu panitia merekam lomba untuk warga yang sedang beribadah.' },
        { label: 'C', text: 'Mengusulkan acara dipindah ke hari Sabtu di halaman sekolah walaupun izinnya belum diurus.' },
        { label: 'D', text: 'Mengusulkan warga yang beribadah mendapat giliran lomba paling akhir agar tetap bisa menyusul.' },
        { label: 'E', text: 'Mengusulkan acara puncak dimulai Minggu siang, setelah ibadah selesai, agar semua warga ikut.' },
      ],
      answer: 'E',
      why: 'E menghormati ibadah dan membuat semua warga ikut sejak awal, tetap di lapangan yang tersedia. A tampak demokratis, tetapi suara terbanyak bisa menyingkirkan warga yang beribadah. B dan D hanya melibatkan mereka sebagian: menonton rekaman atau menyusul di akhir. C melanggar aturan karena tempatnya belum berizin.',
    },
  },
  {
    id: 'bti-kerja',
    subtest: 'TWK',
    topic: 'Bhinneka Tunggal Ika',
    title: 'Keberagaman di tempat kerja',
    ciri: ['Menilai orang dari kinerja, bukan asal daerah, suku, atau logatnya.', 'Menegur perilaku yang merendahkan dengan cara yang baik.'],
    jebakan: [
      'Meminta yang berbeda menyesuaikan diri, padahal perbedaannya tidak salah.',
      'Menganggap ejekan sebagai keakraban karena yang diejek ikut tersenyum.',
      'Langsung melapor sebelum ditegur dengan baik.',
    ],
    example: {
      question:
        'Rekan baru dari daerah lain sering ditertawakan karena logatnya setiap kali berbicara dalam rapat. Ia biasanya ikut tersenyum, tetapi belakangan jarang menyampaikan pendapat. Sikap Anda…',
      options: [
        { label: 'A', text: 'Menyarankannya berlatih memakai logat yang lebih umum agar pendapatnya lebih mudah diterima tim.' },
        { label: 'B', text: 'Mengingatkan rekan-rekan bahwa logat bukan bahan tertawaan, lalu menanggapi isi pendapatnya.' },
        { label: 'C', text: 'Menganggapnya keakraban karena ia ikut tersenyum, lalu mengajaknya lebih sering berkumpul.' },
        { label: 'D', text: 'Melaporkan rekan-rekan yang menertawakannya kepada atasan agar diberi sanksi sesuai kode etik.' },
        { label: 'E', text: 'Mengusulkan agar pendapat dalam rapat disampaikan tertulis supaya logat tidak lagi jadi masalah.' },
      ],
      answer: 'B',
      why: 'B menghentikan perilaku yang merendahkan dengan cara yang baik dan memusatkan perhatian pada isi pendapatnya. A dan E menganggap logatnya yang bermasalah, padahal perbedaannya tidak salah. C keliru membaca soal: ia makin jarang berpendapat, tanda ia tidak nyaman. D berlebihan sebelum rekan-rekan ditegur langsung.',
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
      'Kata seperti "jadi", "karena itu", "dengan demikian" sering menandai kalimat utama di akhir. Di pilihan jawaban, ide pokok biasanya ditulis dengan kata lain.',
    ],
    jebakan: [
      'Detail atau contoh yang benar menurut bacaan, tetapi bukan inti.',
      'Kalimat pertama, padahal paragrafnya induktif.',
      'Saran atau simpulan yang lebih luas dari isi paragraf.',
    ],
    example: {
      question:
        'Serpihan plastik di laut termakan oleh ikan dan kerang, lalu berpindah ke tubuh manusia melalui makanan laut. Penelitian bahkan menemukan partikel plastik dalam darah manusia. Dengan demikian, sampah plastik di laut pada akhirnya kembali mengancam kesehatan manusia.\n\nIde pokok paragraf tersebut adalah…',
      options: [
        { label: 'A', text: 'Ikan dan kerang di laut memakan serpihan plastik.' },
        { label: 'B', text: 'Makanan laut tidak lagi aman untuk dikonsumsi manusia.' },
        { label: 'C', text: 'Plastik di laut berbalik mengancam kesehatan manusia.' },
        { label: 'D', text: 'Partikel plastik telah ditemukan dalam darah manusia.' },
        { label: 'E', text: 'Pembuangan sampah plastik ke laut harus segera dihentikan.' },
      ],
      answer: 'C',
      why: 'Paragraf induktif: dua kalimat pertama memberi rincian, kalimat terakhir yang diawali "Dengan demikian" menyimpulkan, dan C menyatakannya dengan kata lain. A dan D rincian yang benar, tetapi bukan inti. B terlalu luas: paragraf tidak menyebut semua makanan laut tidak aman. E saran yang tidak ada di paragraf.',
    },
  },
  {
    id: 'bi-simpulan',
    subtest: 'TWK',
    topic: 'Bahasa Indonesia',
    title: 'Simpulan bacaan',
    ciri: ['Didukung seluruh isi bacaan, bukan hanya satu kalimat.', 'Tidak menambah informasi atau pendapat dari luar bacaan.'],
    jebakan: [
      'Benar, tetapi hanya dari satu kalimat bacaan.',
      'Terlalu luas: "menyelesaikan", "selalu", padahal bacaan hanya menyebut "berkurang".',
      'Menambah sebab, saran, atau opini yang tidak ada di bacaan.',
    ],
    example: {
      question:
        'Sejak layanan perpanjangan SIM daring dibuka, antrean di kantor layanan berkurang hampir separuh. Namun, warga di desa yang sinyalnya lemah masih harus datang langsung.\n\nSimpulan yang tepat adalah…',
      options: [
        { label: 'A', text: 'Layanan daring telah menyelesaikan masalah antrean di semua kantor layanan.' },
        { label: 'B', text: 'Warga desa enggan memakai layanan daring karena lebih percaya kepada petugas.' },
        { label: 'C', text: 'Sinyal yang lemah membuat sebagian warga desa tetap harus datang langsung.' },
        { label: 'D', text: 'Antrean berkurang karena warga kota lebih memahami teknologi daring.' },
        { label: 'E', text: 'Layanan daring mengurangi antrean, tetapi belum menjangkau semua warga.' },
      ],
      answer: 'E',
      why: 'E memuat kedua kalimat bacaan. C benar, tetapi hanya dari kalimat kedua. A terlalu luas: antrean berkurang, bukan selesai. B dan D menambah sebab yang tidak ada di bacaan.',
    },
  },
  {
    id: 'bi-kalimat-efektif',
    subtest: 'TWK',
    topic: 'Bahasa Indonesia',
    title: 'Kalimat efektif',
    ciri: [
      'Subjek dan predikatnya jelas; kata depan tidak mendahului subjek ("Dalam rapat itu membahas…" dan "Bagi peserta diharapkan…" tidak bersubjek).',
      'Hemat: tidak ada kata yang bermakna sama dua kali (pleonasme), seperti "naik ke atas", "agar supaya", "saling … satu sama lain", "para hadirin-hadirin".',
      'Kata kerja yang langsung diikuti objek tidak memakai kata depan: "membahas anggaran", bukan "membahas tentang anggaran".',
    ],
    jebakan: [
      'Kalimat yang terdengar resmi, tetapi tidak bersubjek karena diawali kata depan.',
      '"Membahas tentang", "mendiskusikan mengenai": kata depan yang tidak perlu.',
      'Pleonasme yang tersamar, seperti "saling … satu sama lain".',
    ],
    example: {
      question: 'Kalimat yang efektif adalah…',
      options: [
        { label: 'A', text: 'Rapat itu membahas rencana anggaran untuk tahun depan.' },
        { label: 'B', text: 'Dalam rapat itu membahas rencana anggaran tahun depan.' },
        { label: 'C', text: 'Rapat itu membahas tentang rencana anggaran tahun depan.' },
        { label: 'D', text: 'Bagi seluruh peserta rapat diharapkan hadir tepat waktu.' },
        { label: 'E', text: 'Para peserta rapat saling bertukar pendapat satu sama lain.' },
      ],
      answer: 'A',
      why: 'A bersubjek "rapat itu", berpredikat "membahas", dan langsung diikuti objeknya. B dan D tidak bersubjek karena diawali kata depan "dalam" dan "bagi". C memakai kata depan "tentang" setelah "membahas", padahal kata kerja itu langsung diikuti objek. E pleonasme: "saling" sudah bermakna "satu sama lain".',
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
