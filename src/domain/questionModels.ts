import { EQUAL_PAIRS, NEAREST_VALUE } from './blueprint';
import type { BatchItem, Subtest } from './types';

/*
 * Question models: the forms a topic is asked in on recent SKD papers. Left to itself the AI
 * writes the form it knows best (a topic's "Soal Cerita" is nearly always speed or shared work), so
 * each question of a topic is given the next model in turn and its description goes into the
 * prompt. The models are the app's own reading of recent TIU papers, not official BKN material.
 */

export interface QuestionModel {
  /** Short, as the learner would name it. */
  name: string;
  /** How the question is built, for the AI. */
  form: string;
}

export const QUESTION_MODELS: Partial<Record<Subtest, Record<string, QuestionModel[]>>> = {
  TIU: {
    [EQUAL_PAIRS]: [
      {
        name: 'perkalian bersilang a × b = c × d',
        form: 'soal cerita singkat (susunan kursi, kardus, paket, atau petak) lalu "Pasangan yang bernilai sama adalah …". Kelima opsi berupa persamaan "a × b = c × d" dengan bilangan dua digit, tepat satu yang benar; pengecoh hampir benar (beda satu faktor prima). Kosongkan "mathExpression". Pembahasan memakai faktor prima atau banding silang, bukan menghitung hasil kali penuh.',
      },
      {
        name: 'pembagian bersilang a ÷ b = c ÷ d',
        form: 'soal cerita singkat tentang pembagian rata (bahan dibagi ke beberapa wadah atau orang) lalu "Pasangan yang bernilai sama adalah …". Kelima opsi berupa persamaan "a ÷ b = c ÷ d", tepat satu yang benar. Kosongkan "mathExpression". Pembahasan memakai banding silang (a × d = b × c).',
      },
      {
        name: 'susunan lain dengan jumlah sama',
        form: 'soal cerita menyebut satu jumlah sebagai perkalian (misalnya 26 baris berisi 36 kursi), lalu "Susunan berikut yang jumlahnya sama adalah …". Kelima opsi berupa perkalian "a × b" tanpa hasil, tepat satu yang hasilnya sama. Isi "mathExpression" dengan perkalian di soal (misalnya "26 * 36").',
      },
    ],
    [NEAREST_VALUE]: [
      {
        name: 'perkalian lalu pembagian',
        form: '"Nilai yang paling mendekati 717 × 32 : 38 adalah …" dengan bilangan dua sampai tiga digit yang tidak habis dibagi. Opsi bilangan bulat (kelipatan 10 atau 100) yang berjarak cukup lebar.',
      },
      {
        name: 'campuran desimal, pecahan, dan persen',
        form: '"Nilai yang paling mendekati 0,48 × 2.010 + 19,7% × 503 adalah …"; setiap bilangan dekat dengan bilangan bulat yang mudah dihitung.',
      },
      {
        name: 'akar dan pangkat',
        form: '"Nilai yang paling mendekati √1.230 × 9,8 adalah …" atau pangkat dari desimal; akar dan pangkat yang tidak bulat.',
      },
    ],
    'Selisih Kuadrat & Aljabar': [
      {
        name: 'selisih kuadrat bilangan besar',
        form: '"65432² − 65431 × 65433 = …" atau sejenisnya: bilangan lima digit yang tidak mungkin dihitung langsung, diselesaikan dengan a² − (a − 1)(a + 1) = 1 atau pola serupa.',
      },
      {
        name: 'kuadrat jumlah dan selisih',
        form: '"(234 − 13)² − (161 + 59)² = …": diselesaikan dengan a² − b² = (a + b)(a − b).',
      },
      {
        name: 'bentuk aljabar dengan nilai diketahui',
        form: '"Jika x + y = 12 dan x − y = 4, maka x² − y² = …", atau nilai (a + b)² dan a² + b² dari a + b dan ab yang diketahui.',
      },
    ],
    'Pekerjaan & Kran': [
      {
        name: 'kerja bersama',
        form: 'A menyelesaikan pekerjaan dalam p hari dan B dalam q hari; berapa lama bila bersama, atau berapa lama salah satunya bila waktu bersama diketahui.',
      },
      { name: 'kerja bergantian atau bergabung di tengah', form: 'pekerja bekerja bergantian per hari, atau ada yang bergabung atau berhenti di tengah pekerjaan.' },
      {
        name: 'kran pengisi dan saluran buang',
        form: 'kran pengisi dan saluran pembuang (atau dua kran pengisi) dibuka bersamaan; berapa jam bak penuh. Pembahasan memakai total pekerjaan = KPK waktu, lalu menjumlahkan atau mengurangkan kecepatan.',
      },
      {
        name: 'tambahan pekerja',
        form: 'proyek n pekerja dalam d hari terhenti beberapa hari, lalu berapa tambahan pekerja agar selesai tepat waktu (perbandingan berbalik nilai).',
      },
    ],
    'Jarak, Waktu, Kecepatan': [
      {
        name: 'kecepatan rata-rata pergi-pulang',
        form: 'pergi dengan kecepatan v₁ dan pulang v₂ pada jarak sama; rata-rata = total jarak : total waktu, bukan rata-rata biasa (60 dan 40 menjadi 48, bukan 50).',
      },
      { name: 'berpapasan', form: 'dua kendaraan berangkat dari dua kota berlawanan arah, mungkin pada jam berbeda; kapan atau di mana berpapasan.' },
      { name: 'menyusul', form: 'kendaraan kedua berangkat belakangan dari tempat yang sama dengan kecepatan lebih tinggi; kapan menyusul.' },
      { name: 'kereta melewati terowongan atau jembatan', form: 'panjang kereta ikut dihitung: jarak = panjang kereta + panjang terowongan atau jembatan.' },
    ],
    'Soal Cerita': [
      { name: 'untung, rugi, dan diskon', form: 'harga beli, harga jual, persentase untung atau rugi, atau diskon bertingkat.' },
      { name: 'umur', form: 'perbandingan atau selisih umur sekarang, beberapa tahun lalu, dan beberapa tahun lagi.' },
      { name: 'campuran dan konsentrasi', form: 'mencampur dua bahan dengan harga atau kadar berbeda.' },
      { name: 'perbandingan senilai dan berbalik nilai', form: 'resep, bahan bakar, atau jumlah pekerja dan waktu.' },
      { name: 'himpunan dua kelompok', form: 'peserta yang menyukai A, B, keduanya, atau tidak keduanya (irisan himpunan).' },
    ],
    Silogisme: [
      {
        name: 'semua dan sebagian',
        form: '"Semua A adalah B. Sebagian C adalah A." Kesimpulan: "Sebagian C adalah B." Pengecoh menaikkan "sebagian" menjadi "semua" atau membalik arah.',
      },
      {
        name: 'individu dan negasi',
        form: '"Semua guru berstamina baik. Budi tidak berstamina baik." Kesimpulan: "Budi bukan guru." Pengecoh membalik arah panah ("Budi bukan atlet") atau menegaskan akibat.',
      },
      { name: 'tidak ada', form: '"Tidak ada A yang B. Semua C adalah A." Kesimpulan: "Tidak ada C yang B."' },
      { name: 'jika-maka', form: 'modus ponens, modus tollens, atau rantai jika-maka; pengecoh dari kekeliruan menegaskan akibat atau mengingkari sebab.' },
      { name: 'atau (disjungsi)', form: '"p atau q. Bukan p." Kesimpulan: "q".' },
    ],
  },
};

export const modelsOf = (subtest: Subtest, topic: string): QuestionModel[] => QUESTION_MODELS[subtest]?.[topic] ?? [];

/**
 * Gives each item of a topic with models the next model in turn, from a random start, so a set
 * with two questions of a topic gets two different forms and the next set starts elsewhere.
 * Items that already have a model keep it.
 */
export function withModels(subtest: Subtest, items: BatchItem[], random: () => number = Math.random): BatchItem[] {
  const next = new Map<string, number>();
  return items.map((it) => {
    const models = modelsOf(subtest, it.topic);
    if (!models.length || it.model) return it;
    const k = next.get(it.topic) ?? Math.floor(random() * models.length);
    next.set(it.topic, k + 1);
    return { ...it, model: models[k % models.length].name };
  });
}

/** The descriptions of the models these items ask for, one line each; empty when none. */
export function modelGuide(subtest: Subtest, items: BatchItem[]): string {
  const asked = new Set(items.flatMap((it) => (it.model ? [`${it.topic}|${it.model}`] : [])));
  const lines = [...asked].flatMap((key) => {
    const [topic, name] = key.split('|');
    const m = modelsOf(subtest, topic).find((x) => x.name === name);
    return m ? [`- ${topic}, model ${m.name}: ${m.form}`] : [];
  });
  return lines.length ? `Model soal yang diminta (WAJIB diikuti untuk soal yang menyebut modelnya):\n${lines.join('\n')}` : '';
}
