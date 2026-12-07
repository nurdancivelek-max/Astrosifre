import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { useMutation } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { supabase } from '@/integrations/supabase/client';
import { registerWithPersonalInvitation } from '@/lib/private-client.functions';
import { invitationRegistrationSchema } from '@/lib/private-client-rules';
import { WHATSAPP_INVITE_REQUEST } from '@/lib/whatsapp-contact';

export const Route = createFileRoute('/auth')({
  head: () => ({ meta: [
    { title: 'Davetli Giriş — AstroŞifre Kulübü' },
    { name: 'description', content: 'Kulüp davetle üye alır. Kişisel davetinizle hesabınızı oluşturun veya mevcut hesabınıza giriş yapın.' },
    { property: 'og:title', content: 'Davetli Giriş — AstroŞifre Kulübü' },
    { property: 'og:description', content: 'Kulüp davetle üye alır.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary' },
    { name: 'robots', content: 'noindex, nofollow' },
  ] }), component: AuthPage,
});

function AuthPage() {
  const [email, setEmail] = useState(''), [password, setPassword] = useState('');
  const [code, setCode] = useState(''), [inviteMode, setInviteMode] = useState(false);
  const [busy, setBusy] = useState(false), [ready, setReady] = useState(false);
  const [confirmationEmail, setConfirmationEmail] = useState('');
  const [confirmationStatus, setConfirmationStatus] = useState('');
  const navigate = useNavigate();
  const register = useServerFn(registerWithPersonalInvitation);
  const registration = useMutation({ mutationFn: register });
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
        const parsed = invitationRegistrationSchema.safeParse({ email, password, code });
        if (!parsed.success) { toast.error(parsed.error.issues[0]?.message ?? 'Davet bilgilerinizi kontrol edin.'); return; }
        await registration.mutateAsync({ data: parsed.data });
        setConfirmationEmail(parsed.data.email);
        setPassword(''); setCode('');
        await sendConfirmation(parsed.data.email);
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
      <p className="mt-2 text-sm text-primary">Kulüp davetle üye alır.</p>
      <p className="mt-4 text-sm leading-6 text-muted-foreground">Herkese açık kayıt ve ön kayıt kapalıdır. Kişisel davet yalnızca belirlenen e-postaya aittir. E-posta doğrulaması ve AstroŞifre erişim onayı ayrı adımlardır.</p>
      <div className="mt-5 grid grid-cols-2 gap-2">
        <Button type="button" variant="outline" className={!inviteMode ? 'border-primary bg-advice text-foreground' : ''} aria-pressed={!inviteMode} disabled={!ready || busy}
          onClick={() => { setInviteMode(false); setPassword(''); setCode(''); setConfirmationEmail(''); }}>Giriş yap</Button>
        <Button type="button" variant="outline" className={inviteMode ? 'border-primary bg-advice text-foreground' : ''} aria-pressed={inviteMode} disabled={!ready || busy}
          onClick={() => { setInviteMode(true); setPassword(''); setConfirmationEmail(''); }}>Davet kodum var</Button>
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
        {inviteMode && <div className="grid gap-1.5"><Label htmlFor="invite-code">Kişisel davet kodu</Label><Input id="invite-code" required maxLength={64} autoComplete="off" value={code} onChange={e => setCode(e.target.value)} /><p className="text-xs leading-5 text-muted-foreground">14 gün geçerli, tek kullanımlık. Farklı e-postayla kullanılamaz.</p></div>}
        <div className="grid gap-1.5"><Label htmlFor="pw">{inviteMode ? 'Yeni şifre' : 'Şifre'}</Label><Input id="pw" type="password" autoComplete={inviteMode ? 'new-password' : 'current-password'} required minLength={inviteMode ? 8 : 6} maxLength={128} value={password} onChange={e => setPassword(e.target.value)} /></div>
        <Button type="submit" disabled={!ready || busy} className="bg-gold text-primary-foreground">{busy ? 'İşlem yapılıyor…' : inviteMode ? 'Davetimle hesabımı oluştur' : 'Hesabıma giriş yap'}</Button>
      </form>}
      <Button asChild variant="outline" className="mt-6 w-full"><a href={WHATSAPP_INVITE_REQUEST} target="_blank" rel="noopener noreferrer">WhatsApp’tan davet iste</a></Button>
      <p className="mt-2 text-xs leading-5 text-muted-foreground">WhatsApp’ta AstroŞifre ile görüşün. Başvuru otomatik hesap veya erişim oluşturmaz.</p>
      <Button asChild variant="outline" className="mt-4 w-full"><a href="mailto:astrosifre@gmail.com">Bana yazın</a></Button>
      <p className="mt-5 text-xs leading-6 text-muted-foreground">Yasal bilgilendirmeler taslaktır; resmi kimlik, adres, saklama ve aktarım şartları henüz kesinleşmemiştir.</p>
    </div>
  </div>;
}
