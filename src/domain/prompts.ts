import { EQUAL_PAIRS, NEAREST_VALUE, NUMERIC_TOPICS, PASSAGE_TOPIC, QUANT_COMPARISON } from './blueprint';
import { isGraded, isSkd, packageOf, scoringOf, specOf } from './examPackage';
import { topicAims } from './materi';
import { modelGuide } from './questionModels';
import type { BatchItem, Difficulty, Question, Subtest } from './types';

/**
 * Every question the app asks for is HOTS (owner's choice): the difficulty sets how deep the
 * reasoning goes, never whether there is any. Stated in the system prompt so it holds for single,
 * multi-sub-test, passage and "similar" requests alike.
 */
export const HOTS_RULES = `SEMUA soal WAJIB bertipe HOTS (Higher Order Thinking Skills): level kognitif C4 menganalisis, C5 mengevaluasi, atau C6 mencipta pada taksonomi Bloom, bukan sekadar mengingat (C1), memahami (C2), atau memakai rumus secara langsung (C3).
- Soal memuat stimulus yang harus diolah lebih dulu: kasus, data, wacana singkat, atau situasi nyata. Jawaban tidak bisa didapat dari hafalan atau dengan mencocokkan kata di soal dengan kata di opsi.
- Peserta harus berpikir paling sedikit dua langkah: memilah informasi yang relevan dari yang tidak, menghubungkan dua konsep atau lebih, menyimpulkan yang tersirat, atau menilai mana yang paling tepat.
- Tingkat kesulitan hanya mengatur kedalaman penalaran; soal berkesulitan "HOTS dasar" tetap menuntut analisis.
- Pengecoh dirancang, bukan diisi: setiap pengecoh adalah jawaban yang dipilih peserta yang melakukan SATU kesalahan berpikir yang khas (menyimpulkan terlalu jauh, membalik sebab-akibat, mengabaikan satu syarat, berhenti satu langkah terlalu cepat, atau memakai aturan yang benar untuk keadaan yang salah). Paling sedikit dua pengecoh hampir benar, sehingga peserta yang setengah paham ragu di antara dua atau tiga opsi terakhir. Hanya peserta yang benar-benar bernalar yang memilih jawaban terbaik.
- Pembahasan menunjukkan jalan berpikirnya langkah demi langkah dan menjelaskan mengapa pengecoh terkuat keliru.
- Bila soal meminta model soal tertentu (misalnya "Nilai yang paling mendekati …" atau "Pasangan yang bernilai sama adalah …"), bentuk model itu tetap diikuti; daya pikirnya ada pada trik penyelesaian yang harus ditemukan peserta.`;

const DIFF_GUIDE: Record<Difficulty, string> = {
  mudah:
    'HOTS dasar (C4 menganalisis: dua langkah penalaran, informasi kuncinya tersirat dalam stimulus; tetap dua pengecoh hampir benar, tidak ada pengecoh yang bisa dibuang tanpa memahami materi)',
  sedang:
    'HOTS (C4–C5: tiga langkah penalaran atau lebih, setara soal SKD terbaru; tiga pengecoh hampir benar dari kesalahan berpikir yang umum, sehingga peserta ragu di antara dua opsi terakhir)',
  sulit:
    'HOTS tinggi (C5–C6: multi-langkah, menggabungkan beberapa konsep atau syarat sekaligus; keempat pengecoh hampir benar, masing-masing hanya keliru pada satu syarat, satu langkah, atau satu detail stimulus)',
};

export const SYSTEM_PROMPT = `Anda adalah penyusun soal latihan SKD CPNS (Seleksi Kompetensi Dasar) yang teliti.
Tulis soal ORISINAL dalam Bahasa Indonesia baku. Jangan menyalin soal resmi BKN atau soal bimbel.
Setiap soal memiliki tepat 5 opsi (A–E). Pembahasan ditulis langkah demi langkah dan jelas untuk belajar mandiri.
Gunakan notasi LaTeX di antara tanda $...$ hanya bila perlu (pecahan, pangkat, akar).
Untuk TWK dan TIU: sebelum menulis, kerjakan sendiri soalnya dan pastikan "answer", kesimpulan pembahasan, dan nilai opsi itu saling cocok. Akhiri pembahasan dengan kalimat "Jawaban: <huruf opsi>." (contoh: "Jawaban: C.").
${HOTS_RULES}
Balas HANYA dengan JSON valid sesuai format yang diminta, tanpa teks lain.`;

/**
 * How options must be written so the answer cannot be picked without solving the question
 * (users found the best TKP answer was always the longest). The validator flags an answer
 * that is clearly the longest (checkGiveaway) and the app asks for a rewrite.
 */
export const GRADED_OPTION_RULES = `Aturan pilihan jawaban (WAJIB, agar peserta benar-benar ragu dan tidak bisa menebak dari bentuknya):
- Kelima opsi setara panjang dan bentuknya: masing-masing satu kalimat tindakan sekitar 10 sampai 20 kata, dengan selisih panjang antaropsi paling banyak sekitar 20%.
- Opsi skor tertinggi TIDAK BOLEH menjadi yang paling panjang, paling rinci, atau satu-satunya yang berisi beberapa langkah. Di sebagian besar soal, opsi terpanjang adalah opsi berskor menengah atau rendah.
- Semua opsi terdengar baik, sopan, dan profesional. Tidak ada opsi yang jelas salah, kasar, malas, atau terang-terangan melanggar aturan. Bedanya ada pada prioritas, urutan langkah, batas kewenangan, atau siapa yang dilibatkan.
- Opsi skor 1 dan 2 juga tindakan aktif yang punya alasan masuk akal, bukan sikap pasif. JANGAN memakai opsi yang berbunyi membiarkan, mengabaikan, diam saja, menghindar, mengeluh, memarahi, atau menolak tanpa alasan; peserta langsung membuangnya. Opsi skor rendah adalah tindakan yang tampak bertanggung jawab tetapi paling bertentangan dengan nilai yang diuji (misalnya menyelesaikan sendiri hal di luar wewenang, menyerahkan semuanya ke atasan, memakai jalan pintas demi kecepatan, atau taat prosedur secara kaku sampai warga dirugikan).
- Setiap opsi mewakili strategi yang berbeda (menyelesaikan sendiri, berkoordinasi, melapor atau meneruskan, menunda untuk mengumpulkan informasi, memberi solusi sementara), dan unsur yang biasanya menandai jawaban terbaik (berkoordinasi, melapor ke atasan, sesuai prosedur, memberi solusi) muncul juga di opsi berskor 2 sampai 4, sehingga peserta harus menimbang urutan dan prioritasnya.
- Contoh pengecoh yang baik: niat baik tetapi melampaui wewenang; cepat tetapi melewati prosedur; taat prosedur tetapi kaku kepada warga; menyerahkan ke atasan padahal bisa diselesaikan sendiri; menunda dengan alasan yang masuk akal.
- Kata sifat positif ("dengan ramah", "sabar", "profesional", "bijaksana") tidak boleh hanya muncul di opsi terbaik; bagi rata ke beberapa opsi atau tidak dipakai sama sekali. Hindari kata ekstrem ("langsung menolak", "membiarkan", "marah", "tidak peduli") yang membuat opsi mudah dibuang.
- Uji akhir: bila peserta bisa menemukan opsi terbaik hanya dengan memilih opsi yang paling panjang, paling sopan, atau paling lengkap, atau bisa membuang opsi skor 1 tanpa membaca situasinya, tulis ulang opsinya.`;

export const KEYED_OPTION_RULES = `Aturan pilihan jawaban (WAJIB, agar jawaban tidak bisa ditebak dari bentuknya dan pengecoh benar-benar menggoda):
- Rancang pengecoh SEBELUM menulis opsi: kerjakan soalnya, catat langkah penalaran yang benar, lalu buat setiap pengecoh dari SATU kesalahan nyata pada langkah tertentu. Setiap pengecoh harus menjadi jawaban yang dipilih peserta yang melakukan kesalahan itu, bukan opsi isian.
- Paling sedikit dua pengecoh hampir benar: benar sebagian, benar secara umum tetapi melanggar satu syarat atau detail di soal, atau jawaban yang benar untuk pertanyaan yang mirip tetapi bukan yang ditanyakan. Pengecoh lainnya dari salah paham yang umum atau fakta yang berdekatan (pasal, sila, tahun, tokoh, lembaga, atau konsep yang mirip). Tidak ada pengecoh yang bisa dibuang tanpa memahami materi, dan tidak ada pengecoh yang jelas tidak berhubungan.
- Kelima opsi sejenis (semua tokoh, semua tahun, semua nilai, semua sikap, dan seterusnya) dengan panjang, susunan kalimat, dan tingkat kerincian setara.
- Opsi benar TIDAK BOLEH selalu yang paling panjang, paling lengkap, atau paling rinci. Di sebagian besar soal, opsi terpanjang adalah pengecoh.
- Ciri bahasa tidak boleh membocorkan kunci:
  • Kata mutlak atau normatif (semua, selalu, pasti, tidak pernah, hanya, harus, sebaiknya) tidak boleh hanya ada di pengecoh, dan kata pelunak (terutama, cenderung, sebagian, kemungkinan, tampaknya) tidak boleh hanya ada di kunci. Bila kunci memakai pelunak, beri pelunak juga pada dua pengecoh atau lebih; sesekali justru kuncilah yang tegas.
  • Syarat atau pengecualian (asalkan, kecuali, hanya bila, selama, dengan syarat) tidak boleh hanya ada di pengecoh sehingga kunci menjadi satu-satunya opsi tanpa syarat. Bila beberapa pengecoh bersyarat, beri juga syarat atau keterangan pada kunci, atau buat sebagian pengecoh tanpa syarat.
  • Pada opsi berpola sikap (boleh/tidak boleh, sah/tidak sah, tepat/tidak tepat, setuju/tidak setuju), seimbangkan polaritasnya (misalnya 3 lawan 2), dan beri paling sedikit satu pengecoh berpolaritas SAMA dengan kunci tetapi dengan alasan atau dasar hukum yang keliru, sehingga peserta harus menilai alasannya, bukan hanya polaritasnya.
  • Kata kunci dari soal tidak boleh hanya muncul di opsi benar; istilah dari stimulus dipakai juga di dua pengecoh atau lebih.
- Pengecoh tidak beralasan emosional atau sepele ("karena menunjukkan rasa cinta", "yang penting tetap …"), tidak bernada negatif berlebihan, dan tidak bersandar pada hal yang sama sekali tidak disebut di soal, sehingga tidak bisa dibuang hanya dari nadanya.
- Jangan memakai "semua benar", "semua salah", atau opsi yang menggabungkan opsi lain.
- Isi "rationale" pada setiap pengecoh: satu kalimat pendek (paling banyak 15 kata) berisi jebakannya dan mengapa keliru, misalnya "Membalik arah implikasi: B tidak menjamin A." Kosongkan "rationale" pada opsi benar.
- Uji akhir: bayangkan peserta yang TIDAK menguasai materi tetapi lihai menebak (memilih opsi terpanjang, opsi tanpa kata mutlak, opsi yang beda sendiri, opsi yang mengulang kata soal, atau opsi yang paling bermoral). Bila ia bisa menemukan kunci atau membuang lebih dari satu pengecoh dengan cara itu, tulis ulang opsinya.`;

/** Where strong distractors come from in each kind of TWK and TIU question. */
export const TWK_DISTRACTORS = `Sumber pengecoh TWK yang kuat: pasal, ayat, sila, butir, atau nilai yang berdekatan (sila kedua dan kelima, Pasal 27 dan Pasal 28D, nilai dasar bela negara yang mirip); lembaga yang wewenangnya bertetangga (MK, MA, dan KY; BPK, BPKP, dan KPK; MPR, DPR, dan DPD; Ombudsman dan KASN); aturan yang benar tetapi untuk keadaan lain; tindakan berniat baik yang tetap melanggar aturan; dan alasan yang benar untuk kesimpulan yang salah atau sebaliknya. Pada soal sikap, keempat pengecoh juga sikap yang terdengar baik; bedanya pada ketepatan dasar hukum, nilai yang paling tercermin, atau prioritasnya.`;

export const TIU_DISTRACTORS = `Sumber pengecoh TIU yang kuat:
- Silogisme dan logika: kesimpulan yang MUNGKIN benar tetapi tidak PASTI; kesimpulan yang baru benar bila arah implikasi dibalik (konvers atau invers); "sebagian" yang dinaikkan menjadi "semua"; negasi yang salah tempat. Opsi "Tidak dapat ditarik kesimpulan" sesekali menjadi kunci dan sesekali pengecoh, bukan pengisi.
- Penalaran analitis: susunan yang memenuhi semua syarat kecuali satu (biasanya syarat terakhir atau yang tersirat), dan pernyataan yang benar di salah satu susunan yang mungkin tetapi tidak di semuanya.
- Penalaran induktif dan bacaan: pernyataan yang benar di dunia nyata tetapi tidak didukung data; yang hanya menjelaskan sebagian data; yang membalik sebab-akibat; yang hanya mengulang fakta tanpa menyimpulkan; dan generalisasi yang sedikit terlalu luas. Jangan membuat pengecoh yang hanya ditandai kata mutlak atau saran ("sebaiknya …"); kekeliruannya harus terlihat dari isi data.
- Hitungan dan deret: setiap pengecoh adalah hasil SATU kesalahan yang khas: berhenti satu langkah lebih awal, memakai dasar persentase yang salah, menjumlahkan diskon bertingkat, salah urutan operasi, tertukar KPK dan FPB, salah satuan, atau hanya mengikuti satu dari dua pola deret. Nilainya berdekatan dengan kunci (umumnya dalam selisih 30%) dan bentuknya sama (bulat atau desimal, satuan, jumlah digit). Jangan menyusun opsi sebagai deret berjarak sama dengan kunci tepat di tengahnya, dan jangan membuat kunci satu-satunya angka yang berbeda bentuk.`;

/**
 * Sub-tests of an imported exam package: what the package file says, nothing more. The package's
 * own name and source are given so the model writes for that exam, not for SKD.
 */
function packageGuide(subtest: Subtest, topics: string[]): string {
  const spec = specOf(subtest);
  const pkg = packageOf(subtest);
  const r = spec.scoring;
  const what = spec.fromJobTitle
    ? `Soal menguji kompetensi teknis yang dibutuhkan untuk jabatan ${topics.map((t) => `"${t}"`).join(', ')}: pengetahuan, aturan, dan keterampilan kerja jabatan itu. Isi kolom "topic" dengan nama jabatan tersebut.
Jika Anda tidak yakin suatu aturan atau angka benar, isi "confidence": "low". Jangan mengarang nomor peraturan.`
    : `Topik: ${topics.map((t) => `"${t}"`).join(', ')}.`;
  const scoring =
    r.kind === 'keyed'
      ? `Hanya satu opsi benar; pengecoh harus masuk akal.\n${KEYED_OPTION_RULES}`
      : `Kelima opsi adalah tindakan atau jawaban yang masuk akal. Setiap opsi WAJIB punya "score" ${r.min} sampai ${r.max}; tepat satu opsi mendapat skor ${r.max}. Pembahasan menjelaskan alasan skor tiap opsi. Tidak perlu "answer".\n${GRADED_OPTION_RULES}`;
  return `Sub-tes: ${subtest} (${spec.name}) untuk ${pkg.name}. Ini BUKAN soal SKD CPNS.${spec.guide ? `\nTujuan sub-tes: ${spec.guide}` : ''}
${what}
${scoring}`;
}

function subtestGuide(subtest: Subtest, topics: string[]): string {
  if (!isSkd(packageOf(subtest))) return packageGuide(subtest, topics);
  const aims = topicAims(subtest, topics);
  return aims ? `${skdGuide(subtest, topics)}\n${aims}` : skdGuide(subtest, topics);
}

function skdGuide(subtest: Subtest, topics: string[]): string {
  const list = topics.map((t) => `"${t}"`).join(', ');
  if (subtest === 'TWK') {
    return `Sub-tes: TWK (Tes Wawasan Kebangsaan). Topik: ${list}.
SETIAP soal berbentuk studi kasus atau stimulus (peristiwa, kebijakan, kutipan teks, atau situasi di masyarakat atau tempat kerja) yang menuntut peserta menganalisis atau menilai penerapan nilai, konsep, atau dasar hukum. Jangan menulis soal hafalan langsung (tanggal, nama tokoh, bunyi pasal, atau isi sila tanpa konteks); pengetahuan itu dipakai untuk menalar kasusnya.
Hanya satu opsi benar; pengecoh harus masuk akal.
${KEYED_OPTION_RULES}
${TWK_DISTRACTORS}
WAJIB isi "reference" dengan rujukan spesifik (contoh: "Sila ke-3 Pancasila", "UUD 1945 Pasal 27 ayat (3)", "Sumpah Pemuda 28 Oktober 1928").
Jika Anda tidak yakin fakta atau nomor pasal benar, isi "confidence": "low". Jangan mengarang nomor pasal.`;
  }
  if (subtest === 'TIU') {
    // Quantitative comparison (P - Q), equal pairs and nearest value have their own rule for the
    // expression, given with their aims.
    const numeric = topics.filter((t) => NUMERIC_TOPICS.has(t) && !OWN_EXPRESSION.has(t));
    return `Sub-tes: TIU (Tes Intelegensia Umum). Topik: ${list}.
Hanya satu opsi benar.
${KEYED_OPTION_RULES}
Silogisme dari dua atau tiga premis sesuai kisi-kisi, dengan kuantor atau negasi yang menjebak (sebagian, tidak ada, bukan) dan kesimpulan yang harus diuji, bukan disalin. Penalaran induktif meminta kesimpulan yang paling mungkin dari beberapa fakta khusus, dengan pengecoh yang menyimpulkan berlebihan. Penalaran analitis memakai tiga syarat atau lebih. Soal hitungan tanpa model yang ditetapkan dibungkus dalam konteks dan memerlukan dua operasi atau lebih, bukan satu operasi langsung (soal yang menyebut modelnya mengikuti bentuk model itu, misalnya hitungan perkiraan dan selisih kuadrat tanpa cerita); deret angka memakai pola berlapis (dua pola selang-seling, pola tingkat dua, atau gabungan operasi).
${TIU_DISTRACTORS}${
      numeric.length
        ? `
Untuk soal bertopik numerik (${numeric.join(', ')}): WAJIB isi "mathExpression", yaitu ekspresi matematika murni (sintaks mathjs, gunakan * dan /, titik sebagai desimal, tanpa pemisah ribuan, tanpa satuan, tanpa teks) yang hasilnya PERSIS nilai jawaban benar. Contoh: "(1200000 * 0.15) + 50000".
Teks opsi berisi angka (boleh dengan satuan atau "Rp"); hanya satu opsi yang bernilai sama dengan hasil ekspresi.
Untuk deret angka, ekspresi menghitung suku berikutnya, contoh: "48 * 2".`
        : ''
    }`;
  }
  return `Sub-tes: TKP (Tes Karakteristik Pribadi). Aspek: ${list}.
Tulis situasi kerja ASN yang realistis. Kelima opsi adalah tindakan yang masuk akal (hindari opsi yang jelas konyol).
Setiap opsi WAJIB punya "score" 1 sampai 5, dan kelima skor HARUS berbeda (tepat satu skor 5, satu 4, satu 3, satu 2, satu 1).
Skor mencerminkan nilai pelayanan publik, integritas, dan profesionalisme ASN. Acak posisi opsi terbaik.
Pembahasan menjelaskan alasan skor tiap opsi. Tidak perlu "answer".
${GRADED_OPTION_RULES}
Untuk SETIAP soal, skor 5 dan skor 4 harus sama-sama tampak benar; peserta baru bisa membedakannya bila memahami nilai pelayanan publik dan batas kewenangan ASN.
SETIAP soal berupa DILEMA: dua atau lebih opsi sama-sama tampak baik (misalnya cepat tetapi melanggar prosedur, atau taat prosedur tetapi mengabaikan warga), sehingga pembeda skor 5 dan 4 halus tetapi bisa dijelaskan. Situasinya memuat beberapa kepentingan yang bertabrakan (warga, atasan, rekan, aturan, waktu), dan opsi terbaik adalah yang menyeimbangkannya, bukan yang paling ideal di atas kertas. Pada soal sulit, dilemanya melibatkan tiga kepentingan atau lebih, dan setiap opsi WAJIB punya "rationale": satu kalimat mengapa opsi itu mendapat skornya.`;
}

/** What each option carries besides its text: a score for graded sub-tests, the trap behind a distractor for keyed ones. */
function optionExtras(subtest: Subtest): string {
  if (subtest === 'TKP') return ', "score": 3, "rationale": "alasan skor (wajib untuk soal sulit)"';
  if (isGraded(subtest)) return ', "score": 3';
  return ', "rationale": "jebakan pengecoh dan mengapa keliru (kosongkan untuk opsi benar)"';
}

function formatSpec(subtest: Subtest): string {
  const base = `{
  "questions": [
    {
      "topic": "topik sesuai daftar",
      "stem": "teks soal",
      "options": [
        {"label": "A", "text": "..."${optionExtras(subtest)}},
        ... total 5 opsi A-E
      ],${!isGraded(subtest) ? '\n      "answer": "C",' : ''}
      "explanation": "pembahasan langkah demi langkah",${subtest === 'TWK' ? '\n      "reference": "rujukan",' : ''}${
        subtest === 'TIU' ? '\n      "mathExpression": "hanya untuk soal numerik",' : ''
      }
      "confidence": "high"
    }
  ]
}`;
  return base;
}

/** Numeric topics whose "mathExpression" is not simply the answer's value. */
const OWN_EXPRESSION = new Set([QUANT_COMPARISON, EQUAL_PAIRS, NEAREST_VALUE]);

/** One line of a request's question list: topic, model when it has one, and difficulty. */
const itemLine = (it: BatchItem) => `topik "${it.topic}"${it.model ? `, model "${it.model}"` : ''}, kesulitan ${DIFF_GUIDE[it.difficulty]}`;

export function buildPrompt(opts: { subtest: Subtest; items: BatchItem[]; avoid?: string[]; basedOn?: Question[]; instruction?: string }): string {
  const topics = [...new Set(opts.items.map((i) => i.topic))];
  const parts = [
    subtestGuide(opts.subtest, topics),
    `Buat ${opts.items.length} soal yang berbeda satu sama lain, berurutan sesuai daftar ini:\n` + opts.items.map((it, i) => `${i + 1}. ${itemLine(it)}`).join('\n'),
  ];
  const models = modelGuide(opts.subtest, opts.items);
  if (models) parts.push(models);
  if (opts.basedOn?.length) {
    parts.push(
      `Setiap soal baru meniru gaya, topik, dan tingkat kesulitan soal contoh bernomor sama, tetapi dengan isi, angka, dan konteks berbeda:\n` +
        opts.basedOn.map((q, i) => `${i + 1}. ${q.stem}`).join('\n'),
    );
  }
  if (opts.instruction) parts.push(`Instruksi tambahan dari pengguna: ${opts.instruction}`);
  if (opts.avoid?.length) {
    parts.push(
      `Jangan mengulang soal yang mirip dengan ini:\n- ${opts.avoid
        .slice(0, 15)
        .map((s) => s.slice(0, 120))
        .join('\n- ')}`,
    );
  }
  parts.push(`Format JSON:\n${formatSpec(opts.subtest)}`);
  return parts.join('\n\n');
}

/**
 * One request covering several sub-tests (used on rationed free-tier keys).
 * Every question carries its "subtest" so the reply can be split again.
 */
export function buildMultiPrompt(parts: { subtest: Subtest; items: BatchItem[]; avoid?: string[] }[]): string {
  const total = parts.reduce((n, p) => n + p.items.length, 0);
  const sections = parts.map((p, k) => {
    const lines = [
      `=== Bagian ${k + 1}: ${p.items.length} soal ${p.subtest} (isi "subtest": "${p.subtest}") ===`,
      subtestGuide(p.subtest, [...new Set(p.items.map((i) => i.topic))]),
      `Daftar soal ${p.subtest}, berurutan:\n` + p.items.map((it, i) => `${i + 1}. ${itemLine(it)}`).join('\n'),
      modelGuide(p.subtest, p.items),
    ];
    if (p.avoid?.length)
      lines.push(
        `Jangan mengulang soal ${p.subtest} yang mirip dengan ini:\n- ${p.avoid
          .slice(0, 8)
          .map((s) => s.slice(0, 100))
          .join('\n- ')}`,
      );
    return lines.filter(Boolean).join('\n');
  });
  const example = parts
    .map(
      (p) =>
        // Graded sub-tests (TKP, PPPK Manajerial, Sosial Kultural…) score every option and have no "answer".
        `    {"subtest": "${p.subtest}", "topic": "...", "stem": "...", "options": [{"label": "A", "text": "..."${isGraded(p.subtest) ? ', "score": 3' : ', "rationale": "jebakan pengecoh"'}}, ... 5 opsi A-E],${
          !isGraded(p.subtest) ? ' "answer": "C",' : ''
        } "explanation": "...",${p.subtest === 'TWK' ? ' "reference": "...",' : ''}${p.subtest === 'TIU' ? ' "mathExpression": "hanya untuk soal numerik",' : ''} "confidence": "high"}`,
    )
    .join(',\n');
  return `Buat total ${total} soal yang berbeda satu sama lain dari ${parts.length} sub-tes berikut. Ikuti aturan tiap bagian.
Setiap soal WAJIB punya field "subtest". Urutkan soal per bagian sesuai urutan di bawah.

${sections.join('\n\n')}

Format JSON (satu daftar berisi semua ${total} soal):
{
  "questions": [
${example},
    ...
  ]
}`;
}

/**
 * Reading passages, each with several questions about it. The lines "Wacana N: K soal" say how many
 * questions each passage needs; a reply with other counts is rejected as a whole.
 */
export function buildPassagePrompt(opts: { items: BatchItem[]; sizes: number[]; avoid?: string[] }): string {
  let k = 0;
  const plan = opts.sizes
    .map((n, i) => {
      const level = opts.items[k].difficulty;
      k += n;
      return `Wacana ${i + 1}: ${n} soal, kesulitan ${DIFF_GUIDE[level]}`;
    })
    .join('\n');
  const parts = [
    `Sub-tes: TIU (Tes Intelegensia Umum). Topik: "Pemahaman Bacaan".
Tulis wacana ORISINAL berbahasa Indonesia baku, 150 sampai 250 kata, bertema pelayanan publik, kebijakan, lingkungan, ekonomi, atau sosial budaya. Jangan menyalin teks yang sudah ada.
Setiap soal harus bisa dijawab HANYA dari isi wacananya dan menuntut penalaran atas wacana: simpulan yang tersirat, asumsi penulis, pernyataan yang memperkuat atau melemahkan gagasan, implikasi, atau penilaian atas argumen. Jangan bertanya informasi tersurat yang jawabannya bisa disalin dari satu kalimat. Hanya satu opsi benar.
Pengecoh bacaan yang kuat: pernyataan yang benar di dunia nyata tetapi tidak dinyatakan atau tersirat di wacana; yang hanya benar untuk sebagian paragraf; yang membalik sebab-akibat atau perbandingan di wacana; yang memakai kata-kata wacana tetapi maknanya bergeser; dan simpulan yang sedikit melampaui isi wacana. Pengecoh memakai istilah dari wacana sebanyak kunci, dan kekeliruannya hanya terlihat bila wacana dibaca cermat, bukan dari kata mutlak atau nadanya.
${KEYED_OPTION_RULES}
Variasikan jenis pertanyaan di dalam satu wacana. Akhiri pembahasan dengan kalimat "Jawaban: <huruf opsi>.".
${topicAims('TIU', [PASSAGE_TOPIC])}`,
    `Buat ${opts.sizes.length} wacana berbeda, berurutan sesuai daftar ini, masing-masing dengan TEPAT jumlah soal yang diminta:\n${plan}`,
  ];
  if (opts.avoid?.length)
    parts.push(
      `Jangan mengulang wacana atau soal yang mirip dengan ini:\n- ${opts.avoid
        .slice(0, 10)
        .map((s) => s.slice(0, 120))
        .join('\n- ')}`,
    );
  parts.push(`Format JSON:
{
  "passages": [
    {
      "title": "judul singkat wacana",
      "text": "isi wacana",
      "questions": [
        {
          "stem": "pertanyaan tentang wacana",
          "options": [{"label": "A", "text": "...", "rationale": "jebakan pengecoh (kosongkan untuk opsi benar)"}, ... total 5 opsi A-E],
          "answer": "C",
          "explanation": "pembahasan yang menunjuk kalimat pendukung di wacana",
          "confidence": "high"
        }
      ]
    }
  ]
}`);
  return parts.join('\n\n');
}

/** The reading passage a question belongs to, as prompt text; empty for standalone questions. */
const passageBlock = (q: Pick<Question, 'passage'>) =>
  q.passage ? `Soal ini menyertai wacana berikut (wacananya tidak diubah dan tidak perlu ditulis ulang):\n"${q.passage.text}"\n\n` : '';

/** What a rewrite does when the learner gives no instruction: mostly, harder distractors. */
export const REWRITE_DEFAULT =
  'perbaiki kejelasan, lalu perkuat pengecohnya: ganti setiap pengecoh yang bisa dibuang tanpa memahami materi dengan pengecoh hampir benar dari kesalahan berpikir yang khas, sesuai aturan pilihan jawaban di atas';

export function buildRewritePrompt(q: Question, instruction: string): string {
  return `${subtestGuide(q.subtest, [q.topic])}

${passageBlock(q)}Tulis ulang soal berikut. Pertahankan topik dan tingkat kesulitan (${q.difficulty}).
Instruksi: ${instruction || REWRITE_DEFAULT}.

Soal asli:
${JSON.stringify({ stem: q.stem, options: q.options.map(({ label, text, score, rationale }) => ({ label, text, score, rationale })), answer: q.answer, explanation: q.explanation, reference: q.reference })}

Kembalikan tepat 1 soal dalam format JSON:
${formatSpec(q.subtest)}`;
}

/** Ask the model to fix questions whose key, explanation and calculation disagree. */
export function buildRepairPrompt(subtest: Subtest, questions: Question[]): string {
  const rule = scoringOf(subtest);
  const list = questions
    .map((q, i) => {
      const problems = q.flags.filter((f) => f.severity === 'warn').map((f) => f.message);
      const data = {
        stem: q.stem,
        options: q.options.map(({ label, text, score }) => (rule.kind === 'graded' ? { label, text, score } : { label, text })),
        answer: rule.kind === 'graded' ? undefined : q.answer,
        explanation: q.explanation,
        reference: q.reference,
        mathExpression: q.mathExpression,
      };
      return `${i + 1}. Masalah: ${problems.join(' ')}\n${passageBlock(q)}${JSON.stringify(data)}`;
    })
    .join('\n\n');
  return `${subtestGuide(subtest, [...new Set(questions.map((q) => q.topic))])}

${
  rule.kind === 'graded'
    ? `Soal-soal berikut ditandai "perlu dicek"; masalah tiap soal tertulis di atas datanya.
Perbaiki setiap soal sesuai masalahnya: beri SETIAP opsi "score" ${rule.min} sampai ${rule.max} di dalam objek opsinya (bukan hanya di pembahasan), tepat satu opsi mendapat skor ${rule.max}, dan pembahasan menyebut skor yang sama untuk tiap opsi.`
    : `Soal-soal berikut ditandai "perlu dicek"; masalah tiap soal tertulis di atas datanya.
Perbaiki setiap soal sesuai masalahnya: kerjakan ulang dengan teliti, pastikan tepat satu opsi benar, "answer" menunjuk opsi itu, dan pembahasan menyimpulkan opsi dan nilai yang sama${
        subtest === 'TIU' ? '; untuk soal hitungan, "mathExpression" (sintaks mathjs, titik sebagai desimal) harus menghasilkan nilai opsi benar' : ''
      }${subtest === 'TWK' ? '; isi "reference" dengan rujukan spesifik yang Anda yakini benar' : ''}.`
}
Bila masalahnya pengecoh mudah dibuang atau kunci mudah dikenali dari ciri bahasanya (kata mutlak, syarat, polaritas, nada, atau letaknya di tengah deret angka): tulis ulang opsi yang disebut sesuai aturan pilihan jawaban di atas, jadikan pengecohnya hampir benar dari kesalahan berpikir yang khas, dan pertahankan isi soal serta kuncinya bila sudah tepat.
Bila masalahnya pilihan jawaban mudah ditebak karena jawaban terbaik paling panjang: tulis ulang kelima opsi agar setara panjang dan bentuknya sesuai aturan pilihan jawaban di atas. Pertahankan isi soal, kunci, dan skor tiap tindakan bila sudah tepat, lalu sesuaikan pembahasannya.
Bila soal dilaporkan pengguna, tangani isi laporannya. Bila Anda ragu akan suatu fakta, ganti isi soal dengan fakta yang Anda yakini; jangan mengarang nomor pasal atau tahun.
Boleh mengubah angka pada soal atau opsi bila perlu. Pertahankan topik dan tingkat kesulitan. Kembalikan ${questions.length} soal dengan urutan yang sama.

${list}

Format JSON:
${formatSpec(subtest)}`;
}

export const CHECK_SYSTEM_PROMPT = `Anda penguji soal latihan SKD CPNS yang teliti dan independen.
Kerjakan setiap soal sendiri dari awal. Kunci jawaban tidak diberikan; jangan menebak berdasarkan pola.
Balas HANYA dengan JSON valid sesuai format yang diminta, tanpa teks lain.`;

/** Questions for a second model to answer blind: stems and options only, no key, no explanation, no TKP scores. */
export function buildCrossCheckPrompt(subtest: Subtest, questions: Pick<Question, 'stem' | 'options' | 'passage'>[]): string {
  const task =
    subtest === 'TKP'
      ? 'Untuk setiap soal TKP (situasi kerja ASN), pilih SATU tindakan yang paling tepat menurut nilai pelayanan publik, integritas, dan profesionalisme ASN.'
      : isGraded(subtest)
        ? `Untuk setiap soal ${subtest} (${specOf(subtest).name}), pilih SATU opsi yang paling tepat.`
        : `Untuk setiap soal ${subtest}, pilih SATU opsi yang benar.`;
  const list = questions
    // A reading question can only be answered with its passage, given inline on the question's line.
    .map(
      (q, i) =>
        `${i + 1}. ${q.passage ? `[Bacaan: ${q.passage.text.replace(/\s*\n\s*/g, ' ')}] ` : ''}${q.stem.replace(/\s*\n\s*/g, ' ')}\n${q.options.map((o) => `${o.label}. ${o.figure ? '[gambar]' : o.text}`).join('\n')}`,
    )
    .join('\n\n');
  return `${task}
Beri alasan singkat (satu kalimat) untuk setiap jawaban.

${list}

Format JSON:
{"answers": [{"no": 1, "answer": "C", "reason": "alasan singkat"}, ...]} untuk semua ${questions.length} soal.`;
}
