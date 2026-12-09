import { describe, expect, it, vi } from 'vitest';
import type { SupabaseClient } from '@supabase/supabase-js';
import { clubApplicationSchema, signInClub, submitClubApplication } from '@/lib/club-registration';

const input = { email: ' CLIENT@EXAMPLE.TEST ', password: 'test-password-123' };
describe('email/password club applications', () => {
  it('normalizes email and requires a password', () => {
    expect(clubApplicationSchema.parse(input)).toEqual({ email: 'client@example.test', password: input.password });
    expect(clubApplicationSchema.safeParse({ email: input.email }).success).toBe(false);
    expect(clubApplicationSchema.safeParse({ ...input, password: 'short' }).success).toBe(false);
  });
  it('rejects an invalid email before signup', async () => {
    const signUp = vi.fn();
    const db = { auth: { signUp } } as unknown as SupabaseClient;
    await expect(submitClubApplication(db, { ...input, email: 'invalid' }, 'https://example.test/auth')).rejects.toThrow();
    expect(signUp).not.toHaveBeenCalled();
  });
  it('signs up without role, entitlement or invitation metadata', async () => {
    const signUp = vi.fn().mockResolvedValue({ data: { session: {} }, error: null });
    const db = { auth: { signUp } } as unknown as SupabaseClient;
    expect(await submitClubApplication(db, { ...input, role: 'admin', status: 'active' }, 'https://example.test/auth')).toEqual({ email: 'client@example.test' });
    expect(signUp).toHaveBeenCalledWith({ email: 'client@example.test', password: input.password, options: { emailRedirectTo: 'https://example.test/auth' } });
  });
  it('does not claim success without a session', async () => {
    const db = { auth: { signUp: vi.fn().mockResolvedValue({ data: { session: null }, error: null }) } } as unknown as SupabaseClient;
    await expect(submitClubApplication(db, input, 'https://example.test/auth')).rejects.toThrow('oturum');
  });
  it('uses password sign-in without requesting an email link', async () => {
    const signInWithPassword = vi.fn().mockResolvedValue({ error: null });
    await signInClub({ auth: { signInWithPassword } } as unknown as SupabaseClient, input);
    expect(signInWithPassword).toHaveBeenCalledWith({ email: 'client@example.test', password: input.password });
  });
  it('reports failed login instead of claiming success', async () => {
    const db = { auth: { signInWithPassword: vi.fn().mockResolvedValue({ error: { code: 'invalid_credentials' } }) } } as unknown as SupabaseClient;
    await expect(signInClub(db, input)).rejects.toThrow('E-posta veya şifre doğru değil.');
  });
});