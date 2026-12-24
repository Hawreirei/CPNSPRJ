# Integritas · Pola Jawaban TWK · Sketchnote · 1920×1080 · no voice

Episode 19 of Video Pembahasan (issue #179), on the template of `video/twk-nasionalisme` (Pola Jawaban TWK): one page of study notes written while
the camera follows the pen, then a pull back to the whole page. **No voice.** Every point is written
on the page and held long enough to read. Chapters as for every Pola Jawaban video: Kenali, Ciri
jawaban, Bentuk lain, Jebakan, Penutup. The opening question is the page's first example word for
word; each wrong option is named with the reason the page's `why` or `jebakan` gives. The time is the
page's suggestion for TWK with the default settings (Strategi umum in `src/pages/Trik.tsx`): 40
seconds a question, said as a suggestion. No law numbers on screen (the rule of Kisi-kisi).

Content comes from `src/data/polaJawaban.ts`, topic Integritas: `int-gratifikasi` (answer C) and
`int-jujur` (answer E), each with its `ciri`, `jebakan` and example, and `POLA_SCORING.TWK`.

Version 2: the examples were rewritten after a viewer found the answer was always the longest
option, picked without thinking. The opening questions now carry the detail that decides them, the
five options are of one kind and about one length, the answer is never the longest, and each wrong
option is a mistake that sounds right (good intent, the right choice for the wrong reason, a true
detail that is not the point, a rule meant for another case).

## The page

| Chapter | Panel | What gets written |
|---|---|---|
| Hook | question card (above the panels) | the gift question in three lines (a watch from the winning bidder two days after the award, "ucapan terima kasih"), then options A–E; then the title ribbon and a clock with ±40 seconds |
| Kenali | 1 KENALI | the question's phrases, the two forms of question in the grid, the scoring |
| Ciri jawaban | 2 CIRI JAWABAN TERBAIK | the `ciri` of a gift as steps (decline politely; if taken, report to KPK within 30 working days; KPK decides what becomes of it, not the office or the boss); "tolak, atau laporkan ke KPK" (boxed) |
| Ciri jawaban | 3 CONTOH: SOAL TADI | the key (a gift from the winning bidder is tied to the post), A–E with a cross or a tick and the reason; "jawaban: opsi C" (boxed) |
| Bentuk lain | 4 BENTUK LAIN: JUJUR & KONSISTEN | the three `ciri`; an open eye (watched) = a closed eye (not watched): "perbuatannya sama" |
| Bentuk lain | 5 CONTOH: SISA UANG PERJALANAN DINAS | the example in two lines, A–E with the reasons from `why`; "jawaban: opsi E" (boxed) |
| Jebakan | 6 JEBAKAN | "lelangnya sudah selesai", "sudah biasa" or "for the team", an honest report with the rest of the money spent |
| Penutup | 6 | ±40 detik per soal · Latihan 10 soal Integritas; pull back to the whole page |

## Look and sound

Look C, "Bingkai biru", and the pilot's `mix.py`, as in `video/silogisme`.
