# Matriks Figural · Tips & Trik TIU · Sketchnote · 1920×1080 · no voice

Episode 16 of Video Pembahasan, the last of the Figural batch (issue #179), on the pilot's template
(`video/deret-angka`). One page of study notes is written while the camera follows the pen from
panel to panel, then pulls back to show the whole page. **No voice.** Every point is written on the
page and held long enough to read.

Content comes from `src/data/trikTiu.ts` (topic Matriks Figural: kenali, urutan, the four tricks
mat-baris, mat-sudoku, mat-gabung and mat-dua, jebakan) and `src/domain/trik.ts` (TEMPO: sedang,
70 seconds, on a two-minute dial).

Matriks Figural has no hand-written `coba` question: the app draws its pictures
(`src/domain/figural`). The film's question uses the app's glyph cell (a shape, its fill and a count
of 1 to 3) in a 3 × 3 matrix and was checked with the app's `judgeMatrix` (`picFeats`): only option
B fits. Each row holds a circle, a square and a triangle once (sudoku); the fill is the same along a
row (black, white, black); the count is the column (1, 2, 3). So the empty cell is three black
squares. The wrong options: A and E have the wrong shape, C forgets the colour, D the count.

## The page

| Chapter | Panel | What gets written |
|---|---|---|
| Hook | question card (above the panels) | the stem, the 3 × 3 matrix with its empty cell, then options A–E drawn as cells; then the title ribbon and a clock with the target |
| Kenali | 1 KENALI | Ciri soal: the `kenali` text and the SEDANG tempo |
| Cara cepat | 2 URUTAN KERJA | the four steps of `urutan`, each with what it is in the example; "baris dulu, lalu kolom" |
| Cara cepat | 3 CONTOH: BARIS DULU, LALU KOLOM | mat-baris and mat-sudoku: the matrix again; row 3 and column 3 marked; each shape once a row, one fill a row, the count by column; the answer drawn in the empty cell; "tiga persegi hitam: opsi B" (boxed); option C named as the trap |
| Trik lain | 4 GABUNG ATAU KURANG | mat-gabung: two line cells joined (every line) and taken apart (the lines they share go) |
| Trik lain | 5 2 × 2: KIRI-KANAN SAMA | mat-dua: black circle → white circle above, black square → ? below; "jawabannya persegi putih" (boxed); an analogy in a box |
| Jebakan | 6 JEBAKAN | the two `jebakan` items, the second tied to option C |
| Penutup | 6 | target ≤ 70 detik · Latihan: Drill Kilat Matriks Figural; pull back to the whole page |

## Look and sound

Look C, "Bingkai biru", and the pilot's `mix.py`, as in `video/silogisme`.
