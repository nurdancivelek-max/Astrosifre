import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';
import type { InvitationRegistration } from './private-client-rules';

const invalid = 'Davet geçersiz, süresi dolmuş, kullanılmış veya bu e-postaya ait değil.';

// The signup trigger repeats this check and consumes the code with a row lock.
export async function registerInvitedAccount(db: SupabaseClient<Database>, input: InvitationRegistration) {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input.code));
  const codeHash = Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, '0')).join('');
  const { data: invitation, error } = await db.from('client_invitations')
    .select('id').eq('email', input.email).eq('code_hash', codeHash)
    .is('claimed_at', null).is('revoked_at', null).gt('expires_at', new Date().toISOString()).maybeSingle();
  if (error || !invitation) throw new Error(invalid);
  const result = await db.auth.admin.createUser({
    email: input.email, password: input.password, email_confirm: false,
    user_metadata: { invitation_code: input.code },
  });
  if (result.error || !result.data.user) {
    throw new Error('Hesap oluşturulamadı. Mevcut hesabınız varsa giriş yapın; aksi halde AstroŞifre ile iletişime geçin.');
  }
  // No session, chart, membership grant, or private account data is returned.
  return { created: true as const };
}