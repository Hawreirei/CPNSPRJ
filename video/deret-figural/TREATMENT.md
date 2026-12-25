# Deret Figural · Tips & Trik TIU · Sketchnote · 1920×1080 · no voice

Episode 15 of Video Pembahasan, Figural batch (issue #179), on the pilot's template
(`video/deret-angka`). One page of study notes is written while the camera follows the pen from
panel to panel, then pulls back to show the whole page. **No voice.** Every point is written on the
page and held long enough to read.

Content comes from `src/data/trikTiu.ts` (topic Deret Figural: kenali, urutan, the four tricks
dfig-satu, dfig-langkah, dfig-selang and dfig-orbit, jebakan) and `src/domain/trik.ts` (TEMPO:
sedang, 70 seconds, on a two-minute dial).

Deret Figural has no hand-written `coba` question: the app draws its pictures
(`src/domain/figural`). The film's question uses the app's own glyph, an arrow that is black or
white and turned in 45° steps, and was checked with the app's `judgeSeries` (`termFeats`): only
option D fits. The arrow turns 45° clockwise each picture (0°, 45°, 90°, 135°) while black and white
alternate, so picture 5 is a black arrow at 180°. The wrong options: A repeats picture 4's
direction, B has the right direction and the wrong colour, C copies picture 3, E turns two steps.

## The page

| Chapter | Panel | What gets written |
|---|---|---|
| Hook | question card (above the panels) | the stem, the five boxes 1–4 and ?, then options A–E drawn as arrows; then the title ribbon and a clock with the target |
| Kenali | 1 KENALI | Ciri soal: the `kenali` text and the SEDANG tempo |
| Cara cepat | 2 URUTAN KERJA | the four steps of `urutan`, each with what it is in the example; "satu elemen dulu, baru yang lain" |
| Cara cepat | 3 CONTOH: LACAK SATU ELEMEN | dfig-satu: the four pictures with +45° between them; direction first, 135° + 45° = 180°; then colour, alternating; the answer drawn in the empty box; "jawabannya opsi D" (boxed); option B named as the trap |
| Trik lain | 4 LANGKAH DAN SELANG-SELING | dfig-langkah and dfig-selang: dot counts 1, 4, 2, 5, 3, ? with steps +3, −2, +3, −2; odd and even pictures underlined apart; 1, 2, 3 and 4, 5, 6; "gambar 6: enam titik" (boxed) |
| Trik lain | 5 ORBIT: BERI NOMOR POSISI | dfig-orbit: a frame with places 1–8 clockwise; the dot at 1, 4, 7, 2 marked; +3 per step, 7 + 3 = 10, past 8: 10 − 8 = 2, then 2 + 3 = 5; "berikutnya posisi 5" (boxed) |
| Jebakan | 6 JEBAKAN | the three `jebakan` items |
| Penutup | 6 | target ≤ 70 detik · Latihan: Drill Kilat Deret Figural; pull back to the whole page |

## Look and sound

Look C, "Bingkai biru", and the pilot's `mix.py`, as in `video/silogisme`.
