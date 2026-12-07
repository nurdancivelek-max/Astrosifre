import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useMutation } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { supabase } from '@/integrations/supabase/client';
import { submitClubApplication } from '@/lib/club-registration';

export const Route = createFileRoute('/auth')({
  head: () => ({ meta: [
    { title: 'Giriş ve Başvuru — AstroŞifre Kulübü' },
    { name: 'description', content: 'E-posta ve şifrenizle başvurun. Özel alanınız yalnızca AstroŞifre onayıyla açılır.' },
    { property: 'og:title', content: 'Giriş ve Başvuru — AstroŞifre Kulübü' },
    { property: 'og:description', content: 'Kulüp, AstroŞifre onayıyla üye alır.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary' },
    { name: 'robots', content: 'noindex, nofollow' },
  ] }), component: AuthPage,
});

function AuthPage() {
  const [email, setEmail] = useState(''), [password, setPassword] = useState('');
  const [inviteMode, setInviteMode] = useState(false);
  const [busy, setBusy] = useState(false), [ready, setReady] = useState(false);
  const [confirmationEmail, setConfirmationEmail] = useState('');
  const [confirmationStatus, setConfirmationStatus] = useState('');
  const navigate = useNavigate();
  const registration = useMutation({ mutationFn: (input: { email: string; password: string }) => submitClubApplication(supabase, input, `${window.location.origin}/auth`) });
  useEffect(() => { setReady(true); }, []);

  const sendConfirmation = async (address: string) => {
    const { error } = await supabase.auth.resend({ type: 'signup', email: address,
      options: { emailRedirectTo: `${window.location.origin}/auth` } });
    setConfirmationStatus(error
      ? 'Hesabınız oluşturuldu ancak onay e-postası gönderilemedi. Biraz sonra yeniden deneyin veya AstroŞifre’ye yazın.'
      : 'Onay bağlantısı e-posta adresinize gönderildi. Gelen kutunuzu ve spam klasörünüzü kontrol edin.');
  };
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    try {
      if (inviteMode) {
        const result = await registration.mutateAsync({ email, password });
        setConfirmationEmail(result.email);
        setPassword('');
        setConfirmationStatus('Başvurunuz alındı. E-postanıza gönderilen doğrulama bağlantısını açın. Özel alanınız AstroŞifre onayından sonra açılır.');
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) {
          if (error.code === 'email_not_confirmed') {
            setConfirmationEmail(email.trim());
            setConfirmationStatus('Önce e-postanızdaki onay bağlantısını açın. Gerekirse bağlantıyı yeniden isteyin.');
          } else toast.error('E-posta veya şifre hatalı');
        } else await navigate({ to: '/portal' });
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Bağlantı kurulamadı. Lütfen yeniden deneyin.');
    } finally { setBusy(false); }
  };

  return <div className="mx-auto max-w-md px-4 py-16">
    <div className="rounded-xl border border-border bg-card/80 p-6 shadow-glow sm:p-8">
      <h1 className="font-display text-2xl font-bold">AstroŞifre Kulübü</h1>
      <p className="mt-2 text-sm text-primary">Kulüp, AstroŞifre onayıyla üye alır.</p>
      <p className="mt-4 text-sm leading-6 text-muted-foreground">E-posta ve şifrenizle başvurun. E-postanızı doğrulayın; AstroŞifre onayından sonra haritanız ve Danışma Hattı açılır. Ödeme alınmaz.</p>
      <div className="mt-5 grid grid-cols-2 gap-2">
        <Button type="button" variant="outline" className={!inviteMode ? 'border-primary bg-advice text-foreground' : ''} aria-pressed={!inviteMode} disabled={!ready || busy}
          onClick={() => { setInviteMode(false); setPassword(''); setConfirmationEmail(''); }}>Giriş yap</Button>
        <Button type="button" variant="outline" className={inviteMode ? 'border-primary bg-advice text-foreground' : ''} aria-pressed={inviteMode} disabled={!ready || busy}
          onClick={() => { setInviteMode(true); setPassword(''); setConfirmationEmail(''); }}>Kulübe başvur</Button>
      </div>
      {confirmationEmail ? <div className="mt-6 grid gap-4" role="status">
        <p className="break-all text-sm">E-posta doğrulaması: {confirmationEmail}</p>
        <p className="text-sm leading-6">{confirmationStatus || 'E-posta onayınız bekleniyor.'}</p>
        <p className="text-xs leading-6 text-muted-foreground">E-postanızı doğruladıktan sonra giriş yapabilirsiniz. Harita ve mesaj alanlarını AstroŞifre ayrıca onaylar.</p>
        <Button variant="outline" disabled={busy} onClick={async () => {
          setBusy(true);
          try { await sendConfirmation(confirmationEmail); }
          catch { setConfirmationStatus('Onay e-postası gönderilemedi. Biraz sonra yeniden deneyin.'); }
          finally { setBusy(false); }
        }}>Onay e-postasını yeniden gönder</Button>
        <Button onClick={() => { setInviteMode(false); setConfirmationEmail(''); }}>Giriş ekranına dön</Button>
      </div> : <form onSubmit={submit} className="mt-6 grid gap-4">
        <div className="grid gap-1.5"><Label htmlFor="em">E-posta</Label><Input id="em" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} /></div>
        <div className="grid gap-1.5"><Label htmlFor="pw">{inviteMode ? 'Yeni şifre' : 'Şifre'}</Label><Input id="pw" type="password" autoComplete={inviteMode ? 'new-password' : 'current-password'} required minLength={inviteMode ? 8 : 6} maxLength={128} value={password} onChange={e => setPassword(e.target.value)} /></div>
        <Button type="submit" disabled={!ready || busy} className="bg-gold text-primary-foreground">{busy ? 'İşlem yapılıyor…' : inviteMode ? 'Başvurumu gönder' : 'Hesabıma giriş yap'}</Button>
      </form>}
      <Button asChild variant="outline" className="mt-4 w-full"><a href="mailto:astrosifre@gmail.com">Bana yazın</a></Button>
      <p className="mt-5 text-xs leading-6 text-muted-foreground">Yasal bilgilendirmeler taslaktır; resmi kimlik, adres, saklama ve aktarım şartları henüz kesinleşmemiştir.</p>
    </div>
  </div>;
}
