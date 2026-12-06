import { describe, expect, it } from 'vitest';
import { isWeakPasswordError, passwordProblem } from '../auth/password';

describe('password rule', () => {
  it('accepts 8+ characters with lowercase, uppercase and a digit', () => {
    expect(passwordProblem('Belajar2026')).toBeNull();
    expect(passwordProblem('aB345678')).toBeNull();
  });

  it('says what is missing, in Indonesian', () => {
    expect(passwordProblem('aB3')).toBe('Kata sandi minimal 8 karakter.');
    expect(passwordProblem('abc')).toBe('Kata sandi minimal 8 karakter, dengan huruf besar dan angka.');
    expect(passwordProblem('belajarcpns')).toBe('Kata sandi perlu huruf besar dan angka.');
    expect(passwordProblem('12345678')).toBe('Kata sandi perlu huruf kecil dan huruf besar.');
    expect(passwordProblem('BELAJAR1')).toBe('Kata sandi perlu huruf kecil.');
    expect(passwordProblem('')).toBe('Kata sandi minimal 8 karakter, dengan huruf kecil, huruf besar dan angka.');
  });

  it('recognises the server refusing a weak password', () => {
    expect(isWeakPasswordError('Password should be at least 8 characters.')).toBe(true);
    expect(isWeakPasswordError('Password should contain at least one character of each: abcdefghijklmnopqrstuvwxyz, ABCDEFGHIJKLMNOPQRSTUVWXYZ, 0123456789.')).toBe(true);
    expect(isWeakPasswordError('Invalid login credentials')).toBe(false);
  });
});
