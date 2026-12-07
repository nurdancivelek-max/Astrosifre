import { computeChart, signOf } from "@/lib/astro";
import { localToUtc, type Place } from "@/lib/geo";

export interface MiniInput { date: string; time?: string; place: Place }

/** Pure local calculation. Never persists inputs or sends analysis requests. */
export function miniAnalysis({ date, time, place }: MiniInput) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || (time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(time))) throw new Error("Doğum tarihi ve saatini kontrol edin.");
  const calendarDate = new Date(`${date}T12:00:00Z`);
  if (!Number.isFinite(calendarDate.getTime()) || calendarDate.toISOString().slice(0, 10) !== date || date < "1900-01-01" || date > "2100-12-31") throw new Error("Doğum tarihini kontrol edin.");
  const utc = localToUtc(date, time || "12:00", place.timezone);
  if (!Number.isFinite(utc.getTime())) throw new Error("Doğum tarihini kontrol edin.");
  const chart = computeChart(utc, place.latitude, place.longitude);
  const sign = (key: "Sun" | "Moon", c = chart) => signOf(c.planets.find(p => p.key === key)!.lon).name;
  const sun = sign("Sun"), moon = sign("Moon");
  let sunOptions = [sun], moonOptions = [moon];
  if (!time) {
    const start = localToUtc(date, "00:00", place.timezone);
    const nextDay = new Date(`${date}T12:00:00Z`);
    nextDay.setUTCDate(nextDay.getUTCDate() + 1);
    const end = new Date(localToUtc(nextDay.toISOString().slice(0, 10), "00:00", place.timezone).getTime() - 1);
    const first = computeChart(start, place.latitude, place.longitude);
    const last = computeChart(end, place.latitude, place.longitude);
    sunOptions = [...new Set([sign("Sun", first), sign("Sun", last)])];
    moonOptions = [...new Set([sign("Moon", first), sign("Moon", last)])];
  }
  const ascendant = time ? signOf(chart.angles.asc).name : null;
  const sentences = [
    sunOptions.length > 1 ? `Güneş bu gün ${sunOptions.join(" ve ")} burçları arasında geçiş yapıyor; kesin burç için doğum saatiniz gerekir.` : `Güneşiniz ${sun}; bu sembol kendinizi ifade etme biçiminize bakmak için bir başlangıçtır.`,
    moonOptions.length > 1 ? `Ay bu gün ${moonOptions.join(" ve ")} burçları arasında geçiş yapıyor; kesin Ay burcunuz için doğum saatiniz gerekir.` : `Ayınız ${moonOptions[0]}; duygusal ihtiyaçlarınızı bu sembol üzerinden düşünmek size farklı bir bakış sunabilir.`,
    ascendant ? `Yükseleniniz ${ascendant}; ilk izlenimlerinize dair bu sembolik yorumu bir pusula olarak okuyun, karar her zaman sizindir.` : "Doğum saati olmadan ilk izlenimlere ilişkin harita göstergesi hesaplanmaz; bu kısa yorum kesin bir kişilik veya gelecek hükmü değildir.",
  ];
  return { sunOptions, moonOptions, ascendant, sentences };
}