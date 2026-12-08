import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useMutation } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { supabase } from '@/integrations/supabase/client';
import { submitClubApplication } from '@/lib/club-registration';
import { useAuth } from '@/hooks/useAuth';

export const Route = createFileRoute('/auth')({
  head: () => ({ meta: [
    { title: 'Şifresiz Giriş — AstroŞifre Kulübü' },
    { name: 'description', content: 'E-posta adresinize gönderilen bağlantıyla şifre kullanmadan girin.' },
    { property: 'og:title', content: 'Şifresiz Giriş — AstroŞifre Kulübü' },
    { property: 'og:description', content: 'Kulüp, AstroŞifre onayıyla üye alır.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary' },
    { name: 'robots', content: 'noindex, nofollow' },
  ] }), component: AuthPage,
});

function AuthPage() {
  const [email, setEmail] = useState('');
  const [inviteMode, setInviteMode] = useState(false);
  const [busy, setBusy] = useState(false);
  const [sentTo, setSentTo] = useState('');
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const registration = useMutation({
    mutationFn: (address: string) => submitClubApplication(supabase, { email: address }, `${window.location.origin}/auth`),
  });

  useEffect(() => {
    if (!loading && user) void navigate({ to: '/portal', replace: true });
  }, [loading, user, navigate]);

  const sendLink = async (address: string) => {
    const result = await registration.mutateAsync(address);
    setSentTo(result.email);
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    try { await sendLink(email); }
    catch (error) { toast.error(error instanceof Error ? error.message : 'Bağlantı kurulamadı. Lütfen yeniden deneyin.'); }
    finally { setBusy(false); }
  };

  return <div className="mx-auto max-w-md px-5 py-16 sm:py-24">
    <div className="glass rounded-2xl border border-primary/30 p-7 shadow-glow sm:p-10">
      <h1 className="text-center font-display text-4xl font-medium">Astro<span className="text-gold">Şifre</span> Kulübü</h1>
      <p className="mt-3 text-center text-sm text-muted-foreground">Şifre gerekmez; giriş bağlantısı e-postanıza gelir.</p>
      <div className="mt-7 grid grid-cols-2 gap-2">
        <Button type="button" variant="outline" className={!inviteMode ? 'border-primary bg-advice text-foreground' : ''} aria-pressed={!inviteMode} disabled={loading || busy}
          onClick={() => { setInviteMode(false); setSentTo(''); }}>Giriş yap</Button>
        <Button type="button" variant="outline" className={inviteMode ? 'border-primary bg-advice text-foreground' : ''} aria-pressed={inviteMode} disabled={loading || busy}
          onClick={() => { setInviteMode(true); setSentTo(''); }}>Kulübe başvur</Button>
      </div>
      {sentTo ? <div className="mt-6 grid gap-4" role="status">
        <p className="break-all text-sm">Giriş bağlantısı gönderildi: {sentTo}</p>
        <p className="text-sm leading-6">E-postanızdaki bağlantıyı açın; yeni başvurular kayıtlı danışan alanı için ayrıca AstroŞifre onayı bekler.</p>
        <Button variant="outline" disabled={busy} onClick={async () => {
          setBusy(true);
          try { await sendLink(sentTo); toast.success('Bağlantı yeniden gönderildi.'); }
          catch (error) { toast.error(error instanceof Error ? error.message : 'Bağlantı gönderilemedi.'); }
          finally { setBusy(false); }
        }}>Bağlantıyı yeniden gönder</Button>
        <Button variant="ghost" onClick={() => setSentTo('')}>E-posta adresini değiştir</Button>
      </div> : <form onSubmit={submit} className="mt-6 grid gap-4">
        <div className="grid gap-1.5"><Label htmlFor="em">E-posta</Label><Input id="em" className="h-12" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} /></div>
        <Button type="submit" size="lg" disabled={loading || busy} className="h-12 bg-gold text-base text-primary-foreground">{busy ? 'Bağlantı gönderiliyor…' : inviteMode ? 'Başvuru bağlantımı gönder' : 'Giriş bağlantımı gönder'}</Button>
      </form>}
      <Button asChild variant="link" className="mt-4 w-full text-muted-foreground"><a href="mailto:astrosifre@gmail.com">Bana yazın</a></Button>
    </div>
  </div>;
}
