# Silogisme · Tips & Trik TIU · Sketchnote · 1920×1080 · no voice

Episode 2 of Video Pembahasan (issue #178, Verbal batch), on the pilot's template (`video/deret-angka`).
One page of study notes is written while the camera follows the pen from panel to panel, then
pulls back to show the whole page. **No voice.** Every point is written on the page and held long
enough to read. The sound is only the pen and the same light, synthesized score.

Content comes from `src/data/trikTiu.ts` (topic Silogisme: kenali, urutan, the four tricks
silo-huruf, silo-sebagian, silo-negatif and silo-tidak-dapat, jebakan, coba) and `src/domain/trik.ts`
(TEMPO: kilat, 35 seconds).

## The page

The title ribbon sits at the top left. Below it are six panels in a snake order:
1 → 2 → 3 across the top row, then down, then 4 → 5 → 6 across the bottom row from right to left.

| Chapter | Panel | What gets written |
|---|---|---|
| Hook | question card (above the panels) | the `coba` question in full, then its options A–E, as in the app; then the title ribbon and a clock with the target |
| Kenali | 1 KENALI | Ciri soal: three bullets from `kenali` and the KILAT tempo |
| Cara cepat | 2 URUTAN KERJA | the four steps of `urutan`, each with a one-line hint; "urutan tetap = tidak menimbang mana yang terasa benar" |
| Cara cepat | 3 CONTOH | the `coba` question in letters (L, S, B) and circles: L inside S; B overlaps L, and the overlap is marked yellow; it lies inside S, so "sebagian B adalah S" (boxed), option D; "± 15 detik" |
| Trik lain | 4 SEBAGIAN & NEGATIF | silo-sebagian: a "sebagian" premise gives a "sebagian" conclusion, options with "semua" are crossed out. silo-negatif: the NIK example with circles and Dina's dot outside them; "Dina bukan peserta seleksi" (boxed) |
| Trik lain | 5 TIDAK PASTI | silo-tidak-dapat: two "sebagian" premises; three circles (guru, membaca, penulis) with "?" where guru and penulis may or may not meet; "tidak dapat disimpulkan" (boxed) |
| Jebakan | 6 JEBAKAN | the three `jebakan` items: reversing "semua" (crossed-out example), denying the front (crossed-out "Budi bukan B", "belum tentu"), true in the real world but not following the premises |
| Penutup | 6 | target ≤ 35 detik · Latihan: Drill Kilat Silogisme; pull back to the whole page |

## Look

Look C, "Bingkai biru", as in the pilot (`TREATMENT.md` there). Navy pen, SKORIN-blue shading and
ribbons, yellow as the only accent (the overlaps that carry the conclusion, step numbers, answers,
arrows), and the blue SKORIN bar at the bottom with "Tips & Trik TIU · Silogisme".
The circle a conclusion is read from is left unshaded, so its yellow overlap stays clean.

## Sound

The pilot's `mix.py`: pen and marker foley from `events.json`, a kalimba note for each circle,
two rising notes for a tick, a low pluck for a cross, a marimba chord for each boxed conclusion.
