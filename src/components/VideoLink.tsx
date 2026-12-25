import type { ReactNode } from 'react';
import { fmtClock, videoPath, videoRef, type ChapterLabel } from '../domain/video';

/**
 * A link to a question type's Video Pembahasan (#180), or nothing when it has none. Opens the page that
 * plays it, at the player and ready at `bab`. The text is "Tonton video (1:50)" unless given.
 */
export function VideoLink({ subtest, topic, bab, newTab, children }: { subtest: string; topic: string; bab?: ChapterLabel; newTab?: boolean; children?: ReactNode }) {
  const v = videoRef(subtest, topic);
  if (!v) return null;
  return (
    <a className="whitespace-nowrap text-brand-600 underline dark:text-brand-300" href={`#${videoPath(v, bab)}`} {...(newTab && { target: '_blank', rel: 'noreferrer' })}>
      <svg viewBox="0 0 24 24" className="mr-1 inline h-[0.85em] w-[0.85em] align-[-0.06em]" fill="currentColor" aria-hidden>
        <path d="M6 4.5v15a1 1 0 0 0 1.5.86l12-7.5a1 1 0 0 0 0-1.72l-12-7.5A1 1 0 0 0 6 4.5Z" />
      </svg>
      {children ?? `Tonton video (${fmtClock(v.durationSec)})`}
      {newTab && ' (tab baru)'}
    </a>
  );
}
