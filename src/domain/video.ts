import { getSupabase } from '../lib/supabase';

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

export interface VideoMateri extends VideoRender {
  /** 'tiu-deret-angka'; also the key in videoRender.json and the poster's name. */
  id: string;
  subtest: 'TIU' | 'TWK' | 'TKP';
  /** TIU: a topic of TRIK_TOPICS, or Strategi umum. TWK, TKP: a topic of POLA_TOPICS. */
  topic: string;
  /** free: public bucket, playable by everyone; premium: private bucket, subscribers only, signed URLs. */
  access: VideoAccess;
  /** Under public/, served from the app's own origin. */
  poster: string;
  /** A captions track that says the video has no speech (the sound is only pen and music). */
  captions: string;
  /** What each chapter writes on the page, for those who cannot play the video. */
  naskah: Partial<Record<ChapterLabel, string[]>>;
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
