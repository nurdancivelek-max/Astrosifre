import { createFileRoute, Link } from "@tanstack/react-router";
import { SkyToday } from "@/components/SkyToday";
import temple from "@/assets/baroque-temple.jpg.asset.json";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Astroşifre — Gökyüzünün sakladığı sırlar" },
      { name: "description", content: "Horary, Composite ilişki haritası ve doğum saati bulucu: yıldızların kadim dilini kayıt olmadan keşfedin." },
      { property: "og:title", content: "Astroşifre — Yıldızların kadim dili" },
      { property: "og:description", content: "Üç kapı: Horary, Composite ve Doğum Saati Bulucu." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Divider() {
  return (
    <div className="mx-auto my-5 flex max-w-xs items-center gap-3 text-gold-bright" aria-hidden="true">
      <span className="h-px flex-1 bg-gold-bright/50" />
      <span className="text-lg">☾</span>
      <span className="h-px flex-1 bg-gold-bright/50" />
    </div>
  );
}

function SectionTitle({ children }: { children: string }) {
  return (
    <div className="flex items-center justify-center gap-4">
      <span className="h-px w-12 bg-gold-bright/50 sm:w-24" aria-hidden="true" />
      <h2 className="font-baroque text-2xl font-semibold tracking-[0.12em] text-liquid-gold sm:text-3xl">{children}</h2>
      <span className="h-px w-12 bg-gold-bright/50 sm:w-24" aria-hidden="true" />
    </div>
  );
}

const DOORS = [
  { num: "I", title: "Horary", icon: "⌛", text: "Aklınızdaki tek soru, sorulduğu anın haritasıyla ele alınır.", quote: "“Arayacak mı?” sorusunun gökyüzündeki izi.", to: "/horary" as const },
  { num: "II", title: "Composite", icon: "⚭", text: "İki haritadan doğan üçüncü harita. Sen ve ben değil, “biz” neye benziyoruz?", quote: "İlişkinin görünmeyen dinamiği.", to: "/bizden-ne-olur" as const },
  { num: "III", title: "Doğum Saati Bulucu", icon: "☼", text: "Kayıp an gün yüzüne çıkıyor. Ezan vakti, gökyüzü ve yaşamınızın dönüm noktalarıyla doğum saatinizi arayın.", quote: "Çok yakında açılıyor.", to: null },
];

const STEPS = [
  { icon: "✦", title: "Sorunuzu getirin", text: "Net bir soru, net bir kapı açar." },
  { icon: "☉", title: "Haritanız çizilsin", text: "Doğum bilgileriniz ya da sorunuzun anı, haritanın temeli olur." },
  { icon: "☾", title: "Adımınızı seçin", text: "Yorum bir pusuladır; yürüyen sizsiniz." },
];

function DoorBody({ d }: { d: (typeof DOORS)[number] }) {
  return (
    <>
      <div className="text-4xl text-gold-bright">{d.icon}</div>
      <div className="mt-3 font-baroque text-lg text-gold-bright">{d.num}</div>
      <h3 className="font-baroque text-xl font-semibold uppercase tracking-[0.08em] text-liquid-gold">{d.title}</h3>
      <p className="mt-3 text-sm leading-relaxed text-night-foreground/85">{d.text}</p>
      <p className="mt-3 font-serif-italic text-base italic text-gold-bright/90">{d.quote}</p>
    </>
  );
}

function Index() {
  const doorClass = "relative flex flex-col items-center rounded-t-[999px] border-2 border-gold-bright/60 bg-night/70 px-6 pb-8 pt-14 text-center shadow-gold-halo backdrop-blur-sm transition";
  return (
    <div>
      <div className="bg-night text-night-foreground">
        {/* Açılış */}
        <section className="relative isolate overflow-hidden">
          <img src={temple.url} alt="" fetchPriority="high" className="absolute inset-0 -z-10 h-full w-full object-cover object-top" />
          <div className="absolute inset-0 -z-10 bg-linear-to-b from-night/30 via-night/40 to-night" />
          <div className="mx-auto flex min-h-[88vh] max-w-3xl flex-col items-center justify-center px-5 pb-16 pt-40 text-center sm:pt-56">
            <h1 className="font-baroque text-5xl font-semibold tracking-[0.06em] text-liquid-gold drop-shadow-lg sm:text-7xl">ASTROŞİFRE</h1>
            <Divider />
            <p className="font-serif-italic text-2xl italic text-gold-bright sm:text-3xl">Gökyüzünün sakladığı sırlar, yıldızların kadim dili.</p>
            <p className="mt-5 max-w-lg text-sm leading-relaxed text-night-foreground/90 sm:text-base">
              Belirsiz bir ilişkinin ortasındaysanız, haritanız size yalnızca ne olduğunu değil, hangi adımı atabileceğinizi de düşündürsün.
            </p>
            <a href="#uc-kapi" className="mt-8 inline-flex rounded-md border-2 border-gold-bright bg-night/80 px-10 py-3 font-baroque text-lg tracking-[0.15em] text-gold-bright shadow-gold-halo transition hover:bg-gold-bright hover:text-night">
              ŞİFREMİ AÇ
            </a>
          </div>
        </section>

        {/* Üç Kapı */}
        <section id="uc-kapi" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-14">
          <SectionTitle>ÜÇ KAPI</SectionTitle>
          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {DOORS.map((d) =>
              d.to ? (
                <Link key={d.num} to={d.to} className={`${doorClass} hover:-translate-y-1 hover:border-gold-bright`}>
                  <DoorBody d={d} />
                </Link>
              ) : (
                <div key={d.num} className={`${doorClass} opacity-90`}>
                  <span className="absolute top-5 rounded-full border border-gold-bright/60 px-3 py-0.5 text-[10px] uppercase tracking-[0.2em] text-gold-bright">Yakında</span>
                  <DoorBody d={d} />
                </div>
              ),
            )}
          </div>
        </section>

        {/* Yol Haritanız */}
        <section className="mx-auto max-w-5xl px-5 py-14">
          <SectionTitle>YOL HARİTANIZ</SectionTitle>
          <div className="mt-10 grid gap-10 sm:grid-cols-3">
            {STEPS.map((s) => (
              <div key={s.title} className="text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-gold-bright/70 text-2xl text-gold-bright shadow-gold-halo">{s.icon}</div>
                <h3 className="mt-4 font-baroque text-lg font-semibold text-gold-bright">{s.title}</h3>
                <p className="mt-2 text-sm text-night-foreground/80">{s.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Kapılar yeniden açılıyor */}
        <section className="px-5 pb-16">
          <div className="mx-auto max-w-4xl rounded-full border-2 border-gold-bright/70 px-6 py-8 text-center shadow-gold-halo">
            <p className="font-baroque text-2xl font-semibold tracking-[0.08em] text-liquid-gold sm:text-4xl">KAPILAR YENİDEN AÇILIYOR</p>
            <p className="mt-2 font-serif-italic text-lg italic text-gold-bright">Astroşifre geri dönüyor. Yıldızlar yerini aldı.</p>
          </div>
          <p className="mx-auto mt-10 max-w-2xl text-center text-xs text-night-foreground/60">
            Astroşifre içerikleri eğlence ve kişisel farkındalık amaçlıdır; kesin gelecek bilgisi ya da profesyonel danışmanlık yerine geçmez.
          </p>
        </section>
      </div>

      <div className="mx-auto max-w-6xl px-4">
        <SkyToday />
      </div>
    </div>
  );
}
