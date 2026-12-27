/* The printed pages of the Mini SKD as one HTML file, in the SKORIN brand (docs/brand). */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import katex from 'katex';
import qrcode from 'qrcode-generator';
import type { SubMateri } from '../../src/data/materiSkd';
import { SUBTEST_NAMES } from '../../src/domain/blueprint';
import type { OptionLabel, Question, Settings, Subtest } from '../../src/domain/types';
import { cellSvg, figureSvg, hasStemFigure, optionSize } from '../../src/lib/figureSvg';
import { splitMath } from '../../src/lib/richText';
import type { Tabel } from './soal';

export interface Butir {
  q: Question;
  soal: string;
  tabel?: Tabel;
  tanya?: string;
  bahas: string;
}

interface Isi {
  butir: Butir[];
  materi: (SubMateri & { nomor: number[] })[];
  menit: number;
  passing: Record<Subtest, number>;
  penuh: Pick<Settings, 'counts' | 'passing' | 'durationMinutes'>;
}

const WEB = 'https://skorin.pages.dev';
const HARGA = `${WEB}/harga.html#paket`;
const SUBS = ['TWK', 'TIU', 'TKP'] as const;
const LETTERS: OptionLabel[] = ['A', 'B', 'C', 'D', 'E'];
const url = (p: string) => `file://${resolve(p)}`;
const logo = (name: string, width?: number) => {
  const svg = readFileSync(`public/${name}.svg`, 'utf8');
  return width ? svg.replace(/width="257" height="56"/, `width="${width}" height="${((width * 56) / 257.11).toFixed(2)}"`) : svg;
};
const dataUri = (svg: string) => `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;

/** Escaped text; a sum such as "7 × 2 − 2 = 12" stays on one line. */
const esc = (s: string) =>
  s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/(?<=\d) ([×−=]) (?=\d)/g, '\u00a0$1\u00a0');
/** Text with $math$ set by KaTeX. */
const teks = (s: string) =>
  splitMath(s)
    .map((p) => (p.math ? katex.renderToString(p.text, { displayMode: false }) : esc(p.text)))
    .join('');
const baris = (s: string) =>
  s
    .split('\n')
    .filter((l) => l.trim())
    .map((l) => `<p${/^\(\d\)/.test(l) ? ' class="syarat"' : ''}>${teks(l)}</p>`)
    .join('');
const tabel = (t: Tabel) =>
  `<table class="data"><thead><tr>${t.head.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${t.rows
    .map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`)
    .join('')}</tbody></table>`;

const O = (l: string, cls = '') => `<span class="o ${cls}">${l}</span>`;

function soal(b: Butir, no: number): string {
  const fig = b.q.options.some((o) => o.figure);
  const opsi = b.q.options.map((o) => `<li>${O(o.label)}<span>${o.figure ? cellSvg(o.figure, optionSize(o.figure, 1.05), '#0B1B45') : teks(o.text)}</span></li>`).join('');
  const pendek = !fig && b.q.options.every((o) => o.text.replace(/\$[^$]*\$/g, 'xx').length <= 14);
  return `<article class="soal"><div class="no">${no}</div><div class="isi">${baris(b.soal)}${b.tabel ? tabel(b.tabel) : ''}${b.tanya ? baris(b.tanya) : ''}${
    hasStemFigure(b.q.figure) ? `<div class="gambar">${figureSvg(b.q.figure, 74, '#0B1B45')}</div>` : ''
  }<ol class="opsi${fig ? ' fig' : ''}${pendek ? ' pendek' : ''}">${opsi}</ol></div></article>`;
}

function bahas(b: Butir, no: number): string {
  const { q } = b;
  if (q.subtest === 'TKP') {
    const urut = [...q.options].sort((x, y) => y.score - x.score);
    return `<article class="bahas"><div class="rel"><b>${no}</b>${O(urut[0].label, 'isi')}</div><div><h4>${esc(q.topic)}</h4><ul class="skor">${urut
      .map((o) => `<li><span class="s s${o.score}">${o.score}</span><b>${o.label}</b><span>${esc(o.rationale ?? '')}</span></li>`)
      .join('')}</ul></div></article>`;
  }
  const salah = q.options.filter((o) => o.label !== q.answer && o.rationale);
  return `<article class="bahas"><div class="rel"><b>${no}</b>${O(q.answer!, 'isi')}</div><div><h4>${esc(q.topic)}</h4><p>${teks(b.bahas)}</p>${
    salah.length ? `<ul class="jebak">${salah.map((o) => `<li><b>${o.label}</b><span>${teks(o.rationale!)}</span></li>`).join('')}</ul>` : ''
  }${q.reference ? `<p class="rujuk">Rujukan: ${esc(q.reference)}</p>` : ''}</div></article>`;
}

/** Cover art: a filled-in answer sheet. The pattern is made up, so it gives no answer away. */
function lembar(): string {
  const isi = [1, 3, 0, 2, 4, 1, 2];
  return `<div class="lembar" aria-hidden="true">${isi.map((k) => `<div>${LETTERS.map((l, i) => `<i class="${i === k ? 'on' : ''}">${i === k ? '' : l}</i>`).join('')}</div>`).join('')}</div>`;
}

export function renderHtml({ butir, materi, menit, passing, penuh }: Isi): string {
  const of = (s: Subtest) => butir.flatMap((b, i) => (b.q.subtest === s ? [{ b, no: i + 1 }] : []));
  const total = butir.length;
  const rentang = (s: Subtest) => `${of(s)[0].no} sampai ${of(s).at(-1)!.no}`;
  const maks = (s: Subtest) => of(s).length * 5;
  const benar = (s: Subtest) => Math.ceil(passing[s] / 5);
  const qr = qrcode(0, 'M');
  qr.addData(`${WEB}/`);
  qr.make();

  const kisi = SUBS.map(
    (s) =>
      `<tbody><tr class="sub"><th colspan="3">${s} <span>${esc(SUBTEST_NAMES[s])}</span></th></tr>${materi
        .filter((m) => m.subtest === s)
        .map((m) => `<tr><td>${esc(m.name)}</td><td>${m.nomor.length}</td><td>${m.nomor.join(', ')}</td></tr>`)
        .join('')}</tbody>`,
  );

  const kunciTabel = (s: 'TWK' | 'TIU') =>
    `<div class="kartu"><h3>${s}</h3><ol class="kunci">${of(s)
      .map(({ b, no }) => `<li><b>${no}</b>${O(b.q.answer!, 'isi')}</li>`)
      .join('')}</ol></div>`;

  return `<!doctype html><html lang="id"><head><meta charset="utf-8"><title>Mini SKD SKORIN: 30 soal, kunci, dan pembahasan</title>
<link rel="stylesheet" href="${url('node_modules/katex/dist/katex.min.css')}">
<style>
@font-face{font-family:'Plus Jakarta Sans';font-weight:200 800;src:url(${url('public/fonts/plus-jakarta-sans-latin-wght-normal.woff2')}) format('woff2')}
:root{--biru:#2259BD;--navy:#0B1B45;--kuning:#FFC93C;--muda:#EEF3FD;--cincin:#DCE6FA;--isi:#5B6B8C;--kartu:#F3F6FF;--pucat:#FFEDB5}
@page{size:A4;margin:24mm 17mm 19mm;
  @top-left{content:url("${dataUri(logo('logo-skorin', 100))}");vertical-align:bottom;padding-bottom:5mm}
  @top-right{content:"Mini SKD";font:700 8.5pt 'Plus Jakarta Sans';color:#5B6B8C;vertical-align:bottom;padding-bottom:5.6mm}
  @bottom-left{content:"skorin.pages.dev";font:600 8pt 'Plus Jakarta Sans';color:#2259BD;vertical-align:top;padding-top:5mm}
  @bottom-right{content:counter(page);font:700 8.5pt 'Plus Jakarta Sans';color:#0B1B45;vertical-align:top;padding-top:5mm}}
@page penuh{margin:0;@top-left{content:none}@top-right{content:none}@bottom-left{content:none}@bottom-right{content:none}}
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{font:500 9.8pt/1.5 'Plus Jakarta Sans',sans-serif;color:var(--navy)}
ol,ul{list-style:none}
a{color:inherit}
h1,h2,h3{font-weight:800;letter-spacing:-.02em;line-height:1.12}
h2{font-size:23pt}
.o{display:inline-flex;align-items:center;justify-content:center;flex:none;width:5.6mm;height:5.6mm;border:1.1pt solid var(--biru);border-radius:50%;font-weight:700;font-size:7.6pt;line-height:1;color:var(--biru)}
.o.isi{background:var(--kuning);border-color:var(--kuning);color:var(--navy)}
.halaman{break-before:page}

/* sampul */
.sampul,.ajakan{page:penuh;position:relative;width:210mm;height:297mm;overflow:hidden;background:var(--biru);color:#fff}
.sampul{padding:20mm 18mm}
.sampul>svg{width:52mm;height:auto;display:block}
.sampul h1{font-size:76pt;letter-spacing:-.045em;line-height:.92;margin-top:24mm}
.sampul .lead{font-size:15pt;line-height:1.42;font-weight:500;width:92mm;margin-top:9mm}
.lembar{position:absolute;right:-31mm;top:104mm;display:grid;gap:6mm;transform:none}
.lembar div{display:flex;gap:6mm}
.lembar i{font-style:normal;width:21mm;height:21mm;border-radius:50%;border:2.4pt solid rgba(255,255,255,.38);display:flex;align-items:center;justify-content:center;font-weight:800;font-size:19pt;color:rgba(255,255,255,.38)}
.lembar i.on{background:var(--kuning);border-color:var(--kuning)}
.sampul dl{position:absolute;left:18mm;bottom:20mm;display:grid;gap:4.2mm;width:60mm}
.sampul dl div{display:flex;align-items:baseline;gap:4mm}
.sampul dt{font-weight:800;font-size:24pt;line-height:1;min-width:17mm;letter-spacing:-.02em}
.sampul dd{font-size:10.5pt;font-weight:600}

/* petunjuk */
.dua{display:grid;grid-template-columns:1fr 78mm;gap:11mm;margin-top:8mm;align-items:start}
.langkah{counter-reset:l;display:grid;gap:4.4mm}
.langkah li{counter-increment:l;display:grid;grid-template-columns:7mm 1fr;gap:3mm}
.langkah li::before{content:counter(l);font-weight:800;color:var(--biru);font-size:12pt;line-height:1.25}
.langkah b{font-weight:800;display:block}
.kisi{width:100%;border-collapse:collapse;font-size:8.7pt;line-height:1.35}
.kisi th,.kisi td{text-align:left;padding:1.25mm 0;border-bottom:.6pt solid var(--cincin);vertical-align:top}
.kisi td:nth-child(2),.kisi thead th:nth-child(2){text-align:center;width:12mm}
.kisi td:nth-child(3),.kisi thead th:nth-child(3){text-align:right;width:17mm;font-variant-numeric:tabular-nums}
.kisi thead th{color:var(--isi);font-weight:600;font-size:8pt}
.kisi .sub th{padding-top:3.4mm;font-weight:800;font-size:10pt;color:var(--biru);border-color:var(--biru)}
.kisi .sub span{font-weight:600;font-size:8pt;color:var(--isi);margin-left:1.4mm}
.catatan{margin-top:8mm;color:var(--isi);font-size:8.6pt;line-height:1.5}

/* lembar jawaban */
.ljk{display:grid;grid-template-columns:repeat(3,1fr);gap:8mm;margin-top:8mm}
.ljk h3{font-size:14pt;color:var(--biru);margin-bottom:3.5mm}
.ljk li{display:flex;align-items:center;gap:1.9mm;padding:1.35mm 0}
.ljk li b{width:7mm;font-variant-numeric:tabular-nums;font-weight:800}
.ljk .o{width:7mm;height:7mm;font-size:8.6pt}
.identitas{display:flex;gap:9mm;margin-top:6mm;font-weight:700;font-size:9.2pt}
.identitas span{flex:1;border-bottom:.8pt solid var(--navy);padding-bottom:6mm}
.hitung{width:100%;border-collapse:collapse;margin-top:9mm}
.hitung th,.hitung td{padding:2.6mm 3mm;text-align:left;border-bottom:.6pt solid var(--cincin);font-size:9.2pt}
.hitung thead th{font-weight:700;color:var(--isi);font-size:8.4pt}
.hitung tbody th{font-weight:800;color:var(--biru)}
.hitung .kosong{width:30mm;border-bottom:.8pt solid var(--navy)}

/* soal */
.kepala{display:flex;align-items:flex-end;justify-content:space-between;gap:8mm;padding-bottom:3.4mm;border-bottom:2pt solid var(--biru);margin-bottom:4.8mm}
.kepala h2 small{display:block;font-size:10.5pt;letter-spacing:0;font-weight:700;color:var(--biru);margin-top:1.8mm}
.kepala p{color:var(--isi);font-size:8.8pt;line-height:1.45;width:84mm;text-align:right;text-wrap:balance}
.soal{display:grid;grid-template-columns:9.5mm 1fr;break-inside:avoid;margin-bottom:5.6mm}
.soal .no{font-weight:800;font-size:13pt;line-height:1.12;letter-spacing:-.02em}
.soal p{margin-bottom:1.2mm}
.soal .syarat{padding-left:5.6mm;text-indent:-5.6mm;margin-bottom:.3mm}
.soal .syarat+p:not(.syarat){margin-top:1.2mm}
.opsi{margin-top:2.2mm;display:grid;gap:1.25mm}
.opsi li{display:grid;grid-template-columns:5.6mm 1fr;gap:2.8mm;align-items:start}
.opsi li>span:last-child{padding-top:.32mm}
.opsi.pendek{grid-template-columns:repeat(5,auto);justify-content:space-between}
.opsi.pendek li{grid-template-columns:5.6mm auto}
.opsi.fig{grid-template-columns:repeat(5,auto);justify-content:start;gap:7mm;margin-top:4mm}
.opsi.fig li{grid-template-columns:auto;justify-items:center;gap:1.6mm}
.gambar{margin-top:3mm}
.data{border-collapse:collapse;margin:1mm 0 2.4mm;font-size:9.2pt}
.data th,.data td{border-bottom:.6pt solid var(--cincin);padding:1mm 9mm 1mm 0;text-align:left}
.data th{color:var(--isi);font-weight:700;font-size:8.6pt;border-color:var(--biru)}
.katex{font-size:1.08em}
.opsi .katex{font-size:1.42em}

/* kunci */
.kartu{break-inside:avoid}
.kunciwrap{display:grid;grid-template-columns:1fr 1fr 1.28fr;gap:10mm;margin-top:8mm;align-items:start}
.kunciwrap h3{font-size:14pt;color:var(--biru);margin-bottom:3.5mm}
.kunci li{display:flex;align-items:center;gap:3mm;padding:1.45mm 0}
.kunci b{width:7mm;font-weight:800}
.kunci .o{width:7mm;height:7mm;font-size:8.8pt}
.tkp{border-collapse:collapse;width:100%}
.tkp th,.tkp td{text-align:center;height:9.9mm;width:9mm;font-variant-numeric:tabular-nums}
.tkp thead th{height:auto;padding-bottom:1mm;font-weight:700;color:var(--isi);font-size:8.6pt}
.tkp tbody th{font-weight:800;text-align:left}
.tkp td.top span{display:inline-flex;width:7mm;height:7mm;border-radius:50%;background:var(--kuning);align-items:center;justify-content:center;font-weight:800}
.baca{margin-top:9mm;background:var(--muda);border-radius:7mm;padding:7mm 8mm}
.baca h3{font-size:13pt;margin-bottom:2.5mm}
.baca table{width:100%;border-collapse:collapse;margin-top:1mm}
.baca td,.baca th{text-align:left;padding:1.7mm 0;border-bottom:.6pt solid var(--cincin);font-size:9.2pt}
.baca th{font-weight:800;width:16mm;color:var(--biru)}
.baca p{margin-top:3mm;color:var(--isi);font-size:8.7pt}

/* pembahasan */
.bahas{display:grid;grid-template-columns:18mm 1fr;break-inside:avoid;padding:2.5mm 0 2.6mm;border-bottom:.6pt solid var(--cincin)}
.bahas:last-child{border:0}
.rel{display:flex;gap:2mm;align-items:flex-start}
.rel b{font-weight:800;font-size:12pt;line-height:1.25;min-width:6.8mm}
.rel .o{width:6.6mm;height:6.6mm;font-size:8.6pt}
.bahas h4{font-size:9.4pt;font-weight:800;color:var(--biru);margin-bottom:.8mm}
.bahas p{font-size:9.1pt;line-height:1.46}
.jebak{margin-top:1.4mm;display:grid;grid-template-columns:1fr 1fr;gap:1mm 6mm;font-size:8.4pt;line-height:1.42;color:var(--isi)}
.jebak li{display:grid;grid-template-columns:3.8mm 1fr}
.jebak b{color:var(--navy);font-weight:800}
.bahas .rujuk{margin-top:1.6mm;font-size:7.9pt;color:var(--isi);font-style:normal}
.skor{display:grid;gap:.7mm;font-size:8.9pt;line-height:1.42}
.skor li{display:grid;grid-template-columns:5.4mm 4.2mm 1fr;gap:1.6mm;align-items:start}
.skor b{font-weight:800}
.s{display:inline-flex;align-items:center;justify-content:center;width:4.9mm;height:4.4mm;border-radius:1.5mm;background:var(--muda);font-weight:800;font-size:7.8pt;color:var(--biru)}
.s5{background:var(--kuning);color:var(--navy)}
.sub-bahas{font-size:15pt;color:var(--navy);padding:6mm 0 1.6mm;break-after:avoid}
.sub-bahas:first-of-type{padding-top:0}

/* ajakan */
.ajakan{break-before:page;padding:18mm 18mm 14mm;display:flex;flex-direction:column}
.ajakan>svg{width:44mm;height:auto;display:block}
.ajakan::before{content:"";position:absolute;right:-34mm;top:-34mm;width:104mm;height:104mm;border-radius:50%;background:var(--kuning)}
.ajakan>*{position:relative;z-index:1}
.ajakan h2{font-size:41pt;line-height:1.02;letter-spacing:-.035em;margin-top:27mm;width:150mm}
.ajakan .lead{font-size:12.4pt;line-height:1.5;margin-top:6mm;width:136mm}
.paket{display:grid;grid-template-columns:1fr 1fr 1.14fr;gap:4.5mm;margin-top:13mm;align-items:stretch}
.paket a{display:flex;flex-direction:column;text-decoration:none;background:#fff;color:var(--navy);border-radius:7.5mm;padding:6.4mm 6mm 6mm}
.paket a.utama{background:var(--kuning)}
.paket h3{font-size:10.4pt;letter-spacing:0;line-height:1.3}
.paket .harga{font-size:22pt;font-weight:800;letter-spacing:-.03em;line-height:1.1;margin-top:2.6mm;white-space:nowrap}
.paket .utama .harga{font-size:27pt}
.paket .per{font-size:8.6pt;font-weight:600;color:var(--isi);line-height:1.35;margin-top:.8mm}
.paket .utama .per{color:var(--navy)}
.paket ul{margin-top:4mm;display:grid;gap:1.7mm;font-size:8.8pt;line-height:1.38}
.paket li{padding-left:3.6mm;position:relative}
.paket li::before{content:"";position:absolute;left:0;top:1.35mm;width:1.7mm;height:1.7mm;border-radius:50%;background:var(--biru)}
.paket .utama li::before{background:var(--navy)}
.mulai{display:grid;grid-template-columns:50mm 1fr;gap:9mm;align-items:center;margin-top:14mm}
.mulai .qr{background:#fff;border-radius:6mm;padding:6mm;line-height:0}
.mulai .qr svg{width:38mm;height:38mm;display:block}
.mulai .alamat{font-size:25pt;font-weight:800;letter-spacing:-.025em;line-height:1.1;text-decoration:none;display:inline-block}
.mulai ol{counter-reset:m;margin-top:4mm;display:grid;gap:1.7mm;font-size:9.8pt;line-height:1.42}
.mulai li{counter-increment:m;display:grid;grid-template-columns:5mm 1fr}
.mulai li::before{content:counter(m);font-weight:800;color:var(--kuning)}
.ajakan footer{margin-top:auto;font-size:7.8pt;line-height:1.5;color:#DCE6FA;padding-left:0;width:150mm}
</style></head><body>

<section class="sampul">${logo('logo-skorin-putih')}
<h1>Mini<br>SKD</h1>
<p class="lead">Latihan singkat SKD CPNS sesuai kisi-kisi terbaru, lengkap dengan kunci dan pembahasan.</p>
${lembar()}
<dl><div><dt>${total}</dt><dd>soal HOTS</dd></div><div><dt>${menit}</dt><dd>menit</dd></div><div><dt>${materi.length}</dt><dd>sub-materi kisi-kisi</dd></div></dl>
</section>

<section class="halaman"><h2>Sebelum mulai</h2>
<div class="dua"><div><ol class="langkah">
<li><span><b>Pasang timer ${menit} menit.</b>Waktunya sebanding dengan SKD lengkap: ${SUBS.reduce((a, s) => a + penuh.counts[s], 0)} soal dalam ${penuh.durationMinutes} menit.</span></li>
<li><span><b>Kerjakan tanpa kalkulator.</b>Hitung di kertas kosong. Angkanya dipilih supaya bisa dihitung tangan.</span></li>
<li><span><b>Isi semua nomor.</b>Jawaban salah tidak mengurangi nilai, jadi jangan ada yang kosong.</span></li>
<li><span><b>Cocokkan setelah waktu habis.</b>Tandai jawabanmu di lembar jawaban, lalu buka halaman kunci.</span></li>
</ol>
<h3 style="font-size:13pt;margin:9mm 0 2.5mm">Cara menilai</h3>
<p>TWK dan TIU: benar 5, salah atau kosong 0.</p>
<p>TKP: setiap pilihan bernilai 1 sampai 5, kosong 0. Pilih tindakan yang paling tepat, bukan sekadar yang terdengar baik.</p>
<p class="catatan">Semua soal di sini orisinal, disusun SKORIN mengikuti kisi-kisi. Bukan soal resmi BKN dan bukan bocoran ujian.</p></div>
<table class="kisi"><thead><tr><th>Sub-materi</th><th>Soal</th><th>Nomor</th></tr></thead>${kisi.join('')}</table></div>
</section>

<section class="halaman"><h2>Lembar jawaban</h2>
<div class="identitas"><span>Nama</span><span>Tanggal</span><span>Waktu mulai</span></div>
<div class="ljk">${SUBS.map(
    (s) =>
      `<div><h3>${s}</h3><ol>${of(s)
        .map(({ no }) => `<li><b>${no}</b>${LETTERS.map((l) => O(l)).join('')}</li>`)
        .join('')}</ol></div>`,
  ).join('')}</div>
<table class="hitung"><thead><tr><th>Sub-tes</th><th>Cara menghitung</th><th>Skormu</th><th>Skor maksimal</th></tr></thead><tbody>
<tr><th>TWK</th><td>jumlah benar × 5</td><td class="kosong"></td><td>${maks('TWK')}</td></tr>
<tr><th>TIU</th><td>jumlah benar × 5</td><td class="kosong"></td><td>${maks('TIU')}</td></tr>
<tr><th>TKP</th><td>jumlahkan skor setiap jawaban</td><td class="kosong"></td><td>${maks('TKP')}</td></tr></tbody></table>
</section>

${SUBS.map(
  (s) =>
    `<section class="halaman"><div class="kepala"><h2>${s}<small>${esc(SUBTEST_NAMES[s])}</small></h2><p>Nomor ${rentang(s)}. ${
      s === 'TKP' ? 'Semua pilihan bernilai. Pilih tindakan yang paling tepat menurut Anda.' : 'Pilih satu jawaban yang paling tepat.'
    }</p></div>${of(s)
      .map(({ b, no }) => soal(b, no))
      .join('')}</section>`,
).join('')}

<section class="halaman"><h2>Kunci dan skor</h2>
<div class="kunciwrap">${kunciTabel('TWK')}${kunciTabel('TIU')}<div class="kartu"><h3>TKP</h3><table class="tkp"><thead><tr><th></th>${LETTERS.map((l) => `<th>${l}</th>`).join('')}</tr></thead><tbody>${of(
    'TKP',
  )
    .map(({ b, no }) => `<tr><th>${no}</th>${b.q.options.map((o) => `<td class="${o.score === 5 ? 'top' : ''}"><span>${o.score}</span></td>`).join('')}</tr>`)
    .join('')}</tbody></table></div></div>
<div class="baca"><h3>Baca skormu</h3><table>
<tr><th>TWK</th><td>ambang latihan ${passing.TWK} dari ${maks('TWK')}, tercapai dengan ${benar('TWK')} jawaban benar</td></tr>
<tr><th>TIU</th><td>ambang latihan ${passing.TIU} dari ${maks('TIU')}, tercapai dengan ${benar('TIU')} jawaban benar</td></tr>
<tr><th>TKP</th><td>ambang latihan ${passing.TKP} dari ${maks('TKP')}, rata-rata skor ${(passing.TKP / of('TKP').length).toLocaleString('id-ID')} per soal</td></tr></table>
<p>Ambang latihan ini diperkecil sebanding dari ambang SKD CPNS formasi umum (TWK ${penuh.passing.TWK}, TIU ${penuh.passing.TIU}, TKP ${penuh.passing.TKP}). Di ujian, ketiganya harus tercapai sekaligus.</p></div>
</section>

<section class="halaman"><div class="kepala"><h2>Pembahasan</h2><p>Bulatan kuning adalah kunci. Huruf lain menunjukkan jebakan di setiap pilihan yang salah.</p></div>
${SUBS.map(
  (s) =>
    `<h3 class="sub-bahas">${s}</h3>${of(s)
      .map(({ b, no }) => bahas(b, no))
      .join('')}`,
).join('')}
</section>

<section class="ajakan">${logo('logo-skorin-putih')}
<h2>Lanjut latihan di web SKORIN.</h2>
<p class="lead">Set ini 30 soal. Di web ada 21 set Tryout SKD, masing-masing 110 soal, dengan timer seperti CAT, skor otomatis, dan pembahasan setiap nomor.</p>
<div class="paket">
<a href="${WEB}/"><h3>Trial</h3><p class="harga">Gratis</p><p class="per">2 hari sejak mendaftar</p><ul><li>Semua fitur terbuka</li><li>2 set Tryout Perdana lengkap</li><li>1 set soal baru buatan AI</li></ul></a>
<a href="${HARGA}"><h3>Langganan 1 bulan</h3><p class="harga">Rp60.000</p><p class="per">per 30 hari, tidak diperpanjang otomatis</p><ul><li>21 set Tryout SKD</li><li>Buat set soal baru dengan AI</li><li>Semua fitur dan materi</li></ul></a>
<a class="utama" href="${HARGA}"><h3>Akses selamanya</h3><p class="harga">Rp99.000</p><p class="per">sekali bayar, tanpa batas waktu</p><ul><li>Semua isi paket langganan</li><li>Lebih murah daripada 2 bulan langganan</li><li>Data belajar tersimpan di akun</li></ul></a>
</div>
<div class="mulai"><a class="qr" href="${WEB}/">${qr.createSvgTag({ cellSize: 4, margin: 0, scalable: true })}</a><div>
<a class="alamat" href="${WEB}/">skorin.pages.dev</a>
<ol><li>Pindai kode ini atau buka alamatnya, lalu daftar. Trial langsung aktif.</li><li>Buka menu Akun, pilih Langganan 1 bulan atau Akses selamanya.</li><li>Bayar lewat Lynk.id dengan email yang sama. Paket aktif otomatis.</li></ol></div></div>
<footer>SKORIN adalah produk latihan, bukan produk resmi BKN, dan tidak memuat soal asli atau bocoran ujian. Latihan tidak menjamin kelulusan. Harga per Desember 2026; harga terbaru ada di skorin.pages.dev/harga.html.</footer>
</section>
</body></html>`;
}
