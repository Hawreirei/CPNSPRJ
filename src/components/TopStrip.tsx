import type { ReactNode } from 'react';

/**
 * A notice across the top of the page, flush with the edges of the content column (backup
 * reminders): it reads as part of the window, not as one more card. Put it first in the page; the
 * negative margins undo the page padding of Layout.
 */
export function TopStrip({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div role="region" aria-label={label} className="strip strip-top no-print -mx-4 -mt-4 md:-mx-8 md:-mt-7 xl:-mx-10">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2.5 md:px-8 xl:px-10">{children}</div>
    </div>
  );
}
