import { defineConfig } from 'vitest/config';

// Only the Mini SKD build; `npm test` never runs it.
export default defineConfig({ test: { include: ['scripts/mini-set/build.ts'], root: '.' } });
