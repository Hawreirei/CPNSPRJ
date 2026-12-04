import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { db, getSettings, saveSettings } from '../db';

describe('saveSettings', () => {
  beforeEach(async () => {
    await db.meta.clear();
  });

  it('keeps both of two quick changes built from the stored settings', async () => {
    // The plan editor: the exam date, then the minutes, before the page has re-rendered.
    await saveSettings({ studyPlan: { minutesPerDay: 60 } });
    await Promise.all([
      saveSettings((cur) => ({ studyPlan: { ...cur.studyPlan, examDate: '2026-11-21' } })),
      saveSettings((cur) => ({ studyPlan: { ...cur.studyPlan, minutesPerDay: 90 } })),
    ]);
    expect((await getSettings()).studyPlan).toEqual({ examDate: '2026-11-21', minutesPerDay: 90 });
  });

  it('still merges a plain patch into the rest of the settings', async () => {
    await saveSettings({ studyPlan: { minutesPerDay: 60 } });
    await saveSettings({ durationMinutes: 50 });
    const s = await getSettings();
    expect(s.durationMinutes).toBe(50);
    expect(s.studyPlan).toEqual({ minutesPerDay: 60 });
  });
});
