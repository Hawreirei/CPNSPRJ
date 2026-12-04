import { db } from '../db';
import type { ApiKeyRecord } from '../domain/types';
import { SAAS } from '../lib/supabase';

/** The one "key" in SaaS mode: requests go to the app's server, which holds the real AI key. */
export const CLOUD_KEY_ID = 'cloud';
export const CLOUD_MODEL = 'server';

export const cloudKeyRecord = (): ApiKeyRecord => ({
  id: CLOUD_KEY_ID,
  provider: 'cloud',
  label: 'AI CASN Set Builder',
  model: CLOUD_MODEL,
  isDefault: true,
  createdAt: Date.now(),
  autoModel: false,
  models: [{ id: CLOUD_MODEL, label: 'AI server (termasuk langganan)' }],
  modelsFetchedAt: Date.now(),
});

/** Store the server key once and make it the default, so every AI feature uses it. */
export async function ensureCloudKey(): Promise<void> {
  if (!SAAS) return;
  await db.transaction('rw', db.keys, async () => {
    if (!(await db.keys.get(CLOUD_KEY_ID))) await db.keys.add(cloudKeyRecord());
    await db.keys.toCollection().modify((k) => {
      k.isDefault = k.id === CLOUD_KEY_ID;
    });
  });
}
