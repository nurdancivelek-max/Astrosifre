// Composite haritasına önümüzdeki 12 ayın yavaş gezegen transitleri (gerçek efemeris, günlük tarama).
import { ASPECTS, PLANETS, computeChart, type PlanetKey } from "@/lib/astro";
import type { CompositePlanet } from "@/lib/composite";

export const TRANSITING: PlanetKey[] = ["Jupiter", "Saturn", "Uranus", "Neptune", "Pluto"];
export const TRANSIT_ORB = 1.5;
export const HORIZON_DAYS = 365;

export interface CompositeTransit {
  transit: PlanetKey;
  target: PlanetKey;
  aspect: (typeof ASPECTS)[number];
  start: Date;
  end: Date;
  exact: Date;
  minOrb: number;
  targetUncertain: boolean;
  text: string;
}

const TRANSIT_THEME: Partial<Record<PlanetKey, string>> = {
  Jupiter: "büyüme, fırsat ve iyimserlik",
  Saturn: "sorumluluk, sınav ve kalıcılık",
  Uranus: "beklenmedik değişim ve özgürleşme",
  Neptune: "hayaller, şefkat ama aynı zamanda belirsizlik",
  Pluto: "derin dönüşüm ve güç dengeleri",
};
const TARGET_THEME: Record<PlanetKey, string> = {
  Sun: "ilişkinin ortak kimliği ve amacı", Moon: "duygusal bağ ve birlikte yaşanan gündelik hayat",
  Mercury: "iletişim ve ortak planlar", Venus: "sevgi, keyif ve değerler", Mars: "ortak enerji, istek ve tartışmalar",
  Jupiter: "ortak inançlar ve gelecek vizyonu", Saturn: "bağlılık ve ilişkinin yapısı", Uranus: "ilişkideki özgürlük alanı",
  Neptune: "ortak idealler", Pluto: "ilişkideki yoğunluk ve kontrol meseleleri", Node: "ilişkinin yönü",
};
const ASPECT_TONE: Record<string, string> = {
  "Kavuşum": "doğrudan ve yoğun biçimde öne çıkarır",
  "Altmışlık": "küçük çabalarla değerlendirilebilecek fırsatlar olarak destekler",
  "Kare": "gerilim ve karar gerektiren anlarla sınar",
  "Üçgen": "akışkan ve kolaylaştırıcı biçimde destekler",
  "Karşıt": "dışarıdan gelen etkiler ve karşı karşıya gelmelerle dengelemeye zorlar",
};

export function transitText(t: PlanetKey, target: PlanetKey, aspectName: string) {
  return `${TRANSIT_THEME[t]} teması, ${TARGET_THEME[target]} alanını ${ASPECT_TONE[aspectName]}.`;
}

const sepOf = (a: number, b: number) => Math.abs(((b - a + 540) % 360) - 180);

export function calculateCompositeTransits(planets: CompositePlanet[], from: Date = new Date(), days = HORIZON_DAYS): CompositeTransit[] {
  const targets = planets.filter((p) => p.key !== "Node");
  const daily: Record<string, number>[] = [];
  for (let d = 0; d <= days; d++) {
    const date = new Date(from.getTime() + d * 86400000);
    const row: Record<string, number> = {};
    for (const p of computeChart(date, 0, 0).planets) if (TRANSITING.includes(p.key)) row[p.key] = p.lon;
    daily.push(row);
  }
  const out: CompositeTransit[] = [];
  for (const t of TRANSITING) for (const target of targets) for (const asp of ASPECTS) {
    let open: { s: number; best: number; bestOrb: number } | null = null;
    const close = (endIdx: number) => {
      if (!open) return;
      out.push({
        transit: t, target: target.key, aspect: asp,
        start: new Date(from.getTime() + open.s * 86400000),
        end: new Date(from.getTime() + endIdx * 86400000),
        exact: new Date(from.getTime() + open.best * 86400000),
        minOrb: open.bestOrb, targetUncertain: !target.isExact,
        text: transitText(t, target.key, asp.name),
      });
      open = null;
    };
    for (let d = 0; d <= days; d++) {
      const orb = Math.abs(sepOf(daily[d][t], target.lon) - asp.angle);
      if (orb <= TRANSIT_ORB) {
        if (!open) open = { s: d, best: d, bestOrb: orb };
        else if (orb < open.bestOrb) { open.best = d; open.bestOrb = orb; }
      } else close(d - 1);
    }
    close(days);
  }
  return out.sort((a, b) => a.start.getTime() - b.start.getTime());
}

export const planetName = (k: PlanetKey) => PLANETS.find((p) => p.key === k)!;
