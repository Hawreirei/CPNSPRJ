import { defineConfig } from 'vitest/config';

// Only the starter-bundle build; `npm test` never runs it (it writes a file and draws random figures).
export default defineConfig({ test: { include: ['scripts/starter/build.ts'], root: '.' } });
