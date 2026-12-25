import { db } from '../db';
import type { VideoView } from '../domain/types';
import { mergeViews, sameView, viewAt } from '../domain/videoViews';

/** Note that a video played up to `sec`. Watching an earlier part again changes nothing. */
export async function recordView(videoId: string, sec: number, durationSec: number, now = Date.now()): Promise<void> {
  await saveViews([viewAt(videoId, sec, durationSec, now)]);
}

/** Merge records into the ones here (also when a backup is imported). */
export async function saveViews(views: VideoView[]): Promise<void> {
  await db.transaction('rw', db.videoViews, async () => {
    for (const v of views) {
      const old = await db.videoViews.get(v.videoId);
      const next = old ? mergeViews(old, v) : v;
      if (!old || !sameView(old, next)) await db.videoViews.put(next);
    }
  });
}
