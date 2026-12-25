# Analogi Figural · Tips & Trik TIU · Sketchnote · 1920×1080 · no voice

Episode 14 of Video Pembahasan, the first of the Figural batch (issue #179), on the pilot's template
(`video/deret-angka`). One page of study notes is written while the camera follows the pen from
panel to panel, then pulls back to show the whole page. **No voice.** Every point is written on the
page and held long enough to read.

Content comes from `src/data/trikTiu.ts` (topic Analogi Figural: kenali, urutan, the three tricks
ana-daftar, ana-unsur and ana-cermin, jebakan) and `src/domain/trik.ts` (TEMPO: sedang, 70 seconds,
on a two-minute dial).

Analogi Figural has no hand-written `coba` question: the app draws its pictures
(`src/domain/figural`). The film's question uses the app's own glyph, an arrow that is black or
white and turned in 45° steps, and was checked with the app's `judgeAnalogy` (`picFeats`): only
option C fits. Picture 1 → 2: turn 90° clockwise, black → white. Picture 3 is the arrow at 45°, so
the answer is a white arrow at 135°. The wrong options are the usual slips: A keeps the colour, B
turns the wrong way (270°), D turns twice, E doubles the arrow. A first try with picture 3 at 90°
was dropped: the solver found two defensible options there.

## The page

| Chapter | Panel | What gets written |
|---|---|---|
| Hook | question card (above the panels) | the stem, the four boxes 1 : 2 = 3 : ?, then options A–E drawn as arrows; then the title ribbon and a clock with the target |
| Kenali | 1 KENALI | Ciri soal: the `kenali` text and the SEDANG tempo |
| Cara cepat | 2 URUTAN KERJA | the four steps of `urutan`, each with what it is in the example; "salin aturan, bukan bentuk" |
| Cara cepat | 3 CONTOH: DAFTAR PERUBAHAN | ana-daftar: picture 1 → 2 with the list of changes (putar 90°, hitam → putih, jumlah tetap); applied to picture 3: 45° + 90° = 135°, putih; the answer picture marked; "jawabannya opsi C" (boxed) |
| Trik lain | 4 SATU UNSUR, SATU PUTARAN | ana-unsur: the five options in a row; colour strikes A, count strikes E, direction strikes B and D; C ticked; "tersisa satu: opsi C" (boxed); ± 45 detik, bukan 90 |
| Trik lain | 5 PUTAR ATAU CERMIN? | ana-cermin: a flag with a dot at the foot of its pole, as it is, turned 90° and mirrored; how the order of points tells them apart; "opsi cermin selalu disiapkan sebagai pengecoh" (boxed) |
| Jebakan | 6 JEBAKAN | the three `jebakan` items, each tied to an option of the question |
| Penutup | 6 | target ≤ 70 detik · Latihan: Drill Kilat Analogi Figural; pull back to the whole page |

## Look and sound

Look C, "Bingkai biru", and the pilot's `mix.py`, as in `video/silogisme`.
