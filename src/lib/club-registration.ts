import type { SupabaseClient } from '@supabase/supabase-js';
import { z } from 'zod';
import { invitationEmailSchema } from './private-client-rules';

export const clubApplicationSchema = z.object({
  email: invitationEmailSchema,
});

// The signup trigger always creates a pending membership, never an entitlement.
// Password infrastructure remains available to old accounts but is not requested here.
export async function submitClubApplication(db: Pick<SupabaseClient, 'auth'>, input: unknown, emailRedirectTo: string) {
  const parsed = clubApplicationSchema.parse(input);
  const { error } = await db.auth.signInWithOtp({
    email: parsed.email,
    options: { emailRedirectTo, shouldCreateUser: true },
  });
  if (error) throw new Error('Giriş bağlantısı gönderilemedi. E-posta adresinizi kontrol edip yeniden deneyin.');
  return { email: parsed.email };
}
