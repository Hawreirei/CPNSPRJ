import { describe, expect, it } from 'vitest';
import { appAddress, sourceLine } from '../lib/source';

describe('source line of downloaded files', () => {
  it('shows the address without the scheme, a trailing slash or index.html', () => {
    expect(appAddress('https://hawreirei.github.io/CPNSPRJ/')).toBe('hawreirei.github.io/CPNSPRJ');
    expect(appAddress('https://skorin.pages.dev/')).toBe('skorin.pages.dev');
    expect(appAddress('https://skorin.pages.dev/index.html')).toBe('skorin.pages.dev');
    expect(appAddress('http://localhost:4173/')).toBe('localhost:4173');
  });

  it('names SKORIN and the address', () => {
    expect(sourceLine('skorin.pages.dev')).toBe('Dibuat dengan SKORIN · skorin.pages.dev');
  });
});
