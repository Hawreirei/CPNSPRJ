# Bahasa Indonesia · Pola Jawaban TWK · Sketchnote · 1920×1080 · no voice

Episode 22 of Video Pembahasan (issue #179), on the template of `video/twk-nasionalisme` (Pola Jawaban TWK): one page of study notes written while
the camera follows the pen, then a pull back to the whole page. **No voice.** Every point is written
on the page and held long enough to read. Chapters as for every Pola Jawaban video: Kenali, Ciri
jawaban, Bentuk lain, Jebakan, Penutup. The opening question is the page's first example word for
word; each wrong option is named with the reason the page's `why` or `jebakan` gives. The time is the
page's suggestion for TWK with the default settings (Strategi umum in `src/pages/Trik.tsx`): 40
seconds a question, said as a suggestion.

Content comes from `src/data/polaJawaban.ts`, topic Bahasa Indonesia: `bi-ide-pokok` (answer C),
`bi-simpulan` (answer E) and `bi-kalimat-efektif` (answer A), each with its `ciri`, `jebakan` and
example, and `POLA_SCORING.TWK`. Three forms of question, so the two Bentuk lain panels each hold a
form's `ciri` and its example. The opening paragraph takes four lines, so the panels sit lower on
this page than on the other TWK pages (`PY`).

Version 2: the examples were rewritten after a viewer found the answer was always the longest
option, picked without thinking. The opening questions now carry the detail that decides them, the
five options are of one kind and about one length, the answer is never the longest, and each wrong
option is a mistake that sounds right (good intent, the right choice for the wrong reason, a true
detail that is not the point, a rule meant for another case).

## The page

| Chapter | Panel | What gets written |
|---|---|---|
| Hook | question card (above the panels) | the plastic paragraph in three lines (the main sentence last, after "Dengan demikian"), the question, then options A–E; then the title ribbon and a clock with ±40 seconds |
| Kenali | 1 KENALI | a reading question, the three forms of question in the grid, the scoring |
| Ciri jawaban | 2 CIRI JAWABAN: IDE POKOK | the three `ciri` of the main idea; two paragraphs as lines, deductive (main sentence first) and inductive (last) |
| Ciri jawaban | 3 CONTOH: SOAL TADI | sentences 1 and 2 give details, sentence 3 concludes, and the answer says it in other words; A–E, each detail named by its sentence; "jawaban: opsi C" (boxed) |
| Bentuk lain | 4 BENTUK LAIN: SIMPULAN BACAAN | the two `ciri`, the text in two lines, A–E with the reasons from `why` (one true but from one sentence only); "jawaban: opsi E" (boxed) |
| Bentuk lain | 5 BENTUK LAIN: KALIMAT EFEKTIF | the three `ciri`, the five sentences with what is wrong with each ("membahas tentang", "Bagi … diharapkan", "saling … satu sama lain"); "jawaban: opsi A" (boxed) |
| Jebakan | 6 JEBAKAN | a true detail that is not the point, true but from one sentence, formal but without a subject |
| Penutup | 6 | ±40 detik per soal · Latihan 10 soal Bahasa Indonesia; pull back to the whole page |

## Look and sound

Look C, "Bingkai biru", and the pilot's `mix.py`, as in `video/silogisme`.
