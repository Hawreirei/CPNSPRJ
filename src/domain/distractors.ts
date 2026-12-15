import { QUANT_COMPARISON } from './blueprint';
import { isGraded } from './examPackage';
import { parseNumeric } from './numeric';
import { keyIndex } from './shuffle';
import type { Flag, Question } from './types';

/*
 * Distractors a learner can throw away without knowing the material (#user feedback: "beberapa
 * pengecoh masih tergolong mudah dan jawabannya mudah dikenali"). Each check looks for one
 * surface cue that test-wise learners use: the key is the only option without an escape clause,
 * the only hedged one among absolutes, the odd one out in polarity, or the middle of evenly spaced
 * numbers; and, in graded questions, an option so passive or rude it is never chosen. The checks
 * only read the options' wording, so they cost nothing; a flagged question goes to the same
 * rewrite as an answer that gives itself away by length.
 */

/** Escape clauses: "boleh, asalkan …", "dilarang hanya bila …", "sah selama …". */
const CONDITION = /\b(?:asalkan|asal\s+(?:saja|tidak|sudah|ada)|kecuali|hanya\s+(?:bila|jika|kalau|apabila)|selama|sepanjang|dengan\s+syarat|bila|jika|apabila)\b/i;

/** Absolute or prescriptive words that make an option easy to strike out. */
const ABSOLUTE =
  /\b(?:semua|seluruh|segala|selalu|pasti|tidak\s+pernah|satu-satunya|mutlak|sama\s+sekali|harus|wajib|sebaiknya|tidak\s+mungkin|tidak\s+peduli|tanpa\s+(?:memperhatikan|mempertimbangkan|terkecuali))\b/i;

/** Hedges that mark the careful, "correct-sounding" option. */
const HEDGE = /\b(?:terutama|cenderung|kemungkinan|mungkin|tampaknya|sebagian|umumnya|relatif|bergantung)\b/i;

/** A verdict at the start of an option, for questions answered "boleh …" / "tidak boleh …". */
const POSITIVE = /^(?:boleh|sah|dapat\s+dibenarkan|dibenarkan|diperbolehkan|tepat|wajar|setuju|benar|layak)\b/i;
const NEGATIVE = /^(?:tidak|bukan|dilarang|tak|belum)\b/i;

/** Graded options nobody picks: doing nothing, avoiding, scolding or complaining. */
const BLATANT =
  /^(?:membiarkan\w*|mengabaikan\w*|diam\s+saja|tidak\s+(?:menanggapi|peduli|melakukan\s+apa-apa|mau)|menghindar\w*|memarahi\w*|membentak\w*|mengeluh\w*|menyalahkan\w*|pura-pura\w*|menolak\s+(?:mentah|begitu\s+saja|tanpa))/i;

/** Topics whose options legitimately differ by quantifier (syllogisms) or are fixed (quantitative comparison). */
const QUANTIFIER_TOPICS = new Set(['Silogisme', QUANT_COMPARISON]);

const clean = (t: string) => t.replace(/\$/g, '').replace(/\s+/g, ' ').trim();

function weak(message: string): Flag {
  return { kind: 'option-weak', severity: 'warn', message };
}

/** Keyed questions in words: the key stands apart from all four distractors by one cue. */
function wordCues(q: Question, key: number): Flag[] {
  const texts = q.options.map((o) => clean(o.text));
  const others = texts.filter((_, i) => i !== key);
  const count = (re: RegExp) => others.filter((t) => re.test(t)).length;
  const flags: Flag[] = [];

  if (count(CONDITION) >= 3 && !CONDITION.test(texts[key])) {
    flags.push(
      weak('Pengecoh mudah dibuang: hampir semua pengecoh memakai syarat atau pengecualian ("asalkan", "kecuali", "hanya bila"), sedangkan kunci satu-satunya tanpa syarat.'),
    );
  }
  if (!QUANTIFIER_TOPICS.has(q.topic)) {
    const absolute = count(ABSOLUTE);
    if (absolute >= 3 && !ABSOLUTE.test(texts[key])) {
      flags.push(weak('Pengecoh mudah dibuang: hampir semua pengecoh memakai kata mutlak atau saran ("semua", "selalu", "sebaiknya"), sedangkan kunci tidak.'));
    } else if (absolute >= 2 && HEDGE.test(texts[key]) && count(HEDGE) === 0) {
      flags.push(weak('Kunci mudah dikenali: hanya kunci yang memakai kata pelunak ("terutama", "cenderung"), sedangkan pengecoh memakai kata mutlak.'));
    }
  }
  const polarity = texts.map((t) => (POSITIVE.test(t) ? 1 : NEGATIVE.test(t) ? -1 : 0));
  if (polarity.every((p) => p !== 0) && polarity.filter((p) => p === polarity[key]).length === 1) {
    flags.push(weak('Kunci mudah dikenali: hanya kunci yang sikapnya berbeda (misalnya satu-satunya "tidak boleh" di antara "boleh").'));
  }
  return flags;
}

/** Five numbers evenly spaced with the key in the middle: picking the middle one wins. */
function middleOfEvenSpread(q: Question, key: number): Flag[] {
  const values = q.options.map((o) => parseNumeric(o.text));
  if (values.some((v) => v === null)) return [];
  const sorted = [...(values as number[])].sort((a, b) => a - b);
  const gaps = sorted.slice(1).map((v, i) => v - sorted[i]);
  if (gaps[0] <= 0 || gaps.some((g) => Math.abs(g - gaps[0]) > Math.abs(gaps[0]) * 1e-9)) return [];
  if (values[key] !== sorted[2]) return [];
  return [
    weak(
      'Kunci mudah ditebak: pilihan angka berjarak sama dan kunci tepat di tengahnya. Pengecoh sebaiknya hasil kesalahan hitung yang khas, dengan letak kunci tidak selalu di tengah.',
    ),
  ];
}

/** Graded questions: an option no one would pick gives a free elimination. */
function blatantOption(q: Question): Flag[] {
  const bad = q.options.filter((o) => BLATANT.test(clean(o.text)));
  if (!bad.length) return [];
  return [
    weak(
      `Pilihan ${bad.map((o) => o.label).join(', ')} terlalu jelas buruk (pasif, menghindar, atau kasar), sehingga mudah dibuang. Opsi skor rendah sebaiknya tindakan aktif yang tampak masuk akal.`,
    ),
  ];
}

/**
 * Distractors that can be struck out without knowing the material. Copies from a photo are
 * someone else's questions, and the app's own picture and table questions build their
 * distractors from rules, so both are skipped.
 */
export function checkDistractors(q: Question): Flag[] {
  if (q.source === 'import' || q.source === 'procedural' || q.options.length !== 5 || q.options.some((o) => o.figure)) return [];
  if (isGraded(q.subtest)) return blatantOption(q);
  const key = keyIndex(q);
  if (key < 0) return [];
  if (q.options.every((o) => parseNumeric(o.text) !== null)) return middleOfEvenSpread(q, key);
  return wordCues(q, key);
}
