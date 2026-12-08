import { describe, expect, it, vi } from 'vitest';
import type { SupabaseClient } from '@supabase/supabase-js';
import { clubApplicationSchema, submitClubApplication } from '@/lib/club-registration';

const input = { email: ' CLIENT@EXAMPLE.TEST ' };
describe('passwordless club applications', () => {
  it('accepts an email without a password or invitation code', () => {
    expect(clubApplicationSchema.parse(input)).toEqual({ email: 'client@example.test' });
  });
  it('rejects an invalid email before requesting a link', async () => {
    const signInWithOtp = vi.fn();
    const db = { auth: { signInWithOtp } } as unknown as SupabaseClient;
    await expect(submitClubApplication(db, { email: 'invalid' }, 'https://example.test/auth')).rejects.toThrow();
    expect(signInWithOtp).not.toHaveBeenCalled();
  });
  it('requests a magic link without a password, role, entitlement or invitation metadata', async () => {
    const signInWithOtp = vi.fn().mockResolvedValue({ error: null });
    const db = { auth: { signInWithOtp } } as unknown as SupabaseClient;
    expect(await submitClubApplication(db, { ...input, password: 'unused', role: 'admin', status: 'active' }, 'https://example.test/auth')).toEqual({ email: 'client@example.test' });
    expect(signInWithOtp).toHaveBeenCalledWith({
      email: 'client@example.test',
      options: { emailRedirectTo: 'https://example.test/auth', shouldCreateUser: true },
    });
  });
  it('does not claim success when the email link fails', async () => {
    const db = { auth: { signInWithOtp: vi.fn().mockResolvedValue({ error: new Error('email failed') }) } } as unknown as SupabaseClient;
    await expect(submitClubApplication(db, input, 'https://example.test/auth')).rejects.toThrow('Giriş bağlantısı gönderilemedi');
  });
});
