# Analisis Data · Tips & Trik TIU · Sketchnote · 1920×1080 · no voice

Episode 13 of Video Pembahasan, Numerik batch (issue #179), on the pilot's template
(`video/deret-angka`). One page of study notes is written while the camera follows the pen from
panel to panel, then pulls back to show the whole page. **No voice.** Every point is written on the
page and held long enough to read.

Content comes from `src/data/trikTiu.ts` (topic Analisis Data: kenali, urutan, the four tricks
data-satuan, data-persen, data-lingkaran and data-perkiraan, jebakan) and `src/domain/trik.ts`
(TEMPO: berat, 120 seconds, the whole of a two-minute dial).

Analisis Data has no hand-written `coba` question: the app draws its tables and charts
(`src/domain/dataAnalysis.ts`). The film's question follows that generator's table type (a quantity
per village over two years, percentage change) and uses data-persen's own example, 80 → 100 = 25%,
for the row asked about. The wrong options are the usual slips: 20% (divided by the new value),
15% (another row), 80% and 125% (the ratio either way). The pie chart in panel 5 is data-lingkaran's
example, 72° of 450.

## The page

| Chapter | Panel | What gets written |
|---|---|---|
| Hook | question card (above the panels) | the title line, a hand-drawn table of three villages (2022, 2023), the question, then options A–E; then the title ribbon and a clock with the target |
| Kenali | 1 KENALI | Ciri soal: the `kenali` text and the BERAT tempo |
| Cara cepat | 2 URUTAN KERJA | the four steps of `urutan`, each with what it is in the example; "satuan dulu, baru angka" |
| Cara cepat | 3 CONTOH: PERUBAHAN PERSEN | data-persen: the formula (marked); the Sukamaju row marked; 100 − 80 = 20, 20 ÷ 80 = 25%; "opsi C: 25%" (boxed); 20 ÷ 100 = 20% struck as option B's trap |
| Trik lain | 4 SATUAN DAN PERKIRAAN | data-satuan: "dalam ribuan", percent or amount, the years on the axis; data-perkiraan: Mekarjaya 150 → 180, a fifth, 20%; "hanya satu opsi dekat? selesai" (boxed) |
| Trik lain | 5 GRAFIK LINGKARAN | data-lingkaran: a pie with the 72° slice marked; 360° = 100%, 90°, 72°, 36°; "20% × 450 = 90 pegawai" (boxed) |
| Jebakan | 6 JEBAKAN | the three `jebakan` items |
| Penutup | 6 | target ≤ 120 detik · Latihan: Drill Kilat Analisis Data; pull back to the whole page |

## Look and sound

Look C, "Bingkai biru", and the pilot's `mix.py`, as in `video/silogisme`.
