import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Clock3 } from "lucide-react";

// Keep this public information route independent of account and calculation flows;
// once the separate project is published, its route can become a redirect.
export const Route = createFileRoute("/rektifikasyon")({
  head: () => ({ meta: [
    { title: "Rektifikasyon — AstroŞifre" },
    { name: "description", content: "Doğum saati belirsizliğinde yaşam olayları ve mevcut bilgilerle olası saat aralıklarının uzman değerlendirmesi." },
    { property: "og:title", content: "Rektifikasyon — AstroŞifre" },
    { property: "og:description", content: "Rektifikasyonun ne olduğunu ve değerlendirme sürecinin dört adımını keşfedin; kesin saat garantisi verilmez." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: RectificationPage,
});

const STEPS = [
  { title: "Ön bilgi toplama", text: "Bilinen doğum tarihi, yeri ve saatine ilişkin kayıtlar veya hatırlanan bilgiler birlikte ele alınır." },
  { title: "Yaşam olaylarının kronolojisi", text: "Taşınma, eğitim, iş ve ilişkiler gibi önemli yaşam olayları tarih sırasına yerleştirilir." },
  { title: "Uzman değerlendirmesi", text: "Mevcut bilgiler ve olay tarihleri, olası doğum saati aralıklarını araştırmak için uzman tarafından karşılaştırılır." },
  { title: "Olası saat aralıkları ve gerekçeler", text: "Değerlendirmede öne çıkan zaman aralıkları, dayanakları ve belirsizlikleriyle birlikte açıklanır." },
] as const;

function RectificationPage() {
  return <div className="mx-auto max-w-3xl px-5 py-7 sm:px-8 sm:py-10">
    <Link to="/" className="inline-flex min-h-11 items-center gap-2 rounded-md text-sm text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
      <ArrowLeft aria-hidden="true" className="size-4" />
      Ana sayfaya dön
    </Link>
    <header className="mt-6">
      <div className="mb-4 flex items-center gap-2 text-primary">
        <Clock3 aria-hidden="true" className="size-5" />
        <span className="text-xs font-semibold tracking-widest">REKTİFİKASYON</span>
      </div>
      <h1 className="font-display text-4xl sm:text-5xl">Doğum saatinizin izini sürmek</h1>
      <p className="mt-4 text-sm leading-relaxed text-muted-foreground">Rektifikasyon, doğum saati bilinmediğinde veya kesin olmadığında mevcut bilgiler ve yaşam olayları üzerinden olası doğum saati aralıklarını araştıran bir astrolojik değerlendirmedir.</p>
    </header>
    <section aria-labelledby="rectification-process" className="mt-8">
      <h2 id="rectification-process" className="font-display text-2xl sm:text-3xl">Nasıl ilerler?</h2>
      <ol className="mt-4 divide-y divide-border border-y border-border">
        {STEPS.map((step, index) => <li key={step.title} className="grid grid-cols-[auto_minmax(0,1fr)] gap-4 py-5">
          <span aria-hidden="true" className="pt-1 text-sm font-semibold text-primary">0{index + 1}</span>
          <div className="min-w-0">
            <h3 className="text-base font-semibold">{step.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.text}</p>
          </div>
        </li>)}
      </ol>
    </section>
    <aside aria-label="Değerlendirmenin sınırları" className="glass mt-6 rounded-xl border border-border p-5">
      <p className="text-sm leading-relaxed">Rektifikasyon kesin saat garantisi vermez; değerlendirme olası zaman aralıkları ve dayanakları üzerinden yapılır.</p>
    </aside>
    <p className="mt-5 text-xs leading-relaxed text-muted-foreground">Bu sayfa şimdilik yalnızca bilgilendirme içindir; başvuru, veri toplama, ödeme veya otomatik hesaplama sunulmaz.</p>
  </div>;
}