import { ASPECTS, type Chart, type PlanetKey } from "@/lib/astro";

export interface CrossAspect { a: PlanetKey; b: PlanetKey; aName: string; bName: string; type: (typeof ASPECTS)[number]; orb: number; weight: number }

// Harmony weights per aspect type: positive = supportive, negative = friction
const TYPE_SCORE: Record<string, number> = { Kavuşum: 1, Altmışlık: 0.8, Üçgen: 1, Kare: -0.7, Karşıt: -0.4 };
// Importance of planet pairs for relationships
const KEY_WEIGHT: Partial<Record<PlanetKey, number>> = { Sun: 3, Moon: 3, Venus: 3, Mars: 2.5, Mercury: 1.5, Jupiter: 1.2, Saturn: 1.5 };

export function crossAspects(A: Chart, B: Chart): CrossAspect[] {
  const out: CrossAspect[] = [];
  const pa = A.planets.filter((p) => p.key !== "Node");
  const pb = B.planets.filter((p) => p.key !== "Node");
  for (const x of pa) for (const y of pb) {
    const sep = Math.abs(((y.lon - x.lon + 540) % 360) - 180);
    for (const t of ASPECTS) {
      const orb = Math.abs(sep - t.angle);
      if (orb <= t.orb - 1) {
        const w = (KEY_WEIGHT[x.key] ?? 0.6) * (KEY_WEIGHT[y.key] ?? 0.6) * (1 - orb / t.orb);
        out.push({ a: x.key, b: y.key, aName: x.name, bName: y.name, type: t, orb, weight: w });
      }
    }
  }
  return out.sort((p, q) => q.weight - p.weight);
}

/** 0-100 compatibility score: 50 is neutral; supportive aspects raise, frictional lower. */
export function compatibilityScore(aspects: CrossAspect[]): number {
  let s = 0;
  for (const a of aspects) {
    let t = TYPE_SCORE[a.type.name] ?? 0;
    // Saturn conjunctions feel heavy rather than sweet
    if (a.type.name === "Kavuşum" && (a.a === "Saturn" || a.b === "Saturn")) t = -0.3;
    s += t * a.weight;
  }
  return Math.max(0, Math.min(100, Math.round(50 + s * 2)));
}

// Short, pair-specific readings; the chart calculation and ordering stay unchanged.
const PAIR_READINGS: Record<string, { easy: string; hard: string; together: string }> = {
  "Moon|Sun": {
    easy: "Birinizin kendini ifade edişi, diğerinin duygusal ihtiyaçlarıyla uyum sağlayabilir; birlikte rahat hissetmeyi destekleyen bir açı.",
    hard: "Birinizin doğal bulduğu bir davranış diğerini incitebilir; neye ihtiyaç duyduğunuzu açıkça konuşmak anlaşmayı kolaylaştırabilir.",
    together: "Birinizin tavrı diğerinin duygularına güçlü biçimde dokunabilir; yakınlık kadar farklı ihtiyaçları fark etmek de önem taşır.",
  },
  "Mars|Venus": {
    easy: "Sevgiyi gösterme biçiminizle aranızdaki çekim birbirini destekleyebilir; birlikte keyif almak daha kolay gelebilir.",
    hard: "Çekim güçlü olsa da yakınlaşma isteğiniz aynı ritimde olmayabilir; birbirinizin sınırlarına ve temposuna yer açmak önemli.",
    together: "Sevgi ve fiziksel çekim aynı anda öne çıkabilir; bu yoğunluk tek başına ilişkinin kalıcı olacağını söylemez.",
  },
  "Mercury|Saturn": {
    easy: "Biriniz düşüncelerini toparlarken diğeri destek olabilir; ciddi konuları sabırla konuşmayı destekleyen bir açı.",
    hard: "Birinizin öğüt vermek için söylediği söz diğerine eleştiri gibi gelebilir; önce dinlemek konuşmanın sertleşmesini önleyebilir.",
    together: "Konuşmalarınız kolayca ciddi bir tona bürünebilir; birbirinize yol gösterirken fazla düzeltici olmamaya dikkat edebilirsiniz.",
  },
  "Mercury|Mercury": {
    easy: "Düşüncelerinizi birbirinize anlatmak daha kolay gelebilir; sohbet etmek ve birlikte fikir üretmek ilişkinizi besleyebilir.",
    hard: "Aynı sözü farklı anlamanız mümkün; haklı çıkmaya çalışmak yerine ne demek istediğinizi sormak işe yarayabilir.",
    together: "Benzer konulara ilgi duyabilir, konuşurken hızla anlaşabilirsiniz; yine de aynı düşündüğünüzü varsaymamak iyi olur.",
  },
  "Moon|Venus": {
    easy: "Sevgi gösterme biçiminiz duygusal ihtiyaçlarınızla uyum sağlayabilir; küçük jestler yakınlığınızı besleyebilir.",
    hard: "Birinizin sevgi göstergesi diğerinin beklediği ilgi olmayabilir; sizi neyin iyi hissettirdiğini söylemek yardımcı olabilir.",
    together: "Şefkat ve sevilme ihtiyacı ilişkinizde belirginleşebilir; birbirinize gösterdiğiniz özen yakınlığı besleyebilir.",
  },
  "Moon|Saturn": {
    easy: "Zor zamanlarda birbirinize dayanabilmeyi destekleyen bir açı; güvenin zamanla ve tutarlı davranışlarla gelişmesi mümkün.",
    hard: "Biriniz duygusal yakınlık ararken diğeri mesafeli görünebilir; sorumluluk almak kadar sıcaklık göstermek de önemli.",
    together: "Duygusal bağınıza ciddiyet katabilir; birbirinize destek olurken duyguları bastırmamaya özen gösterebilirsiniz.",
  },
  "Moon|Moon": {
    easy: "Günlük alışkanlıklarınız ve yakınlık ihtiyacınız birbirine uyabilir; aynı ortamda rahat etmek daha kolay gelebilir.",
    hard: "Biriniz konuşmak isterken diğeri yalnız kalmaya ihtiyaç duyabilir; farklı rahatlama biçimlerine yer açmak yardımcı olabilir.",
    together: "Duygusal tepkileriniz birbirine benzeyebilir; birbirinizi anlamak kadar aynı anda hassaslaşmanız da mümkün.",
  },
  "Mercury|Moon": {
    easy: "Duyguları söze dökmek daha kolay gelebilir; birbirinizi dinlemek yanlış anlaşılmaları azaltabilir.",
    hard: "Biriniz çözüm ararken diğeri yalnızca anlaşılmak isteyebilir; konuşmadan önce bu farkı fark etmek yardımcı olabilir.",
    together: "Konuşmalarınız duygulara doğrudan dokunabilir; sözcükleri seçerken birbirinizin hassasiyetini gözetmek iyi gelebilir.",
  },
  "Saturn|Venus": {
    easy: "Sevginizi tutarlı davranışlarla göstermeyi destekleyen bir açı; bağınızın zamanla güçlenmesi mümkün.",
    hard: "Sevgi gösterirken çekingenlik ya da onaylanmama kaygısı yaşanabilir; beklentileri açıkça konuşmak yakınlığı koruyabilir.",
    together: "İlişkiye ciddiyet katabilir; bağlılık isteğinin baskıya dönüşmemesi için sevginizi de görünür kılmak önemli.",
  },
};

const THEMES: Record<PlanetKey, string> = {
  Sun: "kendinizi ifade etme biçiminiz", Moon: "duygusal ihtiyaçlarınız", Mercury: "konuşma ve düşünme biçiminiz",
  Venus: "sevgiyi gösterme biçiminiz", Mars: "istekleriniz ve harekete geçme biçiminiz", Jupiter: "birlikte büyüme isteğiniz",
  Saturn: "sorumluluk anlayışınız", Uranus: "özgürlük ihtiyacınız", Neptune: "hayalleriniz ve beklentileriniz",
  Pluto: "kontrolü paylaşma biçiminiz", Node: "hayatta yönelmek istediğiniz yol",
};

const PARTNER_THEMES: Record<PlanetKey, string> = {
  Sun: "kendini ifade etme biçimi", Moon: "duygusal ihtiyaçları", Mercury: "konuşma ve düşünme biçimi",
  Venus: "sevgiyi gösterme biçimi", Mars: "istekleri ve harekete geçme biçimi", Jupiter: "birlikte büyüme isteği",
  Saturn: "sorumluluk anlayışı", Uranus: "özgürlük ihtiyacı", Neptune: "hayalleri ve beklentileri",
  Pluto: "kontrolü paylaşma biçimi", Node: "hayatta yönelmek istediği yol",
};

export function crossText(a: CrossAspect): string {
  const pair = PAIR_READINGS[[a.a, a.b].sort().join("|")];
  const n = a.type.name;
  if (pair) return n === "Üçgen" || n === "Altmışlık" ? pair.easy : n === "Kare" || n === "Karşıt" ? pair.hard : pair.together;
  const subjects = a.a === a.b ? THEMES[a.a] : `${THEMES[a.a]} ile partnerinizin ${PARTNER_THEMES[a.b]}`;
  const opening = subjects.charAt(0).toLocaleUpperCase("tr-TR") + subjects.slice(1);
  if (n === "Üçgen") return `${opening} birbirini destekleyebilir; bu ortak zemine günlük hayatınızda yer açabilirsiniz.`;
  if (n === "Altmışlık") return `${opening} arasında ortak bir yol bulabilirsiniz; birbirinize yaklaşmanız bu imkânı güçlendirebilir.`;
  if (n === "Kare") return `${opening} zaman zaman çatışabilir; farklı beklentileri açıkça konuşmak gerilimi azaltabilir.`;
  if (n === "Karşıt") return `${opening} farklı yönlere çekebilir; bir tarafın ihtiyacını diğerine üstün tutmadan denge arayabilirsiniz.`;
  return `${opening} ilişkinizde belirginleşebilir; bu yoğunluğun size nasıl yansıdığını birlikte gözlemleyebilirsiniz.`;
}
