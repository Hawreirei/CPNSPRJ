import type { Subtest } from './types';

/*
 * What each SKD topic is meant to measure, for the AI writing the questions. The aims are those of
 * the newest SKD decree the product owner has: Keputusan MenPAN-RB Nomor 406 Tahun 2026, Diktum
 * KEDUA (SKD Sekolah Kedinasan 2026, the same SKD as for CPNS; see docs/paket-ujian.md). Every SKD
 * sub-test there assesses "penguasaan pengetahuan dan kemampuan mengimplementasikan" its materials,
 * so TWK questions test applying a value as well as knowing it.
 *
 * Only the aims come from the decree. The question forms after them are the app's own wording of
 * how those aims are usually tested; the decree's pass marks are not used for CPNS.
 */

/** Pancasila, UUD 1945, NKRI and Bhinneka Tunggal Ika are the decree's "pilar negara". */
const PILAR = 'Bagian dari pilar negara: membentuk karakter positif melalui pemahaman DAN pengamalan nilainya.';

/** Bahasa Indonesia as state language; the app has called this topic "Bahasa Indonesia". */
const BAHASA_NEGARA = `Bahasa negara: mampu menggunakan bahasa Indonesia sebagai bahasa persatuan yang sangat penting kedudukannya dalam kehidupan bermasyarakat, berbangsa, dan bernegara.
Bentuk soal: kedudukan dan fungsi bahasa Indonesia sebagai bahasa negara (UUD 1945 Pasal 36) dan bahasa persatuan (Sumpah Pemuda), kewajiban memakai bahasa Indonesia dalam dokumen resmi dan pelayanan publik, serta penerapannya: kalimat efektif, kata baku, dan ejaan dalam surat atau pengumuman instansi.`;

export const TOPIC_AIMS: Partial<Record<Subtest, Record<string, string>>> = {
  TWK: {
    Nasionalisme: `Mampu mewujudkan kepentingan nasional melalui cita-cita dan tujuan yang sama dengan tetap mempertahankan identitas nasional.
Bentuk soal: studi kasus sikap yang mengutamakan kepentingan nasional di atas kepentingan pribadi atau golongan, menjaga identitas nasional (budaya, bahasa, produk dalam negeri), dan makna peristiwa pergerakan nasional.`,
    Integritas: `Mampu menjunjung tinggi kejujuran, ketangguhan, komitmen, dan konsistensi sebagai satu kesatuan sikap untuk mencapai tujuan nasional.
Bentuk soal: studi kasus gratifikasi, konflik kepentingan, kecurangan, dan nilai antikorupsi; konsistensi antara ucapan dan tindakan.`,
    'Bela Negara': `Mampu berperan aktif dalam mempertahankan eksistensi bangsa dan negara.
Bentuk soal: hak dan kewajiban bela negara dalam UUD 1945, nilai dasar bela negara, dan wujud bela negara nonmiliter sesuai profesi dalam kehidupan sehari-hari.`,
    'Pilar Negara': `Mampu membentuk karakter positif melalui pemahaman dan pengamalan nilai-nilai Pancasila, UUD 1945, NKRI, dan Bhinneka Tunggal Ika.
Bentuk soal: pengamalan nilai keempat pilar dalam situasi nyata ("sikap yang mencerminkan ..."), serta kedudukan dan fungsi tiap pilar.`,
    Pancasila: `${PILAR} Bentuk soal: makna dan butir pengamalan tiap sila, Pancasila sebagai dasar negara dan ideologi, serta sejarah perumusannya.`,
    'UUD 1945': `${PILAR} Bentuk soal: isi pasal (hak dan kewajiban warga negara, lembaga negara), alinea Pembukaan, dan perubahan UUD 1945.`,
    NKRI: `${PILAR} Bentuk soal: bentuk negara kesatuan, wilayah dan kedaulatan, otonomi daerah dalam kerangka NKRI, dan ancaman terhadap keutuhan NKRI.`,
    'Bhinneka Tunggal Ika': `${PILAR} Bentuk soal: sikap menghargai keberagaman suku, agama, ras, dan budaya, toleransi, serta asal semboyan dan kedudukannya pada lambang negara.`,
    'Bahasa Indonesia': BAHASA_NEGARA,
    'Bahasa Negara': BAHASA_NEGARA,
    'Sejarah Indonesia':
      'Kaitkan peristiwa sejarah dengan nilai nasionalisme dan identitas nasional, misalnya Kebangkitan Nasional, Sumpah Pemuda, Proklamasi, dan sidang BPUPK/PPKI.',
  },
  TIU: {
    'Analogi Verbal': `Kemampuan verbal (analogi): bernalar melalui perbandingan dua konsep kata yang memiliki hubungan tertentu, lalu memakai hubungan itu pada situasi lain.
Bentuk soal: "A : B = C : ..." atau "A : B = ... : ..."; hubungan misalnya alat-fungsi, bagian-keseluruhan, sebab-akibat, pelaku-hasil, atau tingkatan. Hanya satu opsi yang hubungannya sama persis.`,
    Silogisme: `Kemampuan verbal (silogisme): menarik kesimpulan dari dua pernyataan yang diberikan.
Bentuk soal: dua premis (semua/sebagian/tidak ada, atau jika-maka), lalu pilih kesimpulan yang PASTI benar; sertakan opsi "tidak dapat ditarik kesimpulan" bila cocok.`,
    'Penalaran Analitis': `Kemampuan verbal (analitis): menganalisis informasi yang diberikan dan menarik kesimpulan.
Bentuk soal: beberapa syarat tentang urutan, posisi duduk, jadwal, atau pembagian tugas, lalu pertanyaan yang jawabannya PASTI. Periksa semua susunan yang memenuhi syarat agar tepat satu opsi benar.`,
    Aritmetika: `Kemampuan numerik (berhitung): kemampuan hitung sederhana.
Bentuk soal: operasi bilangan bulat, pecahan, desimal, persen, pangkat, dan akar yang bisa dihitung tanpa kalkulator.`,
    'Deret Angka': `Kemampuan numerik (deret angka): melihat pola hubungan angka.
Bentuk soal: deret dengan pola tambah/kali bertingkat, deret selang-seling, atau dua deret bergabung; tanyakan suku berikutnya atau suku yang hilang.`,
    'Perbandingan Kuantitatif': `Kemampuan numerik (perbandingan kuantitatif): menarik kesimpulan berdasarkan dua data kuantitatif.
Bentuk soal WAJIB: dua besaran P dan Q (dari informasi yang diberikan), lalu "Hubungan P dan Q yang tepat adalah ...". Empat opsi PERSIS berbunyi "P > Q", "P < Q", "P = Q", dan "Hubungan P dan Q tidak dapat ditentukan" (posisinya boleh diacak); opsi kelima berupa hubungan khusus yang SALAH, misalnya "P = 2Q".
Untuk soal ini "mathExpression" adalah P - Q (contoh: "0.25 * 80 - 0.8 * 25"), BUKAN nilai salah satu opsi. Bila jawabannya "tidak dapat ditentukan", kosongkan "mathExpression".`,
    'Soal Cerita': `Kemampuan numerik (soal cerita): analisis kuantitatif dari informasi yang diberikan.
Bentuk soal: masalah sehari-hari (kecepatan, pekerjaan, untung-rugi, campuran, umur, perbandingan senilai/berbalik nilai) yang perlu beberapa langkah.`,
  },
  TKP: {
    'Pelayanan Publik':
      'Mampu menampilkan perilaku keramahtamahan dalam bekerja yang efektif agar bisa memenuhi kebutuhan dan kepuasan orang lain sesuai dengan tugas dan wewenang yang dimiliki.',
    'Jejaring Kerja': 'Mampu membangun dan membina hubungan, bekerja sama, berbagi informasi, dan berkolaborasi dengan orang lain secara efektif.',
    'Sosial Budaya': 'Mampu beradaptasi dan bekerja secara efektif dalam masyarakat majemuk yang terdiri atas beragam agama, suku, budaya, dan sebagainya.',
    'Teknologi Informasi & Komunikasi': 'Mampu memanfaatkan teknologi informasi secara efektif untuk meningkatkan kinerja.',
    Profesionalisme: 'Mampu melaksanakan tugas dan fungsi sesuai dengan tuntutan jabatan.',
    'Anti Radikalisme': `Menjaring pengetahuan peserta tentang anti radikalisme, kecenderungan bersikap, dan bertindak saat menanggapi stimulus dengan beberapa alternatif situasi.
Situasi misalnya: ajakan atau konten di media sosial dan grup percakapan yang menolak Pancasila atau membenarkan kekerasan, hoaks yang memecah belah, rekan atau warga yang mulai bersikap intoleran, atau kegiatan yang mengatasnamakan kelompok tertentu.
Skor tertinggi: tetap setia pada Pancasila dan NKRI, menolak kekerasan dan intoleransi, memverifikasi informasi, mengingatkan dengan cara persuasif, dan melapor ke pihak berwenang sesuai prosedur tanpa main hakim sendiri. Skor rendah: ikut menyebarkan, membiarkan, atau bertindak sendiri secara keras.
JANGAN mengaitkan radikalisme dengan agama, suku, atau kelompok nyata tertentu; pakai gambaran netral seperti "sebuah kelompok".`,
  },
};

/** The aims of the given topics, one block per topic that has one; empty when none has. */
export function topicAims(subtest: Subtest, topics: string[]): string {
  const aims = TOPIC_AIMS[subtest];
  if (!aims) return '';
  const lines = topics.filter((t) => aims[t]).map((t) => `- ${t}: ${aims[t]}`);
  return lines.length ? `Tujuan dan bentuk soal per topik (kisi-kisi SKD terbaru):\n${lines.join('\n')}` : '';
}
