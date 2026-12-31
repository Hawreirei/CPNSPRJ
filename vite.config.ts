import { readFileSync } from 'node:fs';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import pkg from './package.json' with { type: 'json' };

// Cloudflare Web Analytics on skorin.pages.dev: Cloudflare Pages adds this beacon script to the page itself
// (Pages project → Metrics → Web Analytics). It reports with fetch, which connect-src https: covers.
const CF_BEACON_ORIGIN = 'https://static.cloudflareinsights.com';
const VIDEO_ORIGIN = 'https://aehnismvyxgihmsftane.supabase.co';

// Strict CSP only for the production build (dev server needs inline scripts for HMR).
const csp = [
  "default-src 'self'",
  `script-src 'self' 'wasm-unsafe-eval' ${CF_BEACON_ORIGIN}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  // Video Pembahasan (#177): the MP4s are in Supabase Storage (src/domain/video.ts, VIDEO_ORIGIN).
  `media-src 'self' ${VIDEO_ORIGIN}`,
  "font-src 'self' data:",
  // https: is needed for user-supplied OpenAI-compatible endpoints.
  "connect-src 'self' https:",
  "worker-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
].join('; ');

/** Package → chunk name for libraries kept out of the startup bundle (numeric.ts, RichText.tsx, providers/index.ts). */
const LAZY_LIBS: Record<string, string> = { mathjs: 'mathjs', katex: 'katex', '@anthropic-ai/sdk': 'anthropic', 'pdfjs-dist': 'pdfjs' };

/**
 * pdf.js decodes scanned pages (JBIG2, JPEG 2000) and colour profiles with WebAssembly it fetches
 * from `wasmUrl` (src/lib/pdfPages.ts). Served at pdfjs/ in dev and copied there in the build; not
 * precached, since importing a PDF needs the network for the AI anyway.
 */
const PDFJS_WASM = ['jbig2.wasm', 'openjpeg.wasm', 'qcms_bg.wasm'];
const pdfjsWasm: Plugin = {
  name: 'pdfjs-wasm',
  configureServer(server) {
    server.middlewares.use('/pdfjs/', (req, res, next) => {
      const file = req.url?.slice(1).split('?')[0] ?? '';
      if (!PDFJS_WASM.includes(file)) return next();
      res.setHeader('content-type', 'application/wasm');
      res.end(readFileSync(`node_modules/pdfjs-dist/wasm/${file}`));
    });
  },
  generateBundle() {
    for (const f of PDFJS_WASM) this.emitFile({ type: 'asset', fileName: `pdfjs/${f}`, source: readFileSync(`node_modules/pdfjs-dist/wasm/${f}`) });
  },
};

const cspPlugin: Plugin = {
  name: 'inject-csp',
  apply: 'build',
  transformIndexHtml: (html) => html.replace('<meta charset="UTF-8" />', `<meta charset="UTF-8" />\n    <meta http-equiv="Content-Security-Policy" content="${csp}" />`),
};

export default defineConfig({
  define: {
    // The release (package.json, raised with each CHANGELOG entry, #71) and the commit it was built from.
    __APP_RELEASE__: JSON.stringify(pkg.version),
    __APP_VERSION__: JSON.stringify(`${pkg.version} (${(process.env.GITHUB_SHA ?? 'dev').slice(0, 7)})`),
    __BUILD_TIME__: JSON.stringify(new Date().toISOString()),
  },
  // Relative base so the static build works on any host or sub-path.
  base: './',
  plugins: [
    react(),
    tailwindcss(),
    cspPlugin,
    pdfjsWasm,
    VitePWA({
      registerType: 'autoUpdate',
      // Registered from src/lib/pwa.ts so updates apply without a manual hard refresh.
      injectRegister: false,
      includeAssets: ['favicon.svg', 'favicon.ico', 'apple-touch-icon.png'],
      manifest: {
        name: 'SKORIN',
        short_name: 'SKORIN',
        description: 'Satu web, semua latihan. Latihan CPNS (SKD: TWK, TIU, TKP) dan PPPK, simulasi CAT, dan laporan skor.',
        lang: 'id',
        start_url: './',
        scope: './',
        display: 'standalone',
        background_color: '#FFFFFF',
        theme_color: '#2259BD',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        // The link-preview picture is for other sites, and fonts/ for the public pages: not for the app offline.
        // The public pages themselves always come from the network: a cached copy showed terms and prices
        // from the learner's last visit, weeks old, to whoever opened them from an email.
        globIgnores: ['og-image.png', 'fonts/**', '{privasi,syarat,harga}.html'],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        navigateFallback: 'index.html',
        // Public pages the sign-in screens link to (Google's and ours); open them as they are, never as the app.
        // With or without .html (Cloudflare Pages drops it) and with any query a mail or chat app adds.
        navigateFallbackDenylist: [/\/(privasi|syarat|harga)(\.html)?(\?|$)/],
        // Click handling for study reminders (src/lib/reminder.ts); generateSW keeps its precache.
        importScripts: ['sw-notify.js'],
      },
    }),
  ],
  build: {
    rollupOptions: {
      output: {
        // Stable names for the big on-demand libraries, so the e2e test and the bundle check can spot them.
        // They split off by themselves (dynamic imports); manualChunks would pull Vite's preload helper into one of them.
        chunkFileNames(chunk) {
          const lib = Object.keys(LAZY_LIBS).find((l) => chunk.moduleIds.some((id) => id.includes(`node_modules/${l}/`)));
          return `assets/${lib ? LAZY_LIBS[lib] : '[name]'}-[hash].js`;
        },
        // App code shared by several pages goes in a few chunks, not a dozen tiny ones: each file is a round trip.
        // What the first screen imports ($initial) is kept apart from what only other pages share, so the
        // dashboard does not download the generator, zod or the share and export code it never runs (#57).
        codeSplitting: {
          groups: [
            { name: 'shared', tags: ['$initial'] },
            // The video card and its data (the script of every video, ±90 KB) are shared by Tips & Trik and Pola
            // Jawaban only: in 'pages' they would be downloaded by the exam and practice pages too.
            { name: 'video', test: /[\\/]src[\\/](data[\\/]video(Materi\.ts|Render\.json)|domain[\\/]video\.ts|components[\\/]VideoCard\.tsx)$/ },
            { name: 'pages', test: /[\\/]src[\\/]/, minShareCount: 2 },
          ],
        },
      },
    },
  },
});
