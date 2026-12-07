import { PLANETS, TRAD_RULER, findAspects, moonVoidOfCourse, signOf, type Chart, type PlanetKey } from "./astro";

export { QUESTION_TYPES } from "./horary-options";

const name = (k: PlanetKey) => PLANETS.find((p) => p.key === k)!.name;

export interface HoraryResult {
  querent: PlanetKey; quesited: PlanetKey; quesitedHouse: number;
  verdict: "olumlu" | "olumsuz" | "belirsiz"; reasons: string[]; cautions: string[];
  /** Same findings in everyday Turkish for the client report; the aspect names stay. */
  plainReasons: string[]; plainCautions: string[];
}

export function judgeHorary(chart: Chart, house: number): HoraryResult {
  const reasons: string[] = [], cautions: string[] = [], plainReasons: string[] = [], plainCautions: string[] = [];
  const low = (v: string) => v.toLocaleLowerCase("tr-TR");
  const ascSign = signOf(chart.angles.asc);
  const querent = TRAD_RULER[ascSign.index];
  const quesited = TRAD_RULER[signOf(chart.cusps[house - 1]).index];

  if (ascSign.degree < 3) cautions.push("Yükselen çok erken derecede: soru için henüz erken olabilir.");
  if (ascSign.degree < 3) plainCautions.push("Soru için biraz erken olabilir; durum henüz şekilleniyor.");
  if (ascSign.degree > 27) cautions.push("Yükselen çok geç derecede: mesele zaten büyük ölçüde belirlenmiş olabilir.");
  if (ascSign.degree > 27) plainCautions.push("Konu büyük ölçüde şekillenmiş görünüyor; sonucu değiştirecek alan dar olabilir.");
  const saturn = chart.planets.find((p) => p.key === "Saturn")!;
  if (saturn.house === 7) cautions.push("Satürn 7. evde: yorumcunun yargısı zorlanabilir (klasik uyarı).");
  if (saturn.house === 7) plainCautions.push("Bu haritayı okumak her zamankinden zor; yanıtı temkinle değerlendirmek iyi olur.");
  const voc = moonVoidOfCourse(chart.date);
  if (voc.voc) cautions.push(`Ay boşta (void of course): burcunu değiştirmeden önce hiçbir açı yapmıyor — klasik yorumda "hiçbir şey olmaz".`);
  else if (voc.nextAspect) reasons.push(`Ay'ın burcunu terk etmeden önceki ilk açısı: ${voc.nextAspect}.`);
  if (voc.voc) plainCautions.push("Ay, bulunduğu burçtan çıkana kadar başka bir gezegenle buluşmuyor; bu, konunun bir süre yerinde sayabileceğini düşündürür.");
  else if (voc.nextAspect) plainReasons.push(`Ay sırada ${voc.nextAspect} açısını yapacak; bu, yakın zamanda gündeme gelecek gelişmeyi anlatır.`);

  let score = 0;
  if (querent === quesited) {
    reasons.push(`Soran ve sorulan aynı gezegen (${name(querent)}) tarafından yönetiliyor — güçlü bir bağ.`);
    plainReasons.push(`Sizi ve sorduğunuz konuyu aynı gezegen (${name(querent)}) temsil ediyor; konuyla aranızda güçlü bir bağ var.`);
    score += 1;
  } else {
    const asp = findAspects(chart.planets, [querent, quesited])[0];
    if (asp && asp.applying) {
      const good = asp.type.angle === 60 || asp.type.angle === 120 || asp.type.angle === 0;
      reasons.push(`${name(asp.a)} ile ${name(asp.b)} arasında uygulayan ${asp.type.name} (${asp.orb.toFixed(1)}°): ${good ? "mesele kolaylıkla gerçekleşmeye yöneliyor" : "gerçekleşebilir ama zorluk ve çaba ile"}.`);
      plainReasons.push(`${name(asp.a)} ile ${name(asp.b)} birbirine yaklaşıyor ve aralarında ${low(asp.type.name)} açısı kuruluyor: ${good ? "konu kolaylıkla gerçekleşmeye yöneliyor" : "gerçekleşebilir, ama emek ve sabır isteyerek"}.`);
      score += good ? 2 : asp.type.angle === 90 ? 0.5 : -0.5;
    } else if (asp) {
      reasons.push(`${name(asp.a)} ile ${name(asp.b)} arasındaki ${asp.type.name} ayrılıyor: fırsat geçmiş olabilir.`);
      plainReasons.push(`${name(asp.a)} ile ${name(asp.b)} arasındaki ${low(asp.type.name)} açısı çözülüyor: bu konudaki fırsat geride kalmış olabilir.`);
      score -= 1;
    } else {
      reasons.push(`${name(querent)} (siz) ile ${name(quesited)} (sorulan) arasında açı yok.`);
      plainReasons.push(`Sizi temsil eden ${name(querent)} ile konuyu temsil eden ${name(quesited)} arasında şu an bir açı yok; ikisini buluşturan bir bağ görünmüyor.`);
      score -= 0.5;
    }
  }
  const moonAsp = findAspects(chart.planets, ["Moon", quesited]).find((a) => a.applying);
  if (moonAsp && quesited !== "Moon") {
    reasons.push(`Ay, sorulanın yöneticisine uygulayan ${moonAsp.type.name} yapıyor — olayları taşıyabilir.`);
    plainReasons.push(`Ay, konuyu temsil eden ${name(quesited)} ile ${low(moonAsp.type.name)} açısına ilerliyor; olayları harekete geçirebilir.`);
    score += moonAsp.type.angle === 90 || moonAsp.type.angle === 180 ? 0.25 : 1;
  }
  const qr = chart.planets.find((p) => p.key === querent)!;
  const qd = chart.planets.find((p) => p.key === quesited)!;
  if (qr.retro) cautions.push(`${name(querent)} retro: soran fikir değiştirebilir.`);
  if (qr.retro) plainCautions.push(`${name(querent)} geri hareketinde: bu konudaki fikriniz değişebilir.`);
  if (qd.retro) cautions.push(`${name(quesited)} retro: sorulan konu geri dönüş veya gecikme gösterebilir.`);
  if (qd.retro) plainCautions.push(`${name(quesited)} geri hareketinde: konu gecikebilir ya da eski bir mesele geri dönebilir.`);
  if (voc.voc) score -= 1.5;

  const verdict = score >= 1.5 ? "olumlu" : score <= -0.5 ? "olumsuz" : "belirsiz";
  return { querent, quesited, quesitedHouse: house, verdict, reasons, cautions, plainReasons, plainCautions };
}
