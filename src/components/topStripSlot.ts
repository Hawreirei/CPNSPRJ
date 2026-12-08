import { createContext } from 'react';

/**
 * Layout's slot above the page, across the content column, for TopStrip. `undefined` outside
 * Layout (the notice then renders in place); `null` until the slot is mounted.
 */
export const TopStripSlot = createContext<HTMLElement | null | undefined>(undefined);
