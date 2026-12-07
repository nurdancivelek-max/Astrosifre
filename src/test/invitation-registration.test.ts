import { describe, expect, it, vi } from 'vitest';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';
import { registerInvitedAccount } from '@/lib/invitation-registration.server';
import { invitationRegistrationSchema } from '@/lib/private-client-rules';

const input = invitationRegistrationSchema.parse({ email: ' CLIENT@EXAMPLE.TEST ', code: 'a'.repeat(64), password: 'test-password-2026' });
function fake(found: boolean, creationError: unknown = null, lookupError: unknown = null) {
  const builder = {
    select: vi.fn().mockReturnThis(), eq: vi.fn().mockReturnThis(),
    is: vi.fn().mockReturnThis(), gt: vi.fn().mockReturnThis(),
    maybeSingle: vi.fn().mockResolvedValue({ data: found ? { id: 'invitation-id' } : null, error: lookupError }),
  };
  const createUser = vi.fn().mockResolvedValue({ data: { user: creationError ? null : { id: 'new-user' } }, error: creationError });
  const db = { from: vi.fn().mockReturnValue(builder), auth: { admin: { createUser } } };
  return { db: db as unknown as SupabaseClient<Database>, builder, createUser };
}
describe('personal invitation account creation', () => {
  it('normalizes the invited email and rejects malformed codes', () => {
    expect(input.email).toBe('client@example.test');
    expect(invitationRegistrationSchema.safeParse({ ...input, code: 'shared-code' }).success).toBe(false);
    expect(invitationRegistrationSchema.safeParse({ ...input, password: '1234567' }).success).toBe(false);
  });
  it('requires a hash match, email match, unused, unrevoked and unexpired invitation', async () => {
    const { db, builder } = fake(true);
    await registerInvitedAccount(db, input);
    expect(builder.eq).toHaveBeenCalledWith('email', input.email);
    const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input.code));
    const expectedHash = Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, '0')).join('');
    expect(builder.eq).toHaveBeenCalledWith('code_hash', expectedHash);
    expect(builder.is).toHaveBeenCalledWith('claimed_at', null);
    expect(builder.is).toHaveBeenCalledWith('revoked_at', null);
    expect(builder.gt.mock.calls[0]?.[0]).toBe('expires_at');
    expect(Date.parse(String(builder.gt.mock.calls[0]?.[1]))).toBeGreaterThan(Date.now() - 1000);
  });
  it.each(['different email', 'expired', 'used', 'revoked'])('creates no account for a %s invitation rejected by the lookup', async () => {
    const { db, createUser } = fake(false);
    await expect(registerInvitedAccount(db, input)).rejects.toThrow('Davet geçersiz');
    expect(createUser).not.toHaveBeenCalled();
  });
  it('fails closed when invitation lookup fails', async () => {
    const { db, createUser } = fake(true, null, new Error('lookup failed'));
    await expect(registerInvitedAccount(db, input)).rejects.toThrow('Davet geçersiz');
    expect(createUser).not.toHaveBeenCalled();
  });
  it('creates an unconfirmed account without granting client or administrator access', async () => {
    const { db, createUser } = fake(true);
    expect(await registerInvitedAccount(db, input)).toEqual({ created: true });
    expect(createUser).toHaveBeenCalledWith({ email: input.email, password: input.password, email_confirm: false, user_metadata: { invitation_code: input.code } });
  });
  it('does not claim success if the atomic signup trigger rejects reuse', async () => {
    const { db } = fake(true, new Error('Valid personal invitation required'));
    await expect(registerInvitedAccount(db, input)).rejects.toThrow('Hesap oluşturulamadı');
  });
});