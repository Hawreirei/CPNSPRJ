# Bela Negara · Pola Jawaban TWK · Sketchnote · 1920×1080 · no voice

Episode 20 of Video Pembahasan (issue #179), on the template of `video/twk-nasionalisme` (Pola Jawaban TWK): one page of study notes written while
the camera follows the pen, then a pull back to the whole page. **No voice.** Every point is written
on the page and held long enough to read. Chapters as for every Pola Jawaban video: Kenali, Ciri
jawaban, Bentuk lain, Jebakan, Penutup. The opening question is the page's first example word for
word; each wrong option is named with the reason the page's `why` or `jebakan` gives. The time is the
page's suggestion for TWK with the default settings (Strategi umum in `src/pages/Trik.tsx`): 40
seconds a question, said as a suggestion. No law numbers on screen (the rule of Kisi-kisi).

Content comes from `src/data/polaJawaban.ts`, topic Bela Negara: `bn-nilai-dasar` (answer D) and
`bn-nonmiliter` (answer A), each with its `ciri`, `jebakan` and example, and `POLA_SCORING.TWK`. The
five basic values are written without the law they come from.

Version 2: the examples were rewritten after a viewer found the answer was always the longest
option, picked without thinking. The opening questions now carry the detail that decides them, the
five options are of one kind and about one length, the answer is never the longest, and each wrong
option is a mistake that sounds right (good intent, the right choice for the wrong reason, a true
detail that is not the point, a rule meant for another case).

## The page

| Chapter | Panel | What gets written |
|---|---|---|
| Hook | question card (above the panels) | the doctor on the outer island in four lines (duty done, twice the pay in town, no replacement yet), then options A–E, each a value with a reason; then the title ribbon and a clock with ±40 seconds |
| Kenali | 1 KENALI | the question's forms (the value most shown, or the first action), the two forms of question in the grid, the scoring |
| Ciri jawaban | 2 CIRI JAWABAN TERBAIK | defending the country through one's work; the five basic values, numbered; "yang paling tercermin: cari detail penentunya" (boxed) |
| Ciri jawaban | 3 CONTOH: SOAL TADI | the deciding detail (giving up twice the pay), A–E with a cross or a tick and the reason from `why`; "jawaban: opsi D" (boxed) |
| Bentuk lain | 4 BENTUK LAIN: ANCAMAN NONMILITER | the threats (siber, narkoba, bencana); act within one's authority; lapor → amankan bukti → cegah meluas |
| Bentuk lain | 5 CONTOH: AKUN KANTOR DIRETAS | the example in two lines, A–E with the reasons from `why`; "jawaban: opsi A" (boxed) |
| Jebakan | 6 JEBAKAN | a value that also shows but is not the one the detail decides, deleting the posts, acting outside one's authority |
| Penutup | 6 | ±40 detik per soal · Latihan 10 soal Bela Negara; pull back to the whole page |

## Look and sound

Look C, "Bingkai biru", and the pilot's `mix.py`, as in `video/silogisme`.
