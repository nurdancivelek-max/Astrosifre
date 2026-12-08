import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { BirthForm } from "@/components/BirthForm";
import { BiWheel } from "@/components/club/BiWheel";
import { PublicDailyChart } from "@/components/club/PublicDailyChart";
import { VipLock, ClubError, ClubMissing } from "@/components/club/ClubShared";
import { publicClubHead, clubQuery, dailyReportQuery } from "@/lib/club-queries";
import { readBirth, birthChart, activeVip } from "@/lib/club-rules";
import { saveClubProfile } from "@/lib/club.functions";
import { signOf, formatDeg } from "@/lib/astro";
import { useAuth } from "@/hooks/useAuth";

export const Route = createFileRoute("/portal/")({
  head: () => publicClubHead("Doğum Haritası ve Günlük Transitler", "Doğum haritanızın üzerinde bugünün gerçek gezegen konumlarını kayıt olmadan hesaplayın."),
  errorComponent: ClubError,
  notFoundComponent: ClubMissing,
  component: DailyAccess,
});

function DailyAccess() {
  const { user, loading } = useAuth();
  if (loading) return <p className="text-sm text-muted-foreground">Araç açılıyor…</p>;
  return user ? <DailyPage /> : <PublicDailyChart />;
}

function DailyPage() {
  const { data: result, refetch, isFetching } = useSuspenseQuery(dailyReportQuery());
  const { data } = useSuspenseQuery(clubQuery());
  const b = readBirth(data.profile.birth_data), vip = data.isAdmin || activeVip(data.membership), qc = useQueryClient(), save = useServerFn(saveClubProfile);
  const mutation = useMutation({ mutationFn: save, onSuccess: () => { qc.invalidateQueries({ queryKey: ["club"] }); qc.invalidateQueries({ queryKey: ["club-daily"] }); toast.success("Kişisel haritanız kaydedildi."); }, onError: e => toast.error(e.message) });
  const natal = useMemo(() => vip && b ? birthChart(b) : null, [b, vip]);
  if (!vip) return <div className="grid gap-6"><VipLock title={data.membership.status === "rejected" ? "Başvurunuz kabul edilmedi" : data.membership.status === "active" ? "Kayıtlı erişim süreniz sona erdi" : "Kayıtlı danışan alanınız onay bekliyor"} /><PublicDailyChart /></div>;
  return <div className="grid gap-8"><div className="flex justify-end"><Button variant="outline" disabled={isFetching} onClick={() => refetch()}>Bugünün haritasını yenile</Button></div>{!b ? <section className="rounded-2xl border border-border bg-card/60 p-6 sm:p-8"><h2 className="font-display text-xl">Kişisel haritanızı kaydedin</h2><p className="mb-6 mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">Haritanız bir kez kaydedilir; değişiklik için Danışma Hattı’na yazın.</p><fieldset disabled={mutation.isPending}><BirthForm askName timeOptional onSubmit={d => mutation.mutate({ data: d })} submitLabel={mutation.isPending ? "Kaydediliyor…" : "Kendi haritamı kaydet"} /></fieldset></section> : <><section className="rounded-2xl border border-border bg-background p-6"><p className="text-xs uppercase tracking-widest text-primary">Kozmik kimliğiniz</p><h2 className="mt-2 font-display text-xl">{b.name || "Kişisel doğum haritanız"}</h2><p className="mt-2 text-sm text-muted-foreground">{b.date} · {b.time || "Saat bilinmiyor"} · {b.place.name}</p><div className="mt-5 grid gap-3 sm:grid-cols-3">{natal?.planets.filter(p => ["Sun", "Moon"].includes(p.key)).map(p => <div key={p.key} className="rounded-xl bg-card p-4"><p className="text-sm text-muted-foreground">{p.glyph} {p.name}</p><p className="mt-1 font-display text-lg">{signOf(p.lon).name}</p>{!b.time && p.key === "Moon" && <p className="mt-1 text-xs text-muted-foreground">12:00 referansı; burç değişebilir.</p>}</div>)}<div className="rounded-xl bg-card p-4"><p className="text-sm text-muted-foreground">Yükselen</p><p className="mt-1 font-display text-lg">{b.time && natal ? signOf(natal.angles.asc).name : "Saat bilgisi gerekli"}</p></div></div></section>
  {result ? <section className="grid gap-6 lg:grid-cols-[1.05fr_1fr]"><div className="rounded-2xl border border-border bg-background p-4"><BiWheel natal={result.natal} transit={result.today} unknown={!b.time} /><div className="flex justify-center gap-5 text-xs"><span>İç halka: doğum</span><span className="text-primary">Dış halka: bugün</span></div><p className="mt-3 text-center text-xs text-muted-foreground">Gökyüzü anı: {result.today.date.toLocaleString("tr-TR", { timeZone: b.place.timezone })} · {b.place.timezone}</p>{!b.time && <p className="mt-3 text-xs text-muted-foreground">Doğum saati olmadan evler ve yükselen gösterilmez; Ay konumu yaklaşıktır.</p>}</div><div><p className="text-xs uppercase tracking-widest text-primary">Bugünün kişisel gökyüzü</p><h2 className="mt-2 font-display text-2xl">Günün öne çıkan temaları</h2><p className="mt-2 text-sm text-muted-foreground">Doğum gezegenlerinize 2° orb içinde bulunan açılar.</p><div className="mt-5 grid gap-4">{result.transits.slice(0, 5).map((t, i) => <article key={i} className="rounded-xl border border-border bg-advice p-5 text-advice-foreground"><h3 className="font-semibold">{t.transit.name} {t.aspect.glyph} {t.target.name}</h3><p className="mt-2 text-sm leading-6">{t.text}</p><p className="mt-2 text-xs">{t.aspect.name} · Orb {t.orb.toFixed(2)}° · Doğum {formatDeg(t.target.lon)}</p></article>)}{!result.transits.length && <p className="rounded-xl bg-advice p-5 text-sm">Şu an 2° içinde belirgin bir açı yok.</p>}</div></div></section> : null}</>}
  <section id="uyelik" className="scroll-mt-28"><h2 className="font-display text-2xl">AstroŞifre Kulübü</h2><p className="mt-3 text-sm text-muted-foreground">Kayıtlı danışan alanınız AstroŞifre onayıyla açılır.</p>{data.membership.ends_at && <p className="mt-3 text-sm text-primary">Erişiminiz {new Date(data.membership.ends_at).toLocaleDateString("tr-TR")} tarihine kadar aktif.</p>}</section></div>;
}
