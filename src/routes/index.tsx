import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { SkyToday } from "@/components/SkyToday";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "AstroŞifre — Gökyüzü ve kişisel haritalar" },
    { name: "description", content: "Günün kısa gökyüzü özeti, danışan haritaları ve özel AstroŞifre Masası." },
    { property: "og:title", content: "AstroŞifre — Gökyüzü ve kişisel haritalar" },
    { property: "og:description", content: "Gökyüzünü inceleyin; kişisel araçlarınızı kendi alanınızda açın." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: Index,
});

const CLIENT_TOOLS = [
  { to: "/portal", title: "Doğum Haritam & Günlük Transitler", text: "Doğum haritanız ve bugünün gezegenleri." },
  { to: "/portal/sinastri", title: "Bizden Ne Olur?", text: "İki haritanın sinastri açıları ve ilişki özeti." },
  { to: "/portal/mesajlar", title: "Danışma Hattı", text: "AstroŞifre ile size özel yazışma." },
] as const;
const DESK_TOOLS = [
  { to: "/astrolog/kompozit", title: "Kompozit & Transitler", text: "İlişki haritası ve seçtiğiniz dönemin transitleri." },
  { to: "/astrolog/horary", title: "Soru Astrolojisi", text: "Soru anının haritası ve yorumu." },
  { to: "/astrolog/pdf", title: "Rapor Hazırlama", text: "Kendi metniniz ve hesaplanan raporlar." },
] as const;

function Index() {
  return <div className="mx-auto max-w-5xl px-5 py-7 sm:px-8 sm:py-10">
    <SkyToday compact />
    <div className="mt-8 border-t border-border pt-7">
      <h1 className="font-display text-3xl sm:text-4xl">AstroŞifre</h1>
      <p className="mt-2 text-sm text-muted-foreground">İncelemek istediğiniz alanı seçin.</p>
    </div>
    <div className="mt-6 grid gap-8 md:grid-cols-2 md:gap-12">
      <section aria-labelledby="client-tools">
        <div className="flex items-center justify-between gap-3 border-b border-border pb-4">
          <h2 id="client-tools" className="font-display text-2xl">Danışan Alanı</h2>
          <Link to="/auth" className="rounded-md border border-border px-3 py-2 text-sm text-primary">Danışan girişi</Link>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">Hesaplama araçları herkese açık; kayıtlı bilgiler ve mesajlar hesap sahibine özeldir.</p>
        <div className="mt-3">
          {CLIENT_TOOLS.map(tool => <Link key={tool.to} to={tool.to} className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-border py-5 transition-colors hover:bg-card/50 focus-visible:outline-2 focus-visible:outline-ring">
            <div><h3 className="text-base font-semibold group-hover:text-primary">{tool.title}</h3><p className="mt-1 text-sm text-muted-foreground">{tool.text}</p></div><ArrowUpRight aria-hidden="true" className="size-4 text-primary" />
          </Link>)}
        </div>
      </section>
      <section aria-labelledby="desk-tools">
        <div className="flex items-center justify-between gap-3 border-b border-border pb-4">
          <h2 id="desk-tools" className="font-display text-2xl">AstroŞifre Masası</h2>
          <Link to="/astrolog" className="rounded-md border border-border px-3 py-2 text-sm text-primary">Masayı aç</Link>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">Bu araçlar yalnızca AstroŞifre yönetimine açıktır.</p>
        <div className="mt-3">
          {DESK_TOOLS.map(tool => <Link key={tool.to} to={tool.to} className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-border py-5 transition-colors hover:bg-card/50 focus-visible:outline-2 focus-visible:outline-ring">
            <div><h3 className="text-base font-semibold group-hover:text-primary">{tool.title}</h3><p className="mt-1 text-sm text-muted-foreground">{tool.text}</p></div><ArrowUpRight aria-hidden="true" className="size-4 text-primary" />
          </Link>)}
        </div>
      </section>
    </div>
  </div>;
}
