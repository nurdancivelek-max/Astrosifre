import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Davetli Giriş — AstroŞifre" },
      { name: "description", content: "AstroŞifre Danışan Alanı için giriş. Ön kayıt erişim başlatmaz; özel danışanlara onayla bir yıl hediye erişim verilebilir." },
      { property: "og:title", content: "Giriş — Astrosifre" },
      { property: "og:description", content: "Kişisel haritanız ve onaylı VIP üyeliğiniz." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [invitation, setInvitation] = useState("");
  const [noticeRead, setNoticeRead] = useState(false);
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    try {
    if (mode === "in") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) toast.error(error.code === "email_not_confirmed" ? "Önce e-postanızdaki onay bağlantısını açın." : "E-posta veya şifre hatalı"); else await navigate({ to: "/portal" });
    } else {
      const { error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin, data: { invitation_code: invitation.trim(), notice_read: noticeRead } } });
      if (error) toast.error("Kayıt tamamlanamadı. Davetin bu e-postaya ait, geçerli ve kullanılmamış olduğunu kontrol edin."); else toast.success("E-postanızı doğrulayın. Davetli ön kaydınız yönetici onayı bekleyecek; araç erişimi henüz başlamaz.");
    }
    } catch { toast.error("Bağlantı kurulamadı. Lütfen yeniden deneyin."); }
    finally { setBusy(false); }
  };

  const google = async () => {
    if (busy) return;
    setBusy(true);
    try {
    const r = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin });
    if (r.error) return toast.error("Google ile giriş başarısız");
    if (r.redirected) return;
    await navigate({ to: "/portal" });
    } catch { toast.error("Google ile giriş tamamlanamadı. Lütfen yeniden deneyin."); }
    finally { setBusy(false); }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="rounded-xl border border-border bg-card/80 p-8 shadow-glow">
        <h1 className="font-display text-2xl font-bold">{mode === "in" ? "Giriş yap" : "Hesap oluştur"}</h1>
        <p className="mt-1 text-sm text-muted-foreground">AstroŞifre Danışan Alanı için e-posta adresinize tanımlanan tek kullanımlık davet koduyla ücretsiz ön kayıt bırakabilirsiniz. Ön kayıt erişim başlatmaz; özel danışanlara AstroŞifre onayıyla 1 yıl hediye erişim verilebilir.</p>
        <p className="mt-4 text-xs leading-6 text-muted-foreground">Yasal bilgilendirmeler taslaktır; resmi kimlik, adres, saklama ve aktarım şartları henüz kesinleşmemiştir. Google ile giriş yalnızca mevcut hesaplar içindir; yeni davetli kayıt için aşağıdaki formu kullanın.</p>
        <Button variant="outline" disabled={busy} className="mt-6 h-10 w-full gap-2.5 border-[#747775] bg-white px-3 text-sm font-medium text-[#1F1F1F] hover:bg-[#F2F2F2]" onClick={google}><svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="size-[18px] shrink-0"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>Google ile devam et</Button>
        <div className="my-5 text-center text-xs text-muted-foreground">veya</div>
        <form onSubmit={submit} className="grid gap-4">
          <div className="grid gap-1.5"><Label htmlFor="em">E-posta</Label><Input id="em" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></div>
          <div className="grid gap-1.5"><Label htmlFor="pw">Şifre</Label><Input id="pw" type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} /></div>
          {mode === "up" && <><div className="grid gap-1.5"><Label htmlFor="invite-code">Kişisel davet kodu</Label><Input id="invite-code" required autoComplete="off" value={invitation} onChange={e => setInvitation(e.target.value)} /></div><label className="flex items-start gap-2 text-xs leading-6"><input type="checkbox" required checked={noticeRead} onChange={e => setNoticeRead(e.target.checked)} className="mt-1" /><span><a href="/kvkk" target="_blank" rel="noreferrer" className="underline">KVKK Aydınlatma Metni</a>, <a href="/gizlilik" target="_blank" rel="noreferrer" className="underline">Gizlilik Politikası</a> ve <a href="/kullanim-kosullari" target="_blank" rel="noreferrer" className="underline">Kullanım Koşulları</a> taslaklarını okudum. Bu beyan açık rıza değildir.</span></label></>}
          <Button type="submit" disabled={busy} className="bg-gold text-primary-foreground">{mode === "in" ? "Giriş yap" : "Kayıt ol"}</Button>
        </form>
        <button disabled={busy} className="mt-4 w-full text-center text-sm text-primary" onClick={() => setMode(mode === "in" ? "up" : "in")}>
          {mode === "in" ? "Davet kodunuz var mı? Ücretsiz ön kayıt" : "Zaten hesabınız var mı? Giriş yapın"}
        </button>
      </div>
    </div>
  );
}
