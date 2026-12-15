// Draws the app's sidebar; data-on names the active item.
const I = {
  home: '<path d="M3 10l7-6 7 6v7H3z"/>',
  exam: '<rect x="4" y="3" width="12" height="15" rx="2"/><path d="M7 8l2 2 4-4M7 14h6"/>',
  book: '<rect x="4" y="3" width="12" height="15" rx="2"/><path d="M7 7h6M7 10h6"/>',
  chart: '<path d="M3 17h15M5 13l4-4 3 3 5-6"/>',
  plus: '<path d="M10 4v12M4 10h12"/>',
  folder: '<path d="M3 6h5l2 2h7v9H3z"/>',
  bank: '<ellipse cx="10" cy="5" rx="6" ry="2.5"/><path d="M4 5v10c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5V5M4 10c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5"/>',
  list: '<path d="M7 5h10M7 10h10M7 15h10M3 5h.5M3 10h.5M3 15h.5"/>',
  cards: '<rect x="3" y="6" width="11" height="11" rx="2"/><path d="M7 3h10v10"/>',
  sigma: '<path d="M15 4H5l6 6-6 6h10"/>',
  shapes: '<rect x="3" y="3" width="6" height="6"/><rect x="11" y="3" width="6" height="6"/><rect x="3" y="11" width="6" height="6"/><circle cx="14" cy="14" r="3"/>',
  target: '<circle cx="10" cy="10" r="7"/><circle cx="10" cy="10" r="3"/>',
  bolt: '<path d="M11 2L4 11h5l-1 7 7-9h-5z"/>',
  key: '<circle cx="6" cy="14" r="3"/><path d="M8 12l8-8M13 7l2 2"/>',
  gear: '<circle cx="10" cy="10" r="3"/><path d="M10 2v3M10 15v3M2 10h3M15 10h3M4.3 4.3l2.1 2.1M13.6 13.6l2.1 2.1M4.3 15.7l2.1-2.1M13.6 6.4l2.1-2.1"/>',
  help: '<circle cx="10" cy="10" r="7.5"/><path d="M8 8a2 2 0 114 0c0 1.5-2 1.5-2 3M10 14v.5"/>',
};
const N = [
  [null, [['home', 'Beranda']]],
  [
    'Belajar',
    [
      ['exam', 'Latihan Ujian'],
      ['book', 'Buku Kesalahan'],
      ['chart', 'Progres Belajar'],
    ],
  ],
  [
    'Soal',
    [
      ['plus', 'Buat Soal'],
      ['folder', 'Set Saya'],
      ['bank', 'Bank Soal'],
    ],
  ],
  [
    'Materi',
    [
      ['list', 'Kisi-kisi SKD'],
      ['cards', 'Kartu Hafalan TWK'],
      ['sigma', 'Kamus Rumus TIU'],
      ['bolt', 'Tips & Trik TIU', 1],
      ['shapes', 'Lab Pola'],
      ['target', 'Pola Jawaban TWK & TKP'],
    ],
  ],
  [
    'Sistem',
    [
      ['key', 'API Key'],
      ['gear', 'Pengaturan'],
      ['help', 'Bantuan'],
    ],
  ],
];
const on = document.body.dataset.on;
const side = document.querySelector('.side');
side.innerHTML =
  '<div class="logo">SK<i></i>RIN</div>' +
  N.map(
    ([g, items]) =>
      (g ? `<div class="grp">${g}</div>` : '') +
      items
        .map(([ic, l, isNew]) => `<div class="nav ${l === on ? 'on' : ''}"><svg viewBox="0 0 20 20">${I[ic]}</svg>${l}${isNew ? '<span class="new">BARU</span>' : ''}</div>`)
        .join(''),
  ).join('') +
  '<div class="ver">Versi 1.33.0 · mockup</div>';
