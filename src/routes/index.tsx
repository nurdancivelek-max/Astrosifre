import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowDown, ArrowUpRight, Heart, Sun, Compass, DoorOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SkyToday } from "@/components/SkyToday";
import hero from "@/assets/astrosifre-light-hero.png.asset.json";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "AstroŞifre — Gökyüzü, sorularınız ve siz" },
      {
        name: "description",
        content:
          "Günün gökyüzü herkese açık. Onaylı AstroŞifre üyelerine özel günlük harita, sinastri ve danışma hattını keşfedin.",
      },
      { property: "og:title", content: "AstroŞifre — Gökyüzü, sorularınız ve siz" },
      {
        property: "og:description",
        content: "Günlük gökyüzü rehberi ve size özel AstroŞifre danışan portalı.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const DOORS = [
  { num: "01", title: "Danışan Kapısı", subtitle: "Size özel gökyüzü", icon: DoorOpen, text: "E-posta hesabınızla içeri girin. Kişisel doğum haritanız ve bugünün transitleri onaylı VIP alanında sizi bekliyor.", to: "/portal" as const, label: "Özel alanıma gir" },
  { num: "02", title: "Bizden Ne Olur?", subtitle: "İki harita · Sinastri", icon: Heart, text: "Kendi haritanız ve en fazla iki partner ile ilişkinizin sevgi, iletişim ve denge temalarını keşfedin.", to: "/portal/sinastri" as const, label: "Sinastri alanına gir" },
  { num: "03", title: "AstroŞifre Danışma Hattı", subtitle: "Yalnızca size özel", icon: Sun, text: "VIP alanında AstroŞifre Ekibi ile doğrudan, özel olarak yazışın. Kişisel sorularınız ortak bir alanda görünmez.", to: "/portal/mesajlar" as const, label: "Danışma hattını aç" },
];

function Index() {
  return (
    <div className="homepage-light bg-background text-foreground">
      <section className="home-opening relative isolate overflow-hidden border-b border-border">
        <img
          src={hero.url}
          alt="Fildişi zemin üzerinde altın zodyak çarkı"
          fetchPriority="high"
          className="home-opening-image absolute inset-0 -z-10 h-full w-full object-cover"
        />
        <div className="home-opening-veil absolute inset-0 -z-10" />
        <div className="mx-auto flex min-h-[480px] max-w-6xl items-center px-5 py-14 sm:px-8 lg:min-h-[560px] lg:py-20">
          <div className="max-w-lg">
            <p className="flex items-center gap-2 text-xs font-semibold uppercase text-muted-foreground">
              <Compass className="size-4 text-primary" aria-hidden="true" /> Gökyüzü, sorularınız ve
              siz
            </p>
            <h1 className="mt-5 font-display text-4xl font-semibold sm:text-5xl lg:text-6xl">
              Astro<span className="text-gold">Şifre</span>
            </h1>
            <p className="mt-5 text-xl leading-relaxed sm:text-2xl">
              Kendinize açılan
              <br />
              göksel bir pencere.
            </p>
            <p className="mt-4 max-w-sm text-sm leading-7 text-muted-foreground sm:text-base">
              Bazen bir soru, bazen bir ilişki, bazen de kendiniz. Gökyüzünün sembollerinde yeni bir
              bakış açısı bulun.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild size="lg" className="h-12 bg-gold text-primary-foreground">
                <a href="#uc-kapi">
                  Şifremi aç <ArrowDown aria-hidden="true" />
                </a>
              </Button>
              <Button asChild variant="outline" className="h-12 bg-background/80">
                <a href="#bugunun-gokyuzu">Bugünün gökyüzü</a>
              </Button>
            </div>
            <p className="mt-5 text-xs text-muted-foreground">
              Günün gökyüzü ücretsiz · Kişisel alan e-posta hesabı ve VIP onayıyla açılır
            </p>
          </div>
        </div>
      </section>

      <section id="uc-kapi" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-12 sm:px-8 lg:py-16">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase text-primary">Üç kapı</p>
            <h2 className="mt-2 font-display text-2xl font-semibold sm:text-3xl">
              Size özel alanın kapısını açın
            </h2>
          </div>
          <span className="text-sm text-muted-foreground">Keşif sizinle başlar.</span>
        </div>
        <div className="mt-7 grid gap-4 md:grid-cols-3">
          {DOORS.map(({ num, title, subtitle, icon: Icon, text, to, label }) => (
            <article
              key={num}
              className="flex min-w-0 flex-col rounded-lg border border-border bg-background px-6 py-7"
            >
              <div className="flex items-center justify-between">
                <Icon className="size-7 text-primary" strokeWidth={1.3} aria-hidden="true" />
                <span className="text-xs text-muted-foreground">{num}</span>
              </div>
              <h3 className="mt-5 font-display text-lg font-semibold">{title}</h3>
              <p className="mt-1 text-xs text-primary">{subtitle}</p>
              <p className="mb-5 mt-4 text-sm leading-6 text-muted-foreground">{text}</p>
              {to ? (
                <Button
                  asChild
                  variant="link"
                  className="mt-auto justify-between p-0 text-foreground"
                >
                  <Link to={to}>
                    {label}
                    <ArrowUpRight aria-hidden="true" />
                  </Link>
                </Button>
              ) : (
                <p className="mt-auto flex h-9 items-center text-sm text-muted-foreground">
                  {label}
                </p>
              )}
            </article>
          ))}
        </div>
      </section>

      <div id="bugunun-gokyuzu" className="scroll-mt-24 border-y border-border bg-background">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <SkyToday />
        </div>
      </div>
      <section className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <div className="mb-10 rounded-2xl border border-border bg-card p-6 sm:p-8"><h2 className="font-display text-2xl">AstroŞifre VIP Kulübü</h2><p className="mt-3 text-sm leading-7 text-muted-foreground">Şimdilik yalnızca ücretsiz ön kayıt alıyoruz. Ödeme alınmaz; ön kayıt VIP erişimi başlatmaz. Özel danışanlara AstroŞifre onayıyla 1 yıl hediye erişim verilebilir.</p><Button asChild className="mt-5"><Link to="/portal" hash="uyelik">VIP ön kayıt seçeneklerini gör</Link></Button></div>
        <div className="grid gap-7 sm:grid-cols-3">
          {[
            { title: "Sorunuzu getirin", text: "Merakınız, keşfinizin başlangıcı." },
            {
              title: "Haritanıza bakın",
              text: "Gökyüzünün sembollerine farklı bir açıdan yaklaşın.",
            },
            {
              title: "Kendi yolunuzu seçin",
              text: "Yorum bir pusuladır; karar her zaman sizindir.",
            },
          ].map((step, i) => (
            <div key={step.title} className="border-t border-border pt-5">
              <span className="text-xs text-primary">0{i + 1}</span>
              <h3 className="mt-2 font-display text-base font-semibold">{step.title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{step.text}</p>
            </div>
          ))}
        </div>
        <p className="mt-10 max-w-3xl text-xs leading-6 text-muted-foreground">
          AstroŞifre içerikleri eğlence ve kişisel farkındalık amaçlıdır; kesin gelecek bilgisi ya
          da profesyonel danışmanlık yerine geçmez.
        </p>
      </section>
    </div>
  );
}
