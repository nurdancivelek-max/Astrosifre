import { createFileRoute, Link, Outlet, useRouter } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { endAccountSession } from "@/lib/auth-session";
import { toast } from "sonner";
import { Sun, Heart, MessageCircle, ShieldCheck, UserRound } from "lucide-react";
import { clubQuery, publicClubHead } from "@/lib/club-queries";
import { activeVip } from "@/lib/club-rules";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { ClubError, ClubMissing } from "@/components/club/ClubShared";

export const Route = createFileRoute("/portal")({
  head: () => publicClubHead("AstroŞifre Araçları", "Doğum haritası, günlük transitler, sinastri ve AstroŞifre Danışma Hattı."),
  errorComponent: ClubError,
  notFoundComponent: ClubMissing,
  component: PortalAccess,
});

const links = [
  { to: "/portal", name: "Günlük Harita", icon: Sun },
  { to: "/portal/sinastri", name: "Bizden Ne Olur?", icon: Heart },
  { to: "/portal/mesajlar", name: "Danışma Hattı", icon: MessageCircle },
  { to: "/portal/hesap", name: "Hesap ve veri talepleri", icon: UserRound },
] as const;

function PortalNavigation({ admin = false, messaging = false }: { admin?: boolean; messaging?: boolean }) {
  return <nav aria-label="AstroŞifre araçları" className="mb-8 flex flex-wrap gap-2">
    {links.filter(link => link.to !== "/portal/mesajlar" || messaging).map(({ to, name, icon: Icon }) => <Link key={to} to={to} activeOptions={{ exact: true }} className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2.5 text-sm" activeProps={{ className: "bg-primary text-primary-foreground border-primary" }}><Icon className="size-4" />{name}</Link>)}
    {admin && <Link to="/astrolog" className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2.5 text-sm"><ShieldCheck className="size-4" />AstroŞifre Masası</Link>}
  </nav>;
}

function PublicPortalLayout() {
  return <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-12">
    <header className="mb-7"><p className="text-xs uppercase tracking-widest text-primary">AstroŞifre</p><h1 className="mt-2 font-display text-3xl font-semibold">Gökyüzü araçları</h1><p className="mt-2 text-sm text-muted-foreground">Araçlar herkese açık; ziyaretçi hesaplamaları kaydedilmez.</p></header>
    <PortalNavigation />
    <Outlet />
  </div>;
}

function MemberPortalLayout() {
  const router = useRouter(), qc = useQueryClient();
  const { data } = useSuspenseQuery(clubQuery());
  const vip = activeVip(data.membership);
  return <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-12">
    <header className="mb-7 grid grid-cols-[minmax(0,1fr)_auto] gap-3"><div className="min-w-0"><p className="text-xs uppercase tracking-widest text-primary">AstroŞifre Kulübü</p><h1 className="mt-2 font-display text-2xl font-semibold sm:text-3xl">Hoş geldiniz{data.profile.display_name ? `, ${data.profile.display_name}` : ""}.</h1><p className="mt-2 text-sm text-muted-foreground">Kayıtlı bilgileriniz ve özel mesajlarınız yalnız size görünür.</p></div><span className="self-start rounded-full border border-primary/30 bg-primary/5 px-3 py-2 text-xs text-primary">{data.isAdmin ? "Yönetici" : vip ? "Onaylı danışan" : "Onay bekliyor"}</span></header>
    <div className="flex flex-wrap items-center gap-2"><div className="grow"><PortalNavigation admin={data.isAdmin} messaging={vip} /></div><Button variant="ghost" className="mb-8" onClick={() => endAccountSession(qc, () => supabase.auth.signOut(), () => router.navigate({ to: "/auth", replace: true })).catch(e => toast.error(e.message))}>Çıkış yap</Button></div>
    <Outlet />
  </div>;
}

function PortalAccess() {
  const { user, loading } = useAuth();
  if (loading) return <p className="mx-auto max-w-6xl px-4 py-12 text-sm text-muted-foreground">Sayfa açılıyor…</p>;
  return user ? <MemberPortalLayout /> : <PublicPortalLayout />;
}
