import { describe, expect, it, vi } from 'vitest';
import type { SupabaseClient } from '@supabase/supabase-js';
import { clubApplicationSchema, submitClubApplication } from '@/lib/club-registration';

const input = { email: ' CLIENT@EXAMPLE.TEST ', password: 'test-password-2026' };
describe('code-free club applications', () => {
  it('accepts email and password without an invitation code', () => {
    expect(clubApplicationSchema.parse(input)).toEqual({ email: 'client@example.test', password: input.password });
  });
  it('rejects invalid email or short password before signup', async () => {
    const signUp = vi.fn();
    const db = { auth: { signUp } } as unknown as SupabaseClient;
    await expect(submitClubApplication(db, { ...input, password: '1234567' }, 'https://example.test/auth')).rejects.toThrow();
    await expect(submitClubApplication(db, { ...input, email: 'invalid' }, 'https://example.test/auth')).rejects.toThrow();
    expect(signUp).not.toHaveBeenCalled();
  });
  it('requests email confirmation without passing access, role, code or billing metadata', async () => {
    const signUp = vi.fn().mockResolvedValue({ error: null });
    const db = { auth: { signUp } } as unknown as SupabaseClient;
    expect(await submitClubApplication(db, { ...input, role: 'admin', status: 'active' }, 'https://example.test/auth')).toEqual({ email: 'client@example.test' });
    expect(signUp).toHaveBeenCalledWith({ email: 'client@example.test', password: input.password, options: { emailRedirectTo: 'https://example.test/auth' } });
  });
  it('does not claim success when signup fails', async () => {
    const db = { auth: { signUp: vi.fn().mockResolvedValue({ error: new Error('signup failed') }) } } as unknown as SupabaseClient;
    await expect(submitClubApplication(db, input, 'https://example.test/auth')).rejects.toThrow('Başvuru alınamadı');
  });
});