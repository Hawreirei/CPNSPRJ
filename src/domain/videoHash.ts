/*
 * The fingerprint a Video Pembahasan keeps of the data it was rendered from (#177). Written to
 * src/data/videoRender.json by scripts/video/manifest.mjs at render time and recomputed by
 * src/__tests__/video.test.ts, which fails when the data changed after the video was made.
 * No imports, so the Node script can load it without the app's build setup.
 */

/** JSON with object keys sorted at every level, so the same data always gives the same text. */
export function stableJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stableJson).join(',')}]`;
  if (value && typeof value === 'object') {
    const o = value as Record<string, unknown>;
    return `{${Object.keys(o)
      .filter((k) => o[k] !== undefined)
      .sort()
      .map((k) => `${JSON.stringify(k)}:${stableJson(o[k])}`)
      .join(',')}}`;
  }
  return JSON.stringify(value);
}

/** FNV-1a (32 bit) of the stable JSON, as 8 hex digits: enough to notice a change, not a security hash. */
export function dataHash(value: unknown): string {
  let h = 0x811c9dc5;
  for (const ch of stableJson(value)) {
    h ^= ch.codePointAt(0)!;
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}
