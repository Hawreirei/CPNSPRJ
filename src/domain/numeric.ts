import type { MathJsInstance } from 'mathjs';

// mathjs is the largest dependency (~180 KB gzipped) and only answer checking needs it,
// so it loads on demand: await loadMath() before calling validateQuestion.
let mathEvaluate: MathJsInstance['evaluate'] | null = null;
let loading: Promise<void> | null = null;

export function loadMath(): Promise<void> {
  loading ??= import('mathjs').then(
    (m) => {
      mathEvaluate = m.evaluate;
    },
    (e: unknown) => {
      // A failed chunk fetch (offline before the app was cached) may succeed later.
      loading = null;
      throw e;
    },
  );
  return loading;
}

export class MathNotLoadedError extends Error {
  constructor() {
    super('mathjs belum dimuat: panggil loadMath() sebelum validateQuestion().');
  }
}

/** Thrown, not swallowed: an unchecked answer must never pass as a checked one. */
function evaluate(expr: string): unknown {
  if (!mathEvaluate) throw new MathNotLoadedError();
  return mathEvaluate(expr);
}

/**
 * Parse a number written in an option, accepting Indonesian formatting
 * ("Rp 1.500.000", "12,5", "3/4", "25%", "2 1/2").
 */
export function parseNumeric(raw: string): number | null {
  let s = raw
    .replace(/\$/g, '')
    .replace(/\\[dt]?frac\{([^}]*)\}\{([^}]*)\}/g, '(($1)/($2))')
    .replace(/\\times|×/g, '*')
    .replace(/\\div|÷/g, '/')
    // "717 × 32 : 38": a colon between spaces divides ("08:30" stays a time).
    .replace(/\s:\s/g, ' / ')
    .replace(/−/g, '-')
    .replace(/²/g, '^2')
    .replace(/³/g, '^3')
    .replace(/rp\.?/gi, '')
    .trim();

  // Every percentage is a hundredth, also inside a sum ("30% + 7/25").
  s = s.replace(/(\d[\d.,]*)\s*%/g, '($1/100)').replace(/%/g, '');
  // Drop trailing unit words ("km", "orang", "hari") but keep the leading expression.
  s = s.replace(/[a-zA-ZÀ-ɏ\s]+$/u, '').trim();
  if (!s) return null;

  const mixed = s.match(/^(-?\d+)\s+(\d+)\s*\/\s*(\d+)$/);
  if (mixed) {
    const whole = Number(mixed[1]);
    const frac = Number(mixed[2]) / Number(mixed[3]);
    return whole < 0 ? whole - frac : whole + frac;
  }

  s = normalizeSeparators(s);
  if (!/^[-+*/().\d\s^]+$/.test(s)) return null;
  try {
    const v = evaluate(s);
    if (typeof v !== 'number' || !Number.isFinite(v)) return null;
    return v;
  } catch (e) {
    if (e instanceof MathNotLoadedError) throw e;
    return null;
  }
}

function normalizeSeparators(s: string): string {
  return s.replace(/\d[\d.,]*/g, (num) => {
    const hasDot = num.includes('.');
    const hasComma = num.includes(',');
    if (hasDot && hasComma) return num.replace(/\./g, '').replace(',', '.');
    if (hasComma) return num.replace(',', '.');
    // "1.500" is a thousands separator, but "0.300" is a decimal.
    if (hasDot && /^[1-9]\d{0,2}(\.\d{3})+$/.test(num)) return num.replace(/\./g, '');
    return num;
  });
}

/**
 * Evaluate the model's `mathExpression`. It is asked for plain mathjs syntax
 * ("0.3 + 0.4", "1200000 * 0.85"), so that is tried first; Indonesian number
 * formatting ("1.200.000", "0,15") is only a fallback.
 */
export function evaluateExpression(expr: string): number | null {
  const base = expr.replace(/×/g, '*').replace(/÷/g, '/').replace(/:/g, '/');
  return evalNumber(base) ?? evalNumber(normalizeSeparators(base));
}

function evalNumber(expr: string): number | null {
  try {
    const v = evaluate(expr);
    if (typeof v === 'number' && Number.isFinite(v)) return v;
    if (v && typeof v === 'object' && 'valueOf' in v) {
      const n = Number(v.valueOf());
      return Number.isFinite(n) ? n : null;
    }
    return null;
  } catch (e) {
    if (e instanceof MathNotLoadedError) throw e;
    return null;
  }
}

export function approxEqual(a: number, b: number): boolean {
  const tol = Math.max(1e-6, Math.abs(b) * 1e-4);
  return Math.abs(a - b) <= tol;
}
