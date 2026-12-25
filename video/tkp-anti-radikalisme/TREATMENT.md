# Anti Radikalisme · Pola Jawaban TKP · Sketchnote · 1920×1080 · no voice

Episode 28 of Video Pembahasan (issue #179), the sixth and last for Pola Jawaban TKP, on the template of
`video/tkp-pelayanan-publik`: one page of study notes written while the camera follows the pen, then a pull back
to the whole page. **No voice.** Every point is written on the page and held long enough to read. Chapters as for
every Pola Jawaban video: Kenali, Ciri jawaban, Bentuk lain, Jebakan, Penutup. The opening question is the page's
first example word for word. The time is the page's suggestion for TKP with the default settings (Strategi umum in
`src/pages/Trik.tsx`): 40 seconds a question, said as a suggestion.

Content comes from `src/data/polaJawaban.ts`, topic Anti Radikalisme: `ar-paham` (score 5 = E) and `ar-provokasi`
(score 5 = A), each with its `ciri`, `jebakan` and example, and `POLA_SCORING.TKP`. Every option gets its score,
1 to 5, in a small square (the 5 in yellow), with the reason it scores so, the same reasons as the example's `why`.

## The page

| Chapter | Panel | What gets written |
|---|---|---|
| Hook | question card (above the panels) | material in the office group urging rejection of Pancasila and hostility to other groups, some members agreeing, in three lines, then options A–E; then the title ribbon and a clock with ±40 seconds |
| Kenali | 1 KENALI | the question's phrases ("Tindakan Anda …", "Sikap Anda …"), the two forms of question in the grid, the five scores in squares |
| Ciri jawaban | 2 CIRI JAWABAN TERBAIK | score 5 = firm but polite, then the official channel; the three steps (a polite rebuke, keep the evidence, report by procedure); "tegur, simpan bukti, laporkan" (boxed) |
| Ciri jawaban | 3 CONTOH: SOAL TADI | the deciding detail (some members have started to agree), A–E each with its score and reason; "nilai 5: opsi E" (boxed) |
| Bentuk lain | 4 BENTUK LAIN: AJAKAN KEKERASAN | the three `ciri`; a video with a play mark, forking on its details: with a date and a place it is a plan, report to the police (ticked); content alone goes to the content complaints channel (ticked); "baca detailnya, lalu lapor ke pihak yang tepat" |
| Bentuk lain | 5 CONTOH: VIDEO DI GRUP ALUMNI | the example in two lines, A–E with scores and reasons; "nilai 5: opsi A" (boxed) |
| Jebakan | 6 JEBAKAN | arguing back in the group, a private rebuke only, deleting the video and its sender |
| Penutup | 6 | ±40 detik per soal · Latihan 10 soal Anti Radikalisme; pull back to the whole page |

## Look and sound

Look C, "Bingkai biru", and the pilot's `mix.py`, as in `video/tkp-pelayanan-publik`. A score square sounds as a
tick (5), a cross (1) or a woodblock (2 to 4).
