import type { VideoView } from './types';

/*
 * How far each Video Pembahasan was watched (#180). Pure, and apart from domain/video.ts because the
 * account sync, part of the first download, needs the merge rule and nothing else about videos.
 */

/** Stopping this close to the end counts as watched: only the closing card is left. */
const END_MARGIN_S = 5;

/** What a video's record says after playing up to `sec`. */
export function viewAt(videoId: string, sec: number, durationSec: number, now: number): VideoView {
  const view: VideoView = { videoId, farSec: Math.floor(Math.min(sec, durationSec)) };
  return sec >= durationSec - END_MARGIN_S ? { ...view, finishedAt: now } : view;
}

/** Two records of one video (two devices, or before and now): the farthest second, and the first time it was finished. */
export function mergeViews(a: VideoView, b: VideoView): VideoView {
  const finished = [a.finishedAt, b.finishedAt].filter((x): x is number => x !== undefined);
  const view: VideoView = { videoId: a.videoId, farSec: Math.max(a.farSec, b.farSec) };
  return finished.length ? { ...view, finishedAt: Math.min(...finished) } : view;
}

export const sameView = (a: VideoView, b: VideoView) => a.farSec === b.farSec && a.finishedAt === b.finishedAt;

/** A record from outside this browser (the account, a backup file), or undefined when it is not one. */
export function asView(x: unknown): VideoView | undefined {
  const v = x as Partial<VideoView> | null | undefined;
  if (!v || typeof v.videoId !== 'string' || !v.videoId || !Number.isFinite(v.farSec)) return undefined;
  const view: VideoView = { videoId: v.videoId, farSec: v.farSec! };
  return Number.isFinite(v.finishedAt) ? { ...view, finishedAt: v.finishedAt } : view;
}
