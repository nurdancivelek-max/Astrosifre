import type { SupabaseClient } from '@supabase/supabase-js';
import { z } from 'zod';
import { invitationEmailSchema } from './private-client-rules';

export const clubApplicationSchema = z.object({
  email: invitationEmailSchema,
  password: z.string().min(8, 'Şifreniz en az 8 karakter olmalı.').max(128),
});

// The signup trigger always creates a pending membership, never an entitlement.
export async function submitClubApplication(db: Pick<SupabaseClient, 'auth'>, input: unknown, emailRedirectTo: string) {
  const parsed = clubApplicationSchema.parse(input);
  const { data, error } = await db.auth.signUp({
    email: parsed.email,
    password: parsed.password,
    options: { emailRedirectTo },
  });
  if (error) throw new Error(error.code === 'user_already_exists' ? 'Bu e-posta zaten kayıtlı; Giriş yap seçeneğini kullanın.' : 'Kayıt tamamlanamadı. E-posta adresinizi ve şifrenizi kontrol edin.');
  if (!data.session) throw new Error('Bu adresle oturum açılamadı; mevcut hesabınız varsa giriş yapın veya şifrenizi yenileyin.');
  return { email: parsed.email };
}

export async function signInClub(db: Pick<SupabaseClient, 'auth'>, input: unknown) {
  const parsed = z.object({ email: invitationEmailSchema, password: z.string().min(1) }).parse(input);
  const { error } = await db.auth.signInWithPassword(parsed);
  if (error) throw new Error(error.code === 'email_not_confirmed' ? 'Eski kaydınızla giriş açılamadı; Şifremi unuttum seçeneğiyle hesabınızı kurtarın.' : 'E-posta veya şifre doğru değil.');
}
