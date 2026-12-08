import { useContext, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { TopStripSlot } from './topStripSlot';

/**
 * A notice across the top of the content column, flush with its edges (backup reminders): it reads
 * as part of the window, not as one more card in the page.
 */
export function TopStrip({ label, children }: { label: string; children: ReactNode }) {
  const slot = useContext(TopStripSlot);
  const strip = (
    <div role="region" aria-label={label} className="strip strip-top no-print">
      <div className="mx-auto flex max-w-[1280px] flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2.5 md:px-8 xl:px-10">{children}</div>
    </div>
  );
  if (slot === undefined) return strip;
  return slot ? createPortal(strip, slot) : null;
}
