/** Dates and prices as the app shows them. */
export const fmtDate = (t: number) => new Date(t).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
/** "8 Des 2026": a day, without the time. */
export const fmtDay = (t: number) => new Date(t).toLocaleDateString('id-ID', { dateStyle: 'medium' });
/** "8 Des 2026 pukul 14.58": a date and time in a sentence. */
export const fmtWhen = (t: number) => {
  const d = new Date(t);
  return `${d.toLocaleDateString('id-ID', { dateStyle: 'medium' })} pukul ${d.toLocaleTimeString('id-ID', { timeStyle: 'short' })}`;
};
/** "Lulus ketiga ambang batas": Indonesian counts two or three things as kedua, ketiga; more are semua. */
export const passedWord = (n: number) => (n === 2 ? 'kedua' : n === 3 ? 'ketiga' : 'semua');
/** 0: the AI runs on the app's server and the subscription covers it (SaaS). */
export const fmtUsd = (n: number) => (n === 0 ? 'termasuk langganan' : n < 0.01 ? `< $0.01` : `$${n.toFixed(n < 1 ? 3 : 2)}`);
