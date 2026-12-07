import type { SupabaseClient } from '@supabase/supabase-js';
import { z } from 'zod';
import { invitationEmailSchema } from './private-client-rules';

export const clubApplicationSchema = z.object({
  email: invitationEmailSchema,
  password: z.string().min(8, 'Şifreniz en az 8 karakter olmalıdır.').max(128),
});

// The signup trigger always creates a pending membership, never an entitlement.
export async function submitClubApplication(db: Pick<SupabaseClient, 'auth'>, input: unknown, emailRedirectTo: string) {
  const parsed = clubApplicationSchema.parse(input);
  const { error } = await db.auth.signUp({ ...parsed, options: { emailRedirectTo } });
  if (error) throw new Error('Başvuru alınamadı. Mevcut hesabınız varsa giriş yapın; yoksa biraz sonra tekrar deneyin.');
  return { email: parsed.email };
}