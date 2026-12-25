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
  // #user feedback: the best TKP option was always the longest and most complete one. Every option
  // is now one sentence of about the same length that sounds reasonable, the best one never the
  // longest, and the stem holds the detail that decides between them.
  {
    id: 'pp-keluhan',
    subtest: 'TKP',
    topic: 'Pelayanan Publik',
    title: 'Warga mengeluh atau marah',
    ciri: [
      'Meminta maaf atas keterlambatan, lalu langsung mencari kepastian, bukan sekadar menjelaskan.',
      'Menyelesaikan dalam batas wewenang: menghubungi yang berwenang, bukan melangkahinya.',
    ],
    jebakan: [
      'Menjelaskan prosedur dengan benar tetapi tanpa kepastian: tampak profesional, nilainya rendah.',
      'Jalan pintas yang tampak menolong, misalnya meminta pejabat lain memaraf: melanggar wewenang.',
      'Membawa warga ke atasan untuk hal yang bisa dipastikan sendiri.',
    ],
    example: {
      question:
        'Seorang warga marah di loket karena izin usahanya belum terbit, padahal sudah lewat dua hari dari waktu yang dijanjikan. Berkasnya lengkap dan tinggal menunggu paraf kepala bidang yang sedang dinas luar. Anda petugas loket. Tindakan Anda…',
      options: [
        { label: 'A', text: 'Meminta pejabat lain yang ada di kantor memaraf berkasnya agar izin warga itu bisa terbit hari ini.', score: 1 },
        { label: 'B', text: 'Mengantar warga menemui atasan Anda agar ia mendengar langsung penjelasan tentang keterlambatannya.', score: 3 },
        { label: 'C', text: 'Meminta maaf, menjelaskan bahwa berkasnya menunggu paraf, dan berjanji mengabarinya bila sudah selesai.', score: 4 },
        { label: 'D', text: 'Meminta maaf, lalu menelepon kepala bidang saat itu juga untuk memastikan kapan berkasnya diparaf.', score: 5 },
        { label: 'E', text: 'Menjelaskan bahwa sesuai prosedur berkasnya harus menunggu kepala bidang kembali dari dinas luar.', score: 2 },
      ],
      answer: 'D',
      why: 'D meminta maaf dan memberi kepastian saat itu juga, sehingga warga pulang membawa waktu yang jelas. C sopan dan jujur, tetapi "akan dikabari" belum memberi kepastian kepada warga yang sudah lama menunggu. B melibatkan atasan untuk hal yang bisa Anda pastikan sendiri. E benar menurut prosedur tetapi kaku: tanpa maaf dan tanpa kepastian. A tampak menolong, tetapi paraf oleh pejabat yang tidak berwenang melanggar prosedur.',
    },
  },
  {
    id: 'pp-adil',
    subtest: 'TKP',
    topic: 'Pelayanan Publik',
    title: 'Permintaan didahulukan',
    ciri: [
      'Adil: antrean dan prosedur berlaku untuk semua, dan prioritas hanya untuk yang berhak menurut aturan, seperti lansia dan penyandang disabilitas.',
      'Tetap menolong dalam batas aturan, misalnya memberi perkiraan waktu atau menunjukkan layanan lain.',
    ],
    jebakan: [
      'Taat sebagian: mendahulukan yang berhak, lalu tetap menyelipkan kenalan.',
      'Menanyakan kepada atasan hal yang aturannya sudah jelas.',
      'Adil tetapi seadanya: benar, tetapi kalah oleh opsi yang adil sekaligus membantu.',
    ],
    example: {
      question:
        'Kenalan atasan Anda datang ke loket dan meminta dilayani lebih dulu karena harus segera kembali ke kantornya. Di antrean ada belasan warga, termasuk seorang lansia. Layanan yang sama juga tersedia secara daring. Tindakan Anda…',
      options: [
        { label: 'A', text: 'Mendahulukan lansia sesuai aturan, lalu melayani kenalan atasan berikutnya karena ia sedang terburu-buru.', score: 2 },
        { label: 'B', text: 'Memintanya mengambil nomor antrean, sambil memberi tahu perkiraan waktunya dan layanan daring yang ada.', score: 5 },
        { label: 'C', text: 'Melayaninya lebih dulu, lalu menjelaskan kepada warga di antrean bahwa ia punya keperluan mendesak.', score: 1 },
        { label: 'D', text: 'Memintanya mengambil nomor antrean seperti warga lain, lalu kembali melayani warga sesuai urutannya.', score: 4 },
        { label: 'E', text: 'Menghubungi atasan lebih dulu untuk menanyakan apakah kenalannya boleh dilayani tanpa ikut antre.', score: 3 },
      ],
      answer: 'B',
      why: 'B adil kepada semua warga sekaligus menolong orang yang terburu-buru: perkiraan waktu dan layanan daring memberinya pilihan. D sama adilnya, tetapi berhenti pada aturan tanpa membantu. E ragu pada aturan yang sudah jelas dan membebani atasan. A tampak taat karena mendahulukan lansia, tetapi tetap menyalip belasan warga lain. C mendahulukan kenalan dan hanya meminta warga memaklumi.',
    },
  },
  {
    id: 'pro-tenggat',
    subtest: 'TKP',
    topic: 'Profesionalisme',
    title: 'Tugas mendesak dan tenggat',
    ciri: ['Mengatur prioritas menurut tenggat: yang paling dekat dikerjakan dan dituntaskan lebih dulu.', 'Menyelesaikan tugas sendiri sampai tuntas, walau melewati jam kerja.'],
    jebakan: [
      'Mengerjakan semuanya bergantian: tampak rajin, tetapi tidak ada prioritas.',
      'Menyisakan pekerjaan untuk pagi menjelang tenggat: masih mungkin selesai, tetapi berisiko.',
      'Melempar tugas ke rekan agar pekerjaan sendiri cepat selesai.',
    ],
    example: {
      question:
        'Pukul 15.00 atasan meminta bahan rapat yang harus siap besok pukul 08.00. Anda sedang mengerjakan laporan bulanan yang tenggatnya lusa dan tinggal sepertiga lagi. Jam kerja berakhir pukul 16.00. Tindakan Anda…',
      options: [
        { label: 'A', text: 'Mengerjakan bahan rapat sampai jam kerja usai, lalu menyelesaikan sisanya besok pagi sebelum rapat.', score: 3 },
        { label: 'B', text: 'Meminta rekan yang sedang longgar mengerjakan bahan rapat agar laporan bulanan Anda selesai lebih awal.', score: 2 },
        { label: 'C', text: 'Menuntaskan bahan rapat hari ini juga, lalu melanjutkan laporan bulanan besok karena tenggatnya lusa.', score: 5 },
        { label: 'D', text: 'Menyampaikan kepada atasan bahwa bahan rapat baru bisa dikirim lusa, setelah laporan bulanan selesai.', score: 1 },
        { label: 'E', text: 'Mengerjakan bahan rapat dan laporan bulanan bergantian agar keduanya maju, lalu lembur bila perlu.', score: 4 },
      ],
      answer: 'C',
      why: 'C mendahulukan tenggat yang paling dekat dan menuntaskannya hari itu, karena laporan bulanan masih punya waktu sampai lusa. E siap lembur, tetapi tidak menentukan prioritas, sehingga bahan rapat bisa selesai larut malam. A mendahulukan yang benar, tetapi menyisakan pekerjaan untuk pagi sebelum rapat pukul 08.00: terlalu berisiko. B melempar tugas yang diberikan kepada Anda. D menolak tenggat atasan demi tugas yang belum mendesak.',
    },
  },
  {
    id: 'pro-kesalahan',
    subtest: 'TKP',
    topic: 'Profesionalisme',
    title: 'Kesalahan sendiri dan aturan kerja (SOP)',
    ciri: ['Mengakui kesalahan secepatnya kepada yang terdampak, lalu memperbaikinya sebelum hasilnya dipakai.', 'Mengambil tanggung jawab memperbaiki, bukan menunggu disuruh.'],
    jebakan: [
      'Memperbaiki diam-diam tanpa memberi tahu yang terdampak.',
      'Teliti tetapi terlambat: memeriksa semuanya dulu sehingga atasan baru tahu menjelang rapat.',
      'Melapor, lalu menyerahkan keputusan memperbaiki kepada atasan.',
    ],
    example: {
      question:
        'Pagi ini Anda menyadari ada angka yang keliru dalam laporan yang kemarin Anda kirim kepada atasan. Laporan itu akan dipakai dalam rapat pimpinan pukul 13.00. Tindakan Anda…',
      options: [
        { label: 'A', text: 'Memberi tahu atasan bahwa ada angka yang keliru, lalu menanyakan apakah laporannya perlu diperbaiki.', score: 3 },
        { label: 'B', text: 'Mengganti berkas laporan di folder bersama dengan versi yang benar agar yang dibuka atasan sudah tepat.', score: 2 },
        { label: 'C', text: 'Mencatat koreksinya untuk laporan bulan depan agar persiapan rapat pimpinan tidak terganggu.', score: 1 },
        { label: 'D', text: 'Memeriksa ulang seluruh angka laporan lebih dulu, lalu mengirim versi perbaikan menjelang rapat dimulai.', score: 4 },
        { label: 'E', text: 'Segera memberi tahu atasan letak kesalahannya, lalu mengirim laporan perbaikan sebelum rapat dimulai.', score: 5 },
      ],
      answer: 'E',
      why: 'E jujur sejak awal dan memperbaiki sebelum laporan dipakai, sehingga atasan sempat menyesuaikan bahannya. D teliti, tetapi atasan baru tahu menjelang rapat dan mungkin sudah menyiapkan bahan dari angka yang salah. A terbuka, tetapi menyerahkan keputusan memperbaiki kepada atasan, padahal kesalahan itu tanggung jawab Anda. B memperbaiki diam-diam: atasan yang sudah mengunduh laporan lama tidak tahu. C membiarkan angka yang salah dipakai di rapat pimpinan.',
    },
  },
  {
    id: 'jk-tim',
    subtest: 'TKP',
    topic: 'Jejaring Kerja',
    title: 'Anggota tim yang tertinggal',
    ciri: ['Berbicara langsung dengan yang bersangkutan untuk mengetahui kendalanya.', 'Menyusun solusi bersama tim, dalam wewenang ketua tim.'],
    jebakan: [
      'Memutuskan "demi kebaikannya" tanpa bertanya kepadanya.',
      'Menawarkan bantuan, lalu menunggu ia meminta.',
      'Mengerjakan sendiri semuanya: tampak berkorban, tetapi tidak bekerja sama.',
    ],
    example: {
      question:
        'Seorang anggota tim belum menyelesaikan bagiannya karena beberapa minggu ini merawat orang tuanya yang sakit, sehingga proyek terancam terlambat. Ia tidak pernah mengeluh. Sebagai ketua tim, Anda…',
      options: [
        { label: 'A', text: 'Mengingatkannya tentang tenggat proyek dan menawarkan bantuan bila ia mengalami kesulitan.', score: 4 },
        { label: 'B', text: 'Membagi bagiannya kepada anggota lain agar proyek tepat waktu dan ia bisa fokus pada keluarganya.', score: 3 },
        { label: 'C', text: 'Mengajaknya bicara tentang kendalanya, lalu menyusun ulang pembagian tugas bersama anggota tim.', score: 5 },
        { label: 'D', text: 'Melaporkan keadaannya kepada atasan agar atasan yang memutuskan penyesuaian tugas untuknya.', score: 2 },
        { label: 'E', text: 'Mengerjakan sendiri bagiannya pada malam hari agar anggota lain tidak terbebani dan proyek tetap aman.', score: 1 },
      ],
      answer: 'C',
      why: 'C mendengar kendalanya langsung dari orangnya, lalu memutuskan pembagian baru bersama tim. A peduli, tetapi menunggu ia meminta bantuan, padahal ia tidak pernah mengeluh. B tampak penuh pengertian, tetapi memutuskan tanpa bertanya kepadanya. D menyerahkan kepada atasan hal yang masih wewenang ketua tim. E tampak berkorban, tetapi menanggung sendiri pekerjaan tim tanpa bekerja sama.',
    },
  },
  {
    id: 'jk-luar',
    subtest: 'TKP',
    topic: 'Jejaring Kerja',
    title: 'Membangun jejaring dengan instansi lain',
    ciri: ['Proaktif lewat jalur resmi, lalu membangun hubungan kerja yang berlanjut.', 'Kenalan pribadi boleh membuka komunikasi, tetapi tidak menggantikan izin resmi.'],
    jebakan: [
      'Meminta data dinas lewat jalur pribadi lebih dulu, suratnya menyusul.',
      'Resmi tetapi pasif: mengirim surat, lalu hanya menunggu.',
      'Menyerahkan kepada atasan hal yang bisa dimulai sendiri.',
    ],
    example: {
      question:
        'Unit Anda memerlukan data dari sebuah dinas di kabupaten lain yang belum pernah bekerja sama dengan kantor Anda. Kebetulan teman kuliah Anda bekerja di dinas itu. Tindakan Anda…',
      options: [
        { label: 'A', text: 'Meminta teman kuliah mengirim datanya lebih dulu, lalu menyusulkan surat resmi setelah data diterima.', score: 2 },
        { label: 'B', text: 'Mengirim surat resmi, lalu meminta teman kuliah mengenalkan Anda kepada petugas pengelola datanya.', score: 5 },
        { label: 'C', text: 'Mengirim surat resmi permintaan data ke dinas itu, lalu menunggu balasan sesuai prosedur mereka.', score: 4 },
        { label: 'D', text: 'Meminta atasan menghubungi pimpinan dinas itu agar permintaan datanya lebih cepat ditanggapi.', score: 3 },
        { label: 'E', text: 'Memakai data tahun lalu dari laporan lama agar tidak perlu merepotkan instansi yang belum dikenal.', score: 1 },
      ],
      answer: 'B',
      why: 'B menempuh jalur resmi dan memakai pertemanan untuk membuka hubungan kerja dengan petugas yang tepat, sehingga kerja sama bisa berlanjut. C resmi, tetapi pasif dan sekali jalan. D membebani atasan untuk hal yang bisa Anda mulai sendiri. A memakai jalur pribadi untuk data dinas sebelum ada izin resmi. E tidak memenuhi kebutuhan data yang sebenarnya.',
    },
  },
  {
    id: 'sb-adaptasi',
    subtest: 'TKP',
    topic: 'Sosial Budaya',
    title: 'Beradaptasi di lingkungan baru',
    ciri: ['Menghormati dan memakai cara setempat, misalnya forum adat dan tokohnya.', 'Membaur langsung dengan warga, bukan hanya mempelajari adatnya dari jauh.'],
    jebakan: [
      'Belajar adat dari bacaan atau rekan: baik, tetapi belum membaur.',
      'Tertib menurut cara kantor, tetapi meminta warga yang menyesuaikan diri.',
      'Menunda tugas sampai merasa siap: tampak hati-hati, tetapi tugas tidak berjalan.',
    ],
    example: {
      question:
        'Anda baru ditempatkan di sebuah desa adat dan ditugasi menyosialisasikan program kantor. Di desa itu, keputusan bersama biasanya diambil lewat musyawarah adat yang dipimpin tokoh setempat. Tindakan Anda…',
      options: [
        { label: 'A', text: 'Mempelajari adat setempat dari rekan kantor yang berasal dari daerah itu sebelum program dimulai.', score: 4 },
        { label: 'B', text: 'Mengundang warga ke kantor kecamatan untuk sosialisasi program agar penyampaiannya cepat dan tertib.', score: 2 },
        { label: 'C', text: 'Menjalankan program sesuai jadwal kantor, lalu menjelaskannya kepada warga di musyawarah berikutnya.', score: 1 },
        { label: 'D', text: 'Mengajukan penundaan program kepada atasan sampai Anda selesai mempelajari adat setempat.', score: 3 },
        { label: 'E', text: 'Ikut musyawarah adat bersama tokoh setempat, lalu menyampaikan program kantor di forum itu.', score: 5 },
      ],
      answer: 'E',
      why: 'E masuk lewat cara warga sendiri mengambil keputusan, bersama tokoh yang mereka hormati. A belajar adatnya, tetapi dari luar dan belum membaur. D menghormati adat, tetapi menunda tugas lebih lama dari perlu. B tertib menurut kantor, tetapi meminta warga datang ke cara kantor. C menjalankan program lebih dulu dan baru menjelaskan sesudahnya.',
    },
  },
  {
    id: 'sb-menghargai',
    subtest: 'TKP',
    topic: 'Sosial Budaya',
    title: 'Menghargai perbedaan dalam kelompok',
    ciri: ['Peka terhadap keyakinan rekan, lalu mencari waktu atau cara agar semua bisa ikut sepenuhnya.', 'Tidak ada yang dikucilkan atau dibuat tidak nyaman.'],
    jebakan: [
      '"Itu urusan pribadi": tampak menghormati, tetapi tidak peduli.',
      'Melibatkan sebagian saja, misalnya hadir sebentar.',
      'Mengajak duduk bersama di depan makanan: tampak ramah, tetapi membebani.',
    ],
    example: {
      question:
        'Tim Anda berencana makan siang bersama di ruang kerja untuk merayakan selesainya proyek. Dua anggota tim sedang berpuasa menurut keyakinan mereka. Anda panitia acaranya. Tindakan Anda…',
      options: [
        { label: 'A', text: 'Tetap mengadakan makan siang, lalu meminta dua rekan yang berpuasa hadir sebentar untuk memberi ucapan.', score: 3 },
        { label: 'B', text: 'Mengadakan makan siang di ruang kerja agar akrab, sambil mempersilakan yang berpuasa ikut duduk bersama.', score: 1 },
        { label: 'C', text: 'Mengusulkan acaranya dimajukan ke pagi hari dengan sambutan dan foto bersama, tanpa makan siang.', score: 4 },
        { label: 'D', text: 'Mengusulkan acaranya diganti menjadi buka puasa bersama agar semua anggota bisa hadir sepenuhnya.', score: 5 },
        { label: 'E', text: 'Mengadakan makan siang sesuai rencana, karena berpuasa adalah urusan pribadi setiap anggota tim.', score: 2 },
      ],
      answer: 'D',
      why: 'D memindahkan perayaan ke waktu yang bisa dinikmati semua orang, termasuk yang berpuasa. C juga membuat semua bisa hadir, tetapi menghapus makan bersama yang dinanti tim. A masih melibatkan yang berpuasa, tetapi hanya sebagai tamu sebentar. E tidak peka: perayaan tim berjalan tanpa memikirkan dua anggotanya. B paling membebani: yang berpuasa diajak duduk di depan makanan yang tidak bisa mereka santap.',
    },
  },
  {
    id: 'tik-adopsi',
    subtest: 'TKP',
    topic: 'Teknologi Informasi & Komunikasi',
    title: 'Memakai teknologi baru di kantor',
    ciri: ['Menguasai teknologi baru, lalu menularkannya sampai rekan bisa memakainya sendiri.', 'Mendukung peralihan yang sudah diputuskan, bukan menahannya.'],
    jebakan: [
      'Mengerjakan bagian rekan: cepat, tetapi membuatnya bergantung.',
      'Mengusulkan pelatihan ulang, padahal yang kurang adalah pendampingan.',
      'Mempertahankan cara lama "supaya tidak tertekan".',
    ],
    example: {
      question:
        'Kantor Anda beralih ke aplikasi persuratan elektronik. Pelatihannya sudah diadakan, tetapi dua rekan senior masih sering salah memakainya sehingga surat mereka tertunda. Anda sudah lancar memakainya. Tindakan Anda…',
      options: [
        { label: 'A', text: 'Menawarkan diri mendampingi kedua rekan senior memakai aplikasinya saat mengirim surat berikutnya.', score: 5 },
        { label: 'B', text: 'Mengusulkan kepada atasan agar diadakan pelatihan ulang aplikasi persuratan bagi seluruh pegawai.', score: 3 },
        { label: 'C', text: 'Membantu memindai dan mengunggah surat kedua rekan senior setiap hari agar suratnya tidak terlambat.', score: 2 },
        { label: 'D', text: 'Mengusulkan agar surat manual tetap diterima selama masa peralihan supaya rekan senior tidak tertekan.', score: 1 },
        { label: 'E', text: 'Membuat panduan bergambar langkah demi langkah, lalu membagikannya kepada semua rekan di grup kantor.', score: 4 },
      ],
      answer: 'A',
      why: 'A membantu tepat pada kesulitannya, dengan praktik langsung saat mereka mengirim surat, sampai mereka bisa. E berguna untuk semua orang, tetapi pelatihan sudah ada dan yang mereka perlukan adalah pendampingan. B mengulang cara yang terbukti belum cukup. C menyelesaikan surat hari ini, tetapi membuat mereka bergantung. D menahan peralihan yang sudah diputuskan kantor.',
    },
  },
  {
    id: 'tik-keamanan',
    subtest: 'TKP',
    topic: 'Teknologi Informasi & Komunikasi',
    title: 'Keamanan data dan tautan mencurigakan',
    ciri: ['Tidak membuka tautan; memeriksa keaslian dan melapor lewat saluran resmi.', 'Melindungi rekan lain, bukan hanya akun sendiri.'],
    jebakan: ['Aman untuk diri sendiri, tetapi tidak melapor.', 'Membalas pengirim untuk meminta bukti.', 'Membuka tautan "hanya untuk memeriksa".'],
    example: {
      question:
        'Anda menerima surel atas nama bagian TI yang meminta Anda memperbarui kata sandi lewat sebuah tautan sebelum pukul 17.00. Alamat pengirimnya mirip alamat resmi kantor, hanya berbeda satu huruf. Tindakan Anda…',
      options: [
        { label: 'A', text: 'Mengirim tangkapan layar surel itu ke grup kantor, lalu menanyakan apakah ada yang tahu keasliannya.', score: 3 },
        { label: 'B', text: 'Tidak membuka tautannya, lalu melaporkan surel itu ke alamat aduan resmi bagian TI sebagai penipuan.', score: 5 },
        { label: 'C', text: 'Membuka tautannya di komputer kantor tanpa mengisi apa pun, hanya untuk memeriksa keasliannya.', score: 1 },
        { label: 'D', text: 'Tidak membuka tautannya, lalu memperbarui kata sandi sendiri lewat portal resmi kantor yang biasa dipakai.', score: 4 },
        { label: 'E', text: 'Membalas surel itu, lalu meminta pengirimnya menunjukkan surat tugas resmi dari kepala bagian TI.', score: 2 },
      ],
      answer: 'B',
      why: 'B aman dan melapor ke saluran resmi, sehingga bagian TI bisa memblokir surel itu sebelum rekan lain tertipu. D aman untuk akun Anda sendiri, tetapi tidak ada yang tahu ada serangan. A memperingatkan rekan, tetapi lewat grup, bukan kepada pihak yang bisa bertindak. E menghubungi penipunya, sehingga alamat Anda terkonfirmasi aktif. C paling berbahaya: membuka tautan saja bisa memasang program jahat.',
    },
  },
  {
    id: 'ar-paham',
    subtest: 'TKP',
    topic: 'Anti Radikalisme',
    title: 'Paham radikal di lingkungan kerja',
    ciri: ['Menolak dengan tegas tetapi santun, tanpa ikut menyebarkan.', 'Menyimpan bukti dan melapor sesuai prosedur, apalagi bila sudah ada yang terpengaruh.'],
    jebakan: [
      'Membantah di grup "agar yang lain tidak terpengaruh": materinya makin tersebar.',
      'Menegur secara pribadi saja, padahal sudah ada yang terpengaruh.',
      'Menyebarkan tangkapan layar ke media sosial: main hakim sendiri.',
    ],
    example: {
      question:
        'Seorang rekan membagikan materi di grup kantor yang mengajak menolak Pancasila dan memusuhi kelompok lain. Beberapa anggota grup mulai menanggapinya dengan setuju. Tindakan Anda…',
      options: [
        { label: 'A', text: 'Membagikan tangkapan layar materinya ke media sosial agar masyarakat waspada terhadap paham radikal.', score: 1 },
        { label: 'B', text: 'Menegurnya secara pribadi, lalu memintanya berhenti membagikan materi itu dan menghapus unggahannya.', score: 4 },
        { label: 'C', text: 'Melaporkannya kepada atasan dengan menyertakan tangkapan layar, tanpa membicarakannya lebih dulu.', score: 3 },
        { label: 'D', text: 'Membalas di grup dengan dalil dan data yang membantah materinya agar anggota lain tidak terpengaruh.', score: 2 },
        { label: 'E', text: 'Menegurnya secara pribadi, lalu menyimpan bukti unggahannya dan melaporkannya kepada atasan Anda.', score: 5 },
      ],
      answer: 'E',
      why: 'E menegur dengan santun, menyimpan bukti, dan menempuh jalur resmi, karena ajakan menolak Pancasila bukan sekadar beda pendapat. B menegur dengan tepat, tetapi urusannya berhenti di antara dua orang, padahal anggota lain sudah ikut setuju. C menempuh jalur resmi tanpa memberi kesempatan dialog. D berniat baik, tetapi debat di grup justru membuat materinya makin dibaca dan suasana memanas. A main hakim sendiri dan ikut menyebarkan materinya ke publik.',
    },
  },
  {
    id: 'ar-provokasi',
    subtest: 'TKP',
    topic: 'Anti Radikalisme',
    title: 'Konten provokatif dan ajakan kekerasan',
    ciri: [
      'Tidak menyebarkan, menyimpan bukti, dan melapor ke pihak yang tepat.',
      'Membaca detailnya: ajakan dengan waktu dan tempat adalah rencana, laporkan ke polisi; konten saja, laporkan ke kanal aduan konten.',
    ],
    jebakan: [
      'Meneruskan "agar orang lain waspada": tetap ikut menyebarkan.',
      'Menghapus video dan pengirimnya: tampak tegas, tetapi buktinya hilang.',
      'Mengingatkan anggota grup tanpa melapor.',
    ],
    example: {
      question: 'Di grup alumni beredar video yang mengajak mengangkat senjata melawan pemerintah, lengkap dengan tanggal dan lokasi pertemuan para pendukungnya. Tindakan Anda…',
      options: [
        { label: 'A', text: 'Menyimpan video beserta tanggal dan lokasinya sebagai bukti, lalu melaporkannya kepada polisi.', score: 5 },
        { label: 'B', text: 'Mengingatkan anggota grup bahwa menyebarkan atau mendukung ajakan kekerasan dapat dipidana.', score: 3 },
        { label: 'C', text: 'Meminta admin grup menghapus video itu dan mengeluarkan pengirimnya agar grup alumni tetap aman.', score: 2 },
        { label: 'D', text: 'Meneruskan video itu ke grup keluarga agar mereka waspada bila menerima ajakan yang serupa.', score: 1 },
        { label: 'E', text: 'Melaporkan video itu ke kanal aduan konten resmi pemerintah dengan menyertakan tautan aslinya.', score: 4 },
      ],
      answer: 'A',
      why: 'A menangkap detail penentunya: ada tanggal dan lokasi pertemuan, jadi ini rencana kekerasan yang perlu ditangani polisi, bukan sekadar konten. E melapor dengan benar, tetapi kanal aduan konten hanya menurunkan videonya. B mencegah anggota terpengaruh, tetapi rencananya tetap berjalan. C tampak tegas, tetapi menghapus bukti yang diperlukan aparat. D berniat memperingatkan, tetapi ikut menyebarkan ajakan kekerasan.',
    },
  },
];
