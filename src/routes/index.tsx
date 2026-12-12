import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, Clock3 } from "lucide-react";
import { SkyToday } from "@/components/SkyToday";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "AstroŞifre — Gökyüzü ve kişisel haritalar" },
    { name: "description", content: "Günün kısa gökyüzü özeti, doğum haritası ve sinastri araçları." },
    { property: "og:title", content: "AstroŞifre — Gökyüzü ve kişisel haritalar" },
    { property: "og:description", content: "Gökyüzünü inceleyin; kişisel araçlarınızı kendi alanınızda açın." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: Index,
});

const CLIENT_TOOLS = [
  { to: "/portal", title: "Benim Haritam", text: "Doğum haritanız ve bugünün gezegenleri." },
  { to: "/portal/sinastri", title: "Bizden Ne Olur?", text: "İki haritanın sinastri açıları ve ilişki özeti." },
] as const;

function Index() {
  return <div className="mx-auto max-w-5xl px-5 py-7 sm:px-8 sm:py-10">
    <SkyToday compact />
    <div className="mt-8 border-t border-border pt-7">
      <h1 className="font-display text-3xl sm:text-4xl">AstroŞifre</h1>
      <p className="mt-2 text-sm text-muted-foreground">İncelemek istediğiniz alanı seçin.</p>
    </div>
    <div className="mt-6">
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
    </div>
    <section aria-labelledby="rectification-title" className="glass mt-8 rounded-2xl border border-border p-5 sm:p-7">
      <div className="mb-4 flex items-center gap-2 text-primary">
        <Clock3 aria-hidden="true" className="size-5 shrink-0" />
        <span className="text-xs font-semibold tracking-widest">REKTİFİKASYON</span>
      </div>
      <h2 id="rectification-title" className="font-display text-3xl sm:text-4xl">Doğum Saatinizi Bilmiyor musunuz?</h2>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">Doğum saatiniz kesin değil mi? Yaşamınızdaki önemli tarihleri ve mevcut bilgileri değerlendirerek olası doğum saati aralıklarını uzman incelemesiyle araştırıyoruz.</p>
      <p className="mt-3 max-w-2xl text-xs leading-relaxed text-muted-foreground">Rektifikasyon kesin saat garantisi vermez; değerlendirme olası zaman aralıkları ve dayanakları üzerinden yapılır.</p>
      <a href="https://rektifikasyon.lovable.app/rektifikasyon" target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-glow focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
        <span>Rektifikasyon hizmetini keşfet</span>
        <ArrowUpRight aria-hidden="true" className="size-4 shrink-0" />
      </a>
    </section>
  </div>;
}
