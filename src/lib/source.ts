/** The app's address as people would type it, e.g. "hawreirei.github.io/CPNSPRJ": wherever this build is served. */
export function appAddress(href: string = location.origin + location.pathname): string {
  return href
    .replace(/^https?:\/\//, '')
    .replace(/index\.html$/, '')
    .replace(/\/$/, '');
}

/** Footer line of downloaded and printed files: who made them, and where. */
export const sourceLine = (address = appAddress()) => `Dibuat dengan SKORIN · ${address}`;
