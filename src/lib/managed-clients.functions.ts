import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { invitationEmailSchema } from './private-client-rules';

export const getManagedClients = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { requireClubAccess } = await import('./club-access.server');
  await requireClubAccess(context.supabase, context.userId, 'admin');
  const { data, error } = await context.supabase.from('managed_clients').select('id,email,created_at').order('created_at', { ascending: false }).limit(100);
  if (error) throw new Error('Masa kayıtları yüklenemedi.');
  return data;
});

export const addManagedClient = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator(d => z.object({ email: invitationEmailSchema }).parse(d))
  .handler(async ({ data, context }) => {
    const { requireClubAccess } = await import('./club-access.server');
    await requireClubAccess(context.supabase, context.userId, 'admin');
    const member = await context.supabase.from('profiles').select('id').eq('email', data.email).maybeSingle();
    if (member.error) throw new Error('Danışan kontrol edilemedi.');
    if (member.data) {
      const { error } = await context.supabase.rpc('approve_vip', { _user_id: member.data.id, _plan: 'gift' });
      if (error) throw new Error('Kayıtlı hesap onaylanamadı; yönetici hesaplarına danışan erişimi verilemez.');
      return { kind: 'approved' as const };
    }
    const { error } = await context.supabase.from('managed_clients').insert({ email: data.email, created_by: context.userId });
    if (error && error.code !== '23505') throw new Error('Danışan kaydedilemedi.');
    return { kind: 'recorded' as const };
  });