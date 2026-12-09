import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { clubHead } from '@/lib/club-queries';

export const Route = createFileRoute('/reset-password')({
  head: () => clubHead('Şifre yenileme', 'Şifre yenileme bağlantınızla yeni şifrenizi belirleyin.'),
  component: ResetPassword,
});
function ResetPassword() {
  const [ready, setReady] = useState(false), [password, setPassword] = useState(''), [repeat, setRepeat] = useState(''), [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  useEffect(() => {
    const recovery = new URLSearchParams(window.location.hash.slice(1)).get('type') === 'recovery';
    const { data } = supabase.auth.onAuthStateChange(event => { if (event === 'PASSWORD_RECOVERY') setReady(true); });
    if (recovery) void supabase.auth.getSession().then(({ data }) => setReady(!!data.session));
    return () => data.subscription.unsubscribe();
  }, []);
  return <section className="mx-auto max-w-md px-5 py-16"><h1 className="font-display text-3xl">Şifre yenileme</h1>{ready ? <form className="mt-6 grid gap-4" onSubmit={async e => {
    e.preventDefault();
    if (password !== repeat) { toast.error('Şifreler aynı olmalı.'); return; }
    setBusy(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      toast.success('Şifreniz güncellendi.');
      await navigate({ to: '/portal', replace: true });
    } catch { toast.error('Şifreniz güncellenemedi; yeni bir yenileme bağlantısı isteyin.'); }
    finally { setBusy(false); }
  }}><Label htmlFor="new-password">Yeni şifre</Label><Input id="new-password" type="password" autoComplete="new-password" minLength={8} maxLength={128} required value={password} onChange={e => setPassword(e.target.value)} /><Label htmlFor="repeat-password">Yeni şifre tekrar</Label><Input id="repeat-password" type="password" autoComplete="new-password" minLength={8} maxLength={128} required value={repeat} onChange={e => setRepeat(e.target.value)} /><Button disabled={busy}>{busy ? 'Kaydediliyor…' : 'Şifremi kaydet'}</Button></form> : <p role="status" className="my-6 text-sm">E-postanızdaki geçerli şifre yenileme bağlantısını açın.</p>}<Button asChild variant="link" className="mt-5"><Link to="/auth">Girişe dön</Link></Button></section>;
}