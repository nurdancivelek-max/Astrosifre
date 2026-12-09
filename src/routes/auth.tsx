import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useMutation } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { supabase } from '@/integrations/supabase/client';
import { signInClub, submitClubApplication } from '@/lib/club-registration';
import { useAuth } from '@/hooks/useAuth';

export const Route = createFileRoute('/auth')({
  head: () => ({ meta: [
    { title: 'Giriş ve Kayıt — AstroŞifre Kulübü' },
    { name: 'description', content: 'E-posta ve şifrenizle giriş yapın veya kaydolun.' },
    { property: 'og:title', content: 'Giriş ve Kayıt — AstroŞifre Kulübü' },
    { property: 'og:description', content: 'Kulüp, AstroŞifre onayıyla üye alır.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary' },
    { name: 'robots', content: 'noindex, nofollow' },
  ] }), component: AuthPage,
});

function AuthPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [inviteMode, setInviteMode] = useState(false);
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const registration = useMutation({
    mutationFn: async () => {
      if (inviteMode) await submitClubApplication(supabase, { email, password }, `${window.location.origin}/auth`);
      else await signInClub(supabase, { email, password });
    },
  });

  useEffect(() => {
    if (!loading && user) void navigate({ to: '/portal', replace: true });
  }, [loading, user, navigate]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    try { await registration.mutateAsync(); }
    catch (error) { toast.error(error instanceof Error ? error.message : 'Giriş tamamlanamadı.'); }
    finally { setBusy(false); }
  };

  return <div className="mx-auto max-w-md px-5 py-16 sm:py-24">
    <div className="glass rounded-2xl border border-primary/30 p-7 shadow-glow sm:p-10">
      <h1 className="text-center font-display text-4xl font-medium">Astro<span className="text-gold">Şifre</span> Kulübü</h1>
      <p className="mt-3 text-center text-sm text-muted-foreground">E-posta ve şifrenizle giriş yapın veya kaydolun.</p>
      <div className="mt-7 grid grid-cols-2 gap-2">
        <Button type="button" variant="outline" className={!inviteMode ? 'border-primary bg-advice text-foreground' : ''} aria-pressed={!inviteMode} disabled={loading || busy}
          onClick={() => { setInviteMode(false); }}>Giriş yap</Button>
        <Button type="button" variant="outline" className={inviteMode ? 'border-primary bg-advice text-foreground' : ''} aria-pressed={inviteMode} disabled={loading || busy}
          onClick={() => { setInviteMode(true); }}>Kayıt ol</Button>
      </div>
      <form onSubmit={submit} className="mt-6 grid gap-4">
        <div className="grid gap-1.5"><Label htmlFor="em">E-posta</Label><Input id="em" className="h-12" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} /></div>
        <div className="grid gap-1.5"><Label htmlFor="pw">Şifre</Label><Input id="pw" className="h-12" type="password" autoComplete={inviteMode ? 'new-password' : 'current-password'} minLength={inviteMode ? 8 : 1} maxLength={128} required value={password} onChange={e => setPassword(e.target.value)} /></div>
        {inviteMode && <p className="text-sm text-muted-foreground">Kayıtlı haritanız ve özel mesajlarınız için AstroŞifre onayı gerekir.</p>}
        <Button type="submit" size="lg" disabled={loading || busy} className="h-12 bg-gold text-base text-primary-foreground">{busy ? 'İşlem sürüyor…' : inviteMode ? 'Kaydol' : 'Giriş yap'}</Button>
      </form>
      {!inviteMode && <Button variant="ghost" className="mt-3 w-full" disabled={loading || busy} onClick={async () => {
        if (!email.trim()) { toast.error('Önce e-posta adresinizi yazın.'); return; }
        setBusy(true);
        try {
          const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), { redirectTo: `${window.location.origin}/reset-password` });
          if (error) throw error;
          toast.success('Bu adres kayıtlıysa şifre yenileme e-postası gönderildi.');
        } catch { toast.error('Şifre yenileme e-postası gönderilemedi.'); }
        finally { setBusy(false); }
      }}>Şifremi unuttum</Button>}
      <Button asChild variant="link" className="mt-4 w-full text-muted-foreground"><a href="mailto:astrosifre@gmail.com">Bana yazın</a></Button>
    </div>
  </div>;
}
