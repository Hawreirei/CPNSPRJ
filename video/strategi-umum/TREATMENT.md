# Strategi umum · Tips & Trik TIU · Sketchnote · 1920×1080 · no voice

Episode 17 of Video Pembahasan (issue #179): the page that opens Tips & Trik TIU, which is not a
question type. Same template as the others (`video/deret-angka`): one page of study notes written
while the camera follows the pen, then a pull back to the whole page. **No voice.**

Content comes from `src/data/trikTiu.ts` (`STRATEGI_TIU`: three passes, five moves, the limit of
tricks) and from what the page works out with the default settings (`DEFAULT_SETTINGS` in
`src/domain/blueprint.ts`: 35 TIU questions, threshold 80, 100 minutes):

- `Facts` in `src/pages/Trik.tsx`: 80 ÷ 5 = 16 correct answers reach the threshold (5 points a
  correct answer), 0 for a wrong or empty answer, ±67 seconds a TIU question on average.
- `Strategi` in the same file: TWK and TKP 40 seconds a question (±20 and ±30 minutes), TIU at the
  targets of each type weighted by the grid (2350 s, ±39 minutes), ±11 minutes left to check.

A learner who changes the settings sees other numbers on the page; the film says it uses the
default ones, and the time-split panel says the split is a suggestion that Pengaturan changes.

The opening question has five options like every other film: the threshold as a number of correct
answers, answer B (16). The wrong options are slips: 20 (four points a question instead of five),
28 (80% of the 35 questions), 35 (every question) and 14, just under the answer.

## The page

| Chapter | Panel | What gets written |
|---|---|---|
| Hook | question card (above the panels) | the threshold question, then options A–E; then the title ribbon and a clock with TIU's ±39 minutes |
| Kenali | 1 TIGA ANGKA PENTING | 16 (80 ÷ 5 = 16), 0 (jangan kosongkan), ±67 detik; "soal tadi: opsi B, 16 soal" (boxed) |
| Cara cepat | 2 PEMBAGIAN WAKTU 100 MENIT | a bar TWK ±20, TIU ±39 (marked), TKP ±30, cek ±11; 40 seconds a TWK or TKP question; TIU by type; "saran, bukan aturan resmi" |
| Cara cepat | 3 TARGET WAKTU PER TIPE | KILAT 35, SEDANG 70, BERAT 120 detik, each with its clock and its types |
| Cara cepat | 4 TIGA LINTASAN | the three `lintasan`; "tidak ada yang dikosongkan" (boxed) |
| Trik lain | 5 LIMA JURUS HITUNG | the five `jurus`, angka satuan with 47 × 53: 7 × 3 = 21 |
| Jebakan | 6 BATAS TRIK | `batas`: units alike, options close; "jalankan urutan kerja sampai satu opsi tersisa" (boxed) |
| Penutup | 6 | every type has its own video; start with the type most often wrong; pull back to the whole page |

## Look and sound

Look C, "Bingkai biru", and the pilot's `mix.py`, as in `video/silogisme`.
