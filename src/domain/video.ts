import { getSupabase } from '../lib/supabase';
import { polaPath } from './pola';
import { STRATEGI, trikPath } from './trik';

/*
 * Video Pembahasan (#175): one short video per question type in the Materi pages, starting with
 * Tips & Trik TIU (#177). The videos are written on the page (Sketchnote, 16:9, no voice-over), so
 * there is nothing to subtitle; the script beside the player is the text version of each chapter.
 * The files live in Supabase Storage; this module is the only place their URLs are made, so moving
 * them (to R2, say) changes nothing else. See docs/proposal-video-pembahasan/.
 */

export type VideoAccess = 'free' | 'premium';
/** TIU videos run Hook, Kenali, Cara cepat, Trik lain, Jebakan, Penutup; Pola Jawaban (TWK, TKP) puts Ciri jawaban and Bentuk lain in place of the two trick chapters. */
export type ChapterLabel = 'Hook' | 'Kenali' | 'Cara cepat' | 'Ciri jawaban' | 'Trik lain' | 'Bentuk lain' | 'Jebakan' | 'Penutup';
export const CHAPTER_LABELS: ChapterLabel[] = ['Hook', 'Kenali', 'Cara cepat', 'Ciri jawaban', 'Trik lain', 'Bentuk lain', 'Jebakan', 'Penutup'];

export interface VideoChapter {
  /** Seconds from the start. */
  at: number;
  label: ChapterLabel;
}

/** What scripts/video/manifest.mjs measures from the rendered file (src/data/videoRender.json). */
export interface VideoRender {
  /** File name in the bucket; the version in the name (`.v2.mp4`) keeps a new render out of old caches. */
  file: string;
  durationSec: number;
  bytes: number;
  chapters: VideoChapter[];
  /** domain/videoHash.ts of the data the video shows, when it was rendered. */
  dataHash: string;
  /** YYYY-MM-DD. */
  renderedAt: string;
}

/** What a link to a video needs to know. */
export interface VideoRef {
  /** 'tiu-deret-angka'; also the key in videoRender.json and the poster's name. */
  id: string;
  subtest: 'TIU' | 'TWK' | 'TKP';
  /** TIU: a topic of TRIK_TOPICS, or Strategi umum. TWK, TKP: a topic of POLA_TOPICS. */
  topic: string;
  durationSec: number;
}

export interface VideoMateri extends VideoRender, VideoRef {
  /** free: public bucket, playable by everyone; premium: private bucket, subscribers only, signed URLs. */
  access: VideoAccess;
  /** Under public/, served from the app's own origin. */
  poster: string;
  /** A captions track that says the video has no speech (the sound is only pen and music). */
  captions: string;
  /** What each chapter writes on the page, for those who cannot play the video. */
  naskah: Partial<Record<ChapterLabel, string[]>>;
}

/**
 * Every video, in the order of the pages that show them. Kept here, apart from the scripts and chapters
 * in data/videoMateri.ts (±90 KB), so pages that only link to a video (#180) stay light; a unit test
 * keeps the two equal.
 */
export const VIDEOS: VideoRef[] = [
  { id: 'tiu-strategi-umum', subtest: 'TIU', topic: 'Strategi umum', durationSec: 98 },
  { id: 'tiu-silogisme', subtest: 'TIU', topic: 'Silogisme', durationSec: 115 },
  { id: 'tiu-penalaran-induktif', subtest: 'TIU', topic: 'Penalaran Induktif', durationSec: 119 },
  { id: 'tiu-penalaran-analitis', subtest: 'TIU', topic: 'Penalaran Analitis', durationSec: 112 },
  { id: 'tiu-aritmetika', subtest: 'TIU', topic: 'Aritmetika', durationSec: 96.5 },
  { id: 'tiu-pasangan-bernilai-sama', subtest: 'TIU', topic: 'Pasangan Bernilai Sama', durationSec: 109 },
  { id: 'tiu-nilai-paling-mendekati', subtest: 'TIU', topic: 'Nilai Paling Mendekati', durationSec: 98 },
  { id: 'tiu-selisih-kuadrat', subtest: 'TIU', topic: 'Selisih Kuadrat & Aljabar', durationSec: 93.5 },
  { id: 'tiu-deret-angka', subtest: 'TIU', topic: 'Deret Angka', durationSec: 110 },
  { id: 'tiu-tabel-angka', subtest: 'TIU', topic: 'Tabel Angka', durationSec: 96.5 },
  { id: 'tiu-perbandingan-kuantitatif', subtest: 'TIU', topic: 'Perbandingan Kuantitatif', durationSec: 99.5 },
  { id: 'tiu-soal-cerita', subtest: 'TIU', topic: 'Soal Cerita', durationSec: 103 },
  { id: 'tiu-pekerjaan-kran', subtest: 'TIU', topic: 'Pekerjaan & Kran', durationSec: 96.5 },
  { id: 'tiu-analisis-data', subtest: 'TIU', topic: 'Analisis Data', durationSec: 99 },
  { id: 'tiu-analogi-figural', subtest: 'TIU', topic: 'Analogi Figural', durationSec: 97.5 },
  { id: 'tiu-deret-figural', subtest: 'TIU', topic: 'Deret Figural', durationSec: 102.5 },
  { id: 'tiu-matriks-figural', subtest: 'TIU', topic: 'Matriks Figural', durationSec: 94 },
  { id: 'twk-nasionalisme', subtest: 'TWK', topic: 'Nasionalisme', durationSec: 110.5 },
  { id: 'twk-integritas', subtest: 'TWK', topic: 'Integritas', durationSec: 110.5 },
  { id: 'twk-bela-negara', subtest: 'TWK', topic: 'Bela Negara', durationSec: 110.5 },
  { id: 'twk-bhinneka-tunggal-ika', subtest: 'TWK', topic: 'Bhinneka Tunggal Ika', durationSec: 109 },
  { id: 'twk-bahasa-indonesia', subtest: 'TWK', topic: 'Bahasa Indonesia', durationSec: 113 },
  { id: 'tkp-pelayanan-publik', subtest: 'TKP', topic: 'Pelayanan Publik', durationSec: 115 },
  { id: 'tkp-profesionalisme', subtest: 'TKP', topic: 'Profesionalisme', durationSec: 114 },
  { id: 'tkp-jejaring-kerja', subtest: 'TKP', topic: 'Jejaring Kerja', durationSec: 116 },
  { id: 'tkp-sosial-budaya', subtest: 'TKP', topic: 'Sosial Budaya', durationSec: 114.5 },
  { id: 'tkp-tik', subtest: 'TKP', topic: 'Teknologi Informasi & Komunikasi', durationSec: 115 },
  { id: 'tkp-anti-radikalisme', subtest: 'TKP', topic: 'Anti Radikalisme', durationSec: 113 },
];

/** The video of a question type, if it has one: enough to link to it. */
export const videoRef = (subtest: string, topic: string): VideoRef | undefined => VIDEOS.find((v) => v.subtest === subtest && v.topic === topic);

/**
 * The page that plays a video, opened at its player and ready at a chapter (from the start without one).
 * Nothing is downloaded until Play is pressed there.
 */
export function videoPath(v: Pick<VideoRef, 'subtest' | 'topic'>, bab: ChapterLabel = 'Hook'): string {
  const page = v.subtest !== 'TIU' ? polaPath(v.topic) : trikPath(v.topic === STRATEGI ? undefined : v.topic);
  return `${page}${page.includes('?') ? '&' : '?'}bab=${encodeURIComponent(bab)}`;
}

/** The Supabase project that stores the videos; the build's own when it has accounts. Also in the CSP (vite.config.ts). */
export const VIDEO_ORIGIN = 'https://aehnismvyxgihmsftane.supabase.co';
const ORIGIN = (import.meta.env.VITE_SUPABASE_URL as string | undefined) ?? VIDEO_ORIGIN;
export const FREE_BUCKET = 'video';
export const PREMIUM_BUCKET = 'video-premium';
/** How long a signed URL for a premium video lasts: enough to watch, pause and come back. */
const SIGNED_SECONDS = 60 * 60;

export const publicVideoUrl = (file: string) => `${ORIGIN}/storage/v1/object/public/${FREE_BUCKET}/${encodeURIComponent(file)}`;

/** The URL to play, asked for when Play is pressed (never when the page opens): public, or signed for a subscriber. */
export async function videoSource(v: Pick<VideoMateri, 'access' | 'file'>): Promise<string> {
  if (v.access === 'free') return publicVideoUrl(v.file);
  const supabase = await getSupabase();
  if (!supabase) throw new Error('Akun tidak aktif di versi ini.');
  const { data, error } = await supabase.storage.from(PREMIUM_BUCKET).createSignedUrl(v.file, SIGNED_SECONDS);
  if (error || !data?.signedUrl) throw new Error(error?.message ?? 'Video belum bisa dibuka.');
  return data.signedUrl;
}

/**
 * Whether the video can be played here:
 * - ready: play it;
 * - premium: a premium video and no subscription;
 * - account: a premium video in a build without accounts (no one can subscribe), so only the script;
 * - offline: no connection, so only the script.
 */
export type VideoState = 'ready' | 'premium' | 'account' | 'offline';
export function videoState(v: Pick<VideoMateri, 'access'>, o: { saas: boolean; paid: boolean; online: boolean }): VideoState {
  if (v.access === 'premium' && !o.saas) return 'account';
  if (v.access === 'premium' && !o.paid) return 'premium';
  return o.online ? 'ready' : 'offline';
}

/** 107.5 → "1:47". */
export function fmtClock(sec: number): string {
  const s = Math.floor(sec);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
/** 107.5 → "1 menit 47 detik", for screen readers. */
export function fmtLength(sec: number): string {
  const s = Math.floor(sec),
    m = Math.floor(s / 60),
    r = s % 60;
  return [m && `${m} menit`, r && `${r} detik`].filter(Boolean).join(' ') || '0 detik';
}
/** 11772385 → "11,8 MB" (what playing it costs on a phone's quota). */
export const fmtMB = (bytes: number) => `${(bytes / 1e6).toLocaleString('id-ID', { maximumFractionDigits: 1, minimumFractionDigits: 1 })} MB`;
/** 1.25 → "1,25×". */
export const fmtSpeed = (x: number) => `${x.toLocaleString('id-ID')}×`;
