# Tabel Angka · Tips & Trik TIU · Sketchnote · 1920×1080 · no voice

Episode 9 of Video Pembahasan, Numerik batch (issue #179), on the pilot's template
(`video/deret-angka`). One page of study notes is written while the camera follows the pen from
panel to panel, then pulls back to show the whole page. **No voice.** Every point is written on the
page and held long enough to read.

Content comes from `src/data/trikTiu.ts` (topic Tabel Angka: kenali, urutan, the three tricks
tab-dua-baris, tab-urutan and tab-kolom, jebakan) and `src/domain/trik.ts` (TEMPO: sedang, 70
seconds, on a two-minute dial).

Tabel Angka has no hand-written `coba` question: the app draws a new table each time with the Lab
Pola generator (`src/domain/figural/numgrid.ts`). The film's question is built from the two rows of
tab-dua-baris (2, 3 → 7 and 4, 5 → 21) with a third row 6, 7 → ?, and was checked with the app's
own solver, `tableAnswer`: every reading that fits gives 43 (a × b + 1, a² + b and b² − a agree,
since b = a + 1 in every row). The wrong options are the traps: 15 (a + b + 2) and 19 (a × 2 + b)
fit row 1 only, 44 and 49 are near misses. The column example in panel 5 is the same table
transposed; the solver finds no row reading and gives 43 by columns.

## The page

| Chapter | Panel | What gets written |
|---|---|---|
| Hook | question card (above the panels) | the question, a hand-drawn 3 × 3 table with ? marked, then options A–E; then the title ribbon and a clock with the target |
| Kenali | 1 KENALI | Ciri soal: the `kenali` text and the SEDANG tempo |
| Cara cepat | 2 URUTAN KERJA | the four steps of `urutan`, each with the row it uses; "cocok di satu baris ≠ rumusnya benar" |
| Cara cepat | 3 CONTOH | tab-dua-baris: row 1 fits three formulas; row 2 keeps 4 × 5 + 1 = 21 and strikes the other two; row 3: 6 × 7 + 1 = 43; "opsi C: 43" (boxed); 15 and 19 named as the row-1-only traps |
| Trik lain | 4 URUTAN RUMUS | tab-urutan: the five formula families tried in order on row 1, ticked or crossed; start from multiplication or squares when the third number is much larger |
| Trik lain | 5 BARIS GAGAL: COBA KOLOM | tab-kolom: the transposed table, no row formula fits; the columns ringed, a × b + 1; column 3: 6 × 7 + 1 = 43 |
| Jebakan | 6 JEBAKAN | the two `jebakan` items, the first with a × 2 + b (7 in row 1, 13 in row 2) |
| Penutup | 6 | target ≤ 70 detik · Latihan: Drill Kilat Tabel Angka; pull back to the whole page |

## Look and sound

Look C, "Bingkai biru", and the pilot's `mix.py`, as in `video/silogisme`.
