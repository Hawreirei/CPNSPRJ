import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

/** Every number written before `what` in a file, e.g. [21, 21, 21] for "21 set Tryout SKD". */
const counts = (path: string, what: string) => [...readFileSync(path, 'utf8').matchAll(new RegExp(`(\\d+) ${what}`, 'g'))].map((m) => Number(m[1]));

/* The static pages and the Lynk.id text are written by hand; adding a Tryout must not leave them behind. */
describe('number of Tryout sets', () => {
  const landing = 'src/pages/Landing.tsx';
  const total = counts(landing, 'set Tryout SKD')[0];
  const premium = counts(landing, 'Tryout Premium')[0];
  const pages = readdirSync('public')
    .filter((f) => f.endsWith('.html'))
    .map((f) => `public/${f}`);

  it('adds up on the landing page', () => {
    expect(total).toBe(premium + counts(landing, 'Tryout Perdana')[0]);
  });

  it.each([landing, 'docs/jual-di-lynk.md', ...pages])('is the same in %s', (path) => {
    expect(counts(path, 'set Tryout SKD').filter((n) => n !== total)).toEqual([]);
    expect(counts(path, 'Tryout Premium').filter((n) => n !== premium)).toEqual([]);
  });

  it('is stated on the price page', () => {
    expect(counts('public/harga.html', 'set Tryout SKD').length).toBeGreaterThan(0);
  });
});
