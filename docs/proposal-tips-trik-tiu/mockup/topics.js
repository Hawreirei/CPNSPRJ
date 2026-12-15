// Draws the page's topic list; data-topic on <body> names the active one.
const T = [
  [null, [['Strategi umum']]],
  [
    'Verbal',
    [
      ['Silogisme', 80],
      ['Penalaran Induktif', 64],
      ['Penalaran Analitis', 35],
    ],
  ],
  [
    'Numerik',
    [
      ['Aritmetika', 72],
      ['Pasangan Bernilai Sama', 40],
      ['Nilai Paling Mendekati', 55],
      ['Selisih Kuadrat & Aljabar', 90],
      ['Deret Angka', 66],
      ['Tabel Angka', 50],
      ['Perbandingan Kuantitatif', 42],
      ['Soal Cerita', 58],
      ['Pekerjaan & Kran', 0],
      ['Analisis Data', 70],
    ],
  ],
  [
    'Figural',
    [
      ['Analogi Figural', 61],
      ['Deret Figural', 48],
      ['Matriks Figural', 30],
    ],
  ],
];
const col = (v) => (v >= 60 ? 'var(--lulus)' : v >= 45 ? '#e0a100' : 'var(--red)');
const act = document.body.dataset.topic;
document.querySelector('.tl').innerHTML =
  T.map(
    ([g, items]) =>
      (g ? `<div class="g">${g} <span>${items.length}</span></div>` : '') +
      items
        .map(([n, v]) =>
          v === undefined
            ? `<div class="ti strat ${n === act ? 'on' : ''}">${n}</div>`
            : `<div class="ti ${n === act ? 'on' : ''}">${n.replace('&', '&amp;')}<div class="m"><i style="width:${v}%;background:${col(v)}"></i></div></div>`,
        )
        .join(''),
  ).join('') + '<p class="leg">Garis: penguasaan Anda dari ujian dan latihan. Kosong: belum pernah dikerjakan.</p>';
