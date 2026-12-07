import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SkyToday } from "@/components/SkyToday";
import { SIGN_GLYPHS } from "@/lib/astro";
import hero from "@/assets/cosmos-hero.jpg.asset.json";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "AstroŞifre — Göksel şifrenizi keşfedin" },
      {
        name: "description",
        content:
          "Günün gökyüzü herkese açık. Kişisel haritanız, sinastri ve Danışma Hattı AstroŞifre Kulübü'nde.",
      },
      { property: "og:title", content: "AstroŞifre — Göksel şifrenizi keşfedin" },
      {
        property: "og:description",
        content: "Günün gökyüzü, kişisel haritanız ve AstroŞifre Kulübü.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const DOORS = [
  {
    num: "I",
    title: "AstroŞifre Kulübü",
    text: "Doğum haritanız ve bugünün gökyüzü, tek çemberde.",
    to: "/portal" as const,
    label: "Kulübe gir",
  },
  {
    num: "II",
    title: "Bizden Ne Olur?",
    text: "İki harita yan yana: sevgi, iletişim ve denge.",
    to: "/portal/sinastri" as const,
    label: "Sinastriye bak",
  },
  {
    num: "III",
    title: "Danışma Hattı",
    text: "AstroŞifre ile baş başa, size özel yazışma.",
    to: "/portal/mesajlar" as const,
    label: "Danışma Hattı'nı aç",
  },
];

function Index() {
  return (
    <div>
      <section className="relative isolate overflow-hidden">
        <img
          src={hero.url}
          alt=""
          width={1792}
          height={1008}
          fetchPriority="high"
          className="home-opening-image absolute inset-x-0 top-0 -z-10 h-[24rem] w-full object-cover sm:h-full"
        />
        <div className="home-opening-veil absolute inset-x-0 top-0 -z-10 h-[24rem] sm:h-full" />
        <div className="mx-auto flex max-w-6xl items-center px-6 pb-16 pt-[17rem] sm:min-h-[620px] sm:px-8 sm:py-24 lg:min-h-[720px]">
          <div className="max-w-xl">
            <p className="text-xs uppercase tracking-[0.35em] text-primary">AstroŞifre Kulübü</p>
            <h1 className="mt-6 pb-1 font-display text-[3.25rem] font-medium leading-[1.05] sm:text-7xl lg:text-8xl">
              Göksel <span className="text-gold">Şifrenizi</span>
              <br />
              Keşfedin
            </h1>
            <p className="mt-6 max-w-md text-lg leading-8 text-muted-foreground">
              Haritanız, ilişkiniz ve gökyüzü; size özel tek bir alanda.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Button asChild size="lg" className="h-13 bg-gold px-7 text-base text-primary-foreground">
                <a href="#uc-kapi">
                  Üç kapıyı gör <ArrowDown aria-hidden="true" />
                </a>
              </Button>
              <Button asChild size="lg" variant="outline" className="glass h-13 border-primary/50 px-7 text-base">
                <Link to="/auth">Giriş / Başvuru</Link>
              </Button>
            </div>
            <p className="mt-6 text-sm text-muted-foreground">Kulüp, AstroŞifre onayıyla üye alır.</p>
          </div>
        </div>
        <div className="hairline-gold" />
        <div
          aria-hidden="true"
          className="mx-auto flex max-w-6xl justify-between px-6 py-5 text-xl text-primary/60 sm:px-8 sm:text-2xl"
        >
          {SIGN_GLYPHS.map((glyph, i) => (
            <span key={i} className={i % 2 ? "hidden sm:inline" : ""}>
              {`${glyph}\uFE0E`}
            </span>
          ))}
        </div>
        <div className="hairline-gold" />
      </section>

      <section id="uc-kapi" className="mx-auto max-w-6xl scroll-mt-24 px-6 py-20 sm:px-8 sm:py-28">
        <p className="text-xs uppercase tracking-[0.35em] text-primary">Üç kapı</p>
        <h2 className="mt-4 max-w-xl font-display text-4xl font-medium leading-tight sm:text-5xl">
          Üç kapı, tek kulüp
        </h2>
        <div className="mt-14 grid gap-14 md:grid-cols-3 md:gap-10">
          {DOORS.map(({ num, title, text, to, label }) => (
            <article key={num} className="flex min-w-0 flex-col border-t border-primary/40 pt-7">
              <span className="font-display text-3xl text-gold">{num}</span>
              <h3 className="mt-5 font-display text-3xl font-medium">{title}</h3>
              <p className="mt-3 text-base leading-7 text-muted-foreground">{text}</p>
              <Link
                to={to}
                className="mt-7 inline-flex items-center gap-2 self-start py-2 text-base text-primary underline-offset-8 hover:underline"
              >
                {label}
                <ArrowUpRight aria-hidden="true" className="size-4" />
              </Link>
            </article>
          ))}
        </div>
      </section>

      <div className="hairline-gold" />
      <div id="bugunun-gokyuzu" className="mx-auto max-w-6xl scroll-mt-24 px-6 sm:px-8">
        <SkyToday />
      </div>
    </div>
  );
}
