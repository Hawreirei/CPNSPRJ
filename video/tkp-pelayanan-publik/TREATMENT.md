# Pelayanan Publik · Pola Jawaban TKP · Sketchnote · 1920×1080 · no voice

Episode 23 of Video Pembahasan (issue #179) and the first for Pola Jawaban TKP, on the template of the TWK
pages (`video/twk-integritas`): one page of study notes written while the camera follows the pen, then a pull
back to the whole page. **No voice.** Every point is written on the page and held long enough to read.
Chapters as for every Pola Jawaban video: Kenali, Ciri jawaban, Bentuk lain, Jebakan, Penutup. The opening
question is the page's first example word for word. The time is the page's suggestion for TKP with the default
settings (Strategi umum in `src/pages/Trik.tsx`): 40 seconds a question, said as a suggestion.

Content comes from `src/data/polaJawaban.ts`, topic Pelayanan Publik: `pp-keluhan` (score 5 = D) and `pp-adil`
(score 5 = B), each with its `ciri`, `jebakan` and example, and `POLA_SCORING.TKP`.

What a TKP page does that a TWK page does not: no option is wrong, so every option gets its score, 1 to 5, in a
small square (the 5 in yellow), with the reason it scores so, the same reasons as the example's `why`. Most of
those reasons are of the form "sounds good, but…", since the examples were written so that every option is a
reasonable action and the best one is never the longest. Scores are written in Patrick Hand, whose 1 and 5 do
not read as I and S the way Kalam's do.

## The page

| Chapter | Panel | What gets written |
|---|---|---|
| Hook | question card (above the panels) | the angry citizen in three lines (two days late, the file complete and waiting for the head of the section, who is away), then options A–E; then the title ribbon and a clock with ±40 seconds |
| Kenali | 1 KENALI | the question's phrases, the two forms of question in the grid, the five scores in squares: every option scores 1 to 5, none 0, so no question is left empty |
| Ciri jawaban | 2 CIRI JAWABAN TERBAIK | score 5 = the most complete action within one's authority; the three steps (apologise first, get certainty there and then, stay within authority); "minta maaf, lalu beri kepastian" (boxed) |
| Ciri jawaban | 3 CONTOH: SOAL TADI | the deciding detail (the file only waits for the official's initials), A–E each with its score and reason; "nilai 5: opsi D" (boxed) |
| Bentuk lain | 4 BENTUK LAIN: MINTA DIDAHULUKAN | the three `ciri`; a counter and its queue, the older person first by right, the acquaintance cutting in crossed out; "adil untuk semua, dan tetap menolong" |
| Bentuk lain | 5 CONTOH: KENALAN ATASAN | the example in two lines (a dozen citizens and an older person waiting, the service also online), A–E with scores and reasons; "nilai 5: opsi B" (boxed) |
| Jebakan | 6 JEBAKAN | the right procedure without certainty, the shortcut that helps (another official's initials), fair only in part |
| Penutup | 6 | ±40 detik per soal · Latihan 10 soal Pelayanan Publik; pull back to the whole page |

## Look and sound

Look C, "Bingkai biru", and the pilot's `mix.py`, as in `video/silogisme`. A score square sounds as a tick (5),
a cross (1) or a woodblock (2 to 4).
