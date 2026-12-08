import { createFileRoute, Link } from "@tanstack/react-router";
import { SkyToday } from "@/components/SkyToday";

export const Route = createFileRoute("/gokyuzu")({
  head: () => ({ meta: [
    { title: "Günün Gökyüzü — AstroŞifre" },
    { name: "description", content: "Günün gezegen konumları, gökyüzü haritası ve açıların açıklamaları." },
    { property: "og:title", content: "Günün Gökyüzü — AstroŞifre" },
    { property: "og:description", content: "Bugünün haritasını ve açılarını tek tek inceleyin." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: SkyPage,
});
function SkyPage() {
  return <div className="mx-auto max-w-6xl px-5 py-6 sm:px-8">
    <Link to="/" className="inline-flex rounded-md border border-border px-4 py-2 text-sm text-primary">← Ana menüye dön</Link>
    <SkyToday />
  </div>;
}
