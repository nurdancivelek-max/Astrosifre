import type { Aspect, PlanetKey } from "./astro";

export const PLANET_THEME: Record<PlanetKey, string> = {
  Sun: "kimlik ve irade",
  Moon: "duygular ve ihtiyaçlar",
  Mercury: "iletişim ve düşünce",
  Venus: "ilişkiler ve keyif",
  Mars: "enerji ve cesaret",
  Jupiter: "büyüme ve şans",
  Saturn: "sorumluluk ve sınırlar",
  Uranus: "değişim ve sürprizler",
  Neptune: "sezgi ve hayaller",
  Pluto: "dönüşüm ve güç",
  Node: "kader yönü",
};

export const ASPECT_TONE: Record<string, { kind: "uyumlu" | "zorlayıcı" | "nötr"; verb: string }> = {
  Kavuşum: { kind: "nötr", verb: "birleşerek yoğunlaştırıyor" },
  Altmışlık: { kind: "uyumlu", verb: "fırsat kapısı açıyor" },
  Kare: { kind: "zorlayıcı", verb: "gerilim yaratıp harekete zorluyor" },
  Üçgen: { kind: "uyumlu", verb: "akıcı biçimde destekliyor" },
  Karşıt: { kind: "zorlayıcı", verb: "denge kurmayı gerektiriyor" },
};

const DAILY_FOCUS: Record<PlanetKey, string> = {
  Sun: "Kendinizi ifade etmek", Moon: "Duygularınızı anlamak", Mercury: "Konuşmak ve düşüncelerinizi paylaşmak",
  Venus: "Yakınlık kurmak ve keyif aldığınız şeylere zaman ayırmak", Mars: "Harekete geçmek",
  Jupiter: "Yeni imkânları değerlendirmek", Saturn: "Sorumlulukları düzenlemek", Uranus: "Alışılmışın dışına çıkmak",
  Neptune: "Hayallerinizi anlamak", Pluto: "Değiştirmek istediğiniz şeylerle yüzleşmek", Node: "Yolunuzu gözden geçirmek",
};

export function aspectSentence(a: Aspect) {
  const p = FAST.indexOf(a.a) <= FAST.indexOf(a.b) ? a.a : a.b;
  const focus = DAILY_FOCUS[p];
  const when = a.applying ? "açı tam hâline yaklaşıyor" : "açı tam hâlinden uzaklaşıyor";
  const ending = a.type.name === "Üçgen" ? "daha kolay gelebilir"
    : a.type.name === "Altmışlık" ? "için küçük fırsatlar doğabilir"
    : a.type.name === "Kare" ? "biraz sabır ve çaba isteyebilir"
    : a.type.name === "Karşıt" ? "için farklı beklentiler arasında denge kurmanız gerekebilir"
    : "bugün daha çok dikkatinizi çekebilir";
  return `${focus} ${ending}; ${when}.`;
}

export function aspectStrength(orb: number) {
  if (orb <= 1) return "Tam";
  if (orb <= 3) return "Güçlü";
  return "Geniş";
}

const ADVICE_EASY: Record<PlanetKey, string> = {
  Sun: "Aklınızdaki bir fikri paylaşmak için küçük bir adım atabilirsiniz",
  Moon: "Size iyi gelen insanlara ve alışkanlıklara zaman ayırabilirsiniz",
  Mercury: "Bekleyen bir konuşmayı sakin bir dille başlatabilirsiniz",
  Venus: "Sevginizi küçük bir jestle göstermek iyi gelebilir",
  Mars: "Enerjinizi uzun süredir ertelediğiniz bir işe verebilirsiniz",
  Jupiter: "Yeni bir seçeneğe şans verirken beklentilerinizi gerçekçi tutabilirsiniz",
  Saturn: "Yapılacakları sıraya koymak yükünüzü hafifletebilir",
  Uranus: "Günlük düzeninizde küçük bir yenilik deneyebilirsiniz",
  Neptune: "Müzik, resim ya da sessiz bir mola size iyi gelebilir",
  Pluto: "Sizi yoran bir alışkanlığa daha yakından bakabilirsiniz",
  Node: "Sizin için önemli olan bir hedefe küçük bir adımla yaklaşabilirsiniz",
};
const ADVICE_HARD: Record<PlanetKey, string> = {
  Sun: "Kendinizi anlatırken karşı tarafa da söz hakkı bırakmak yardımcı olabilir",
  Moon: "Yoğun bir duygu geldiğinde yanıt vermeden önce biraz durabilirsiniz",
  Mercury: "Bir sözü yanlış anlamış olabileceğinizi düşünerek ne kastedildiğini sorabilirsiniz",
  Venus: "Beklediğiniz ilgiyi karşı tarafın tahmin etmesini beklemek yerine söyleyebilirsiniz",
  Mars: "Acele etmek yerine enerjinizi tek bir işe yönlendirmek iyi gelebilir",
  Jupiter: "Üstlenmeden önce bir sözün ya da planın gerçekten yapılabilir olup olmadığına bakabilirsiniz",
  Saturn: "Her şeyi bir günde bitirmeye çalışmak yerine önceliklerinizi seçebilirsiniz",
  Uranus: "Plan değişirse hemen karar vermek yerine seçeneklerinize yeniden bakabilirsiniz",
  Neptune: "Belirsiz bir konuda varsayım yapmak yerine ayrıntıları netleştirebilirsiniz",
  Pluto: "Her şeyi kontrol etmeye çalışmadan kendi sınırlarınızı ifade edebilirsiniz",
  Node: "Alıştığınız yolun hâlâ size uygun olup olmadığını düşünebilirsiniz",
};

const FAST: PlanetKey[] = ["Moon", "Mercury", "Venus", "Sun", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune", "Pluto", "Node"];

/** Günün enerjisi tavsiyesi — daha hızlı (kişisel) gezegene göre. */
export function aspectAdvice(a: Aspect) {
  const kind = ASPECT_TONE[a.type.name].kind;
  const p = FAST.indexOf(a.a) <= FAST.indexOf(a.b) ? a.a : a.b;
  if (kind === "zorlayıcı") return ADVICE_HARD[p] + ".";
  return ADVICE_EASY[p] + ".";
}

/** Açının etkisinin kaç gün daha süreceği (orb dışına çıkana kadar). speeds: derece/gün */
export function aspectRemainingDays(a: Aspect, speedA: number, speedB: number) {
  const rel = Math.max(Math.abs(speedA - speedB), 0.005);
  const left = a.applying ? a.orb + a.type.orb : a.type.orb - a.orb;
  return Math.max(left, 0) / rel;
}

export function formatDuration(days: number, from: Date, timeZone: string) {
  const end = new Date(from.getTime() + days * 86400000);
  const label = days < 1 ? `yaklaşık ${Math.max(1, Math.round(days * 24))} saat` : days < 60 ? `yaklaşık ${Math.round(days)} gün` : `yaklaşık ${Math.round(days / 30)} ay`;
  const date = new Intl.DateTimeFormat("tr-TR", { timeZone, day: "numeric", month: "long", ...(days > 300 ? { year: "numeric" } : {}) }).format(end);
  return `${label} daha etkili · bitiş: ${date}`;
}
