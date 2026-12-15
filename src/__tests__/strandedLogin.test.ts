import { describe, expect, it } from 'vitest';
import { hasSignInCode, RETRY_WINDOW_MS, strandedNextStep, withoutSignInCode } from '../auth/strandedLogin';

describe('stranded sign-in', () => {
  it('spots the code Google and email links come back with, in the query and not the #/route', () => {
    expect(hasSignInCode('https://skorin.pages.dev/?code=abc')).toBe(true);
    expect(hasSignInCode('https://skorin.pages.dev/?code=abc#/latihan')).toBe(true);
    expect(hasSignInCode('https://skorin.pages.dev/')).toBe(false);
    expect(hasSignInCode('https://skorin.pages.dev/#/akun?code=abc')).toBe(false);
  });

  it('drops the code and flow id but keeps the path, other parameters and the #/route', () => {
    expect(withoutSignInCode('https://skorin.pages.dev/?code=abc')).toBe('https://skorin.pages.dev/');
    expect(withoutSignInCode('https://hawreirei.github.io/CPNSPRJ/?code=abc&sb_flow_id=f1#/latihan')).toBe('https://hawreirei.github.io/CPNSPRJ/#/latihan');
    expect(withoutSignInCode('https://skorin.pages.dev/?ref=wa&code=abc')).toBe('https://skorin.pages.dev/?ref=wa');
  });

  it('retries Google once when the page came straight back from Google', () => {
    const now = 1_000_000_000;
    expect(strandedNextStep('https://accounts.google.com/', null, now)).toBe('retry');
    // The retry came back stranded too: say so rather than loop.
    expect(strandedNextStep('https://accounts.google.com/', now - 10_000, now)).toBe('notice');
    // An old retry is a new attempt.
    expect(strandedNextStep('https://accounts.google.com/', now - RETRY_WINDOW_MS, now)).toBe('retry');
  });

  it('never sends an email link or an unknown origin to Google', () => {
    const now = 1_000_000_000;
    expect(strandedNextStep('', null, now)).toBe('notice');
    expect(strandedNextStep('android-app://com.google.android.gm/', null, now)).toBe('notice');
    expect(strandedNextStep('https://accounts.google.com.evil.example/', null, now)).toBe('notice');
  });
});
