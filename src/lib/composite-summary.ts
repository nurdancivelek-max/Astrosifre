import type { CompositeAspect, CompositeChart } from './composite';
import { PLANETS, type PlanetKey } from './astro';

export const COMPOSITE_SIGNATURE = 'Yıldızınız hep parlasın,\nAstroŞifre';
const THEMES: Partial<Record<PlanetKey, string>> = {
  Sun: 'birlikte nasıl bir yol çizdiğiniz', Moon: 'duygusal güven', Mercury: 'birbirinizi anlama ve konuşma biçiminiz',
  Venus: 'sevgi gösterme ve yakınlık', Mars: 'istekler ve birlikte harekete geçme', Jupiter: 'birlikte büyüme',
  Saturn: 'sorumluluk ve sınırlar', Uranus: 'özgürlük ve değişim', Neptune: 'hayaller ve beklentiler', Pluto: 'güç ve dönüşüm',
};
const name = (key: PlanetKey) => PLANETS.find(p => p.key === key)?.name ?? key;

const usable = (a: CompositeAspect) => !a.isApproximate && !a.hasAmbiguousPlanet && Number.isFinite(a.orb) && THEMES[a.a] && THEMES[a.b];
/** Unambiguous calculated aspects, tightest first; the input order is left untouched. */
export function reliableAspects(chart: CompositeChart): CompositeAspect[] {
  return chart.aspects.filter(usable).sort((a, b) => a.orb - b.orb);
}
/** One plain sentence per aspect: the aspect stays named, the meaning is everyday language. */
export function describeAspect(a: CompositeAspect): string {
  const theme = `${THEMES[a.a]} ile ${THEMES[a.b]}`;
  const detail = `${name(a.a)}–${name(a.b)} ${a.type.name.toLocaleLowerCase('tr-TR')} açısı (${a.orb.toFixed(2)}° orb)`;
  const meaning = a.type.angle === 0 ? 'aynı yerde yoğunlaşan ihtiyaçları anlatır; yakınlaşırken birbirinize de alan bırakmak iyi gelebilir'
    : a.type.angle === 60 ? 'birlikte geliştirilebilecek bir bağı anlatır; küçük bir ortak adım bu potansiyeli besleyebilir'
    : a.type.angle === 120 ? 'birbirini destekleyen bir akışa işaret eder; bunu doğal kabul etmek yerine özenle beslemek iyi gelebilir'
    : a.type.angle === 90 ? 'birbirini zorlayabilen ihtiyaçlara işaret eder; haklı çıkmaya çalışmak yerine neye ihtiyaç duyduğunuzu söylemek yol açabilir'
    : 'iki ayrı ihtiyacı aynı masaya getirir; birinizin isteğini diğerininkinin önüne koymadan ortak bir yol aramak iyi gelebilir';
  return `${detail}, ${theme} arasında ${meaning}.`;
}

/** Read only calculated, unambiguous aspects; never infer fate, feelings or houses. */
export function summarizeComposite(chart: CompositeChart): string {
  const reliable = reliableAspects(chart).slice(0, 3);
  const lines = ['İki ayrı haritanın buluştuğu yerde, ilişkinize ait yeni bir gökyüzü belirir; kompozit harita bu ortak dünyayı anlamanın bir yoludur.'];
  for (const a of reliable) lines.push(describeAspect(a));
  if (!reliable.length) lines.push('Hesaplanan göstergeler, bu bilgilerle belirgin bir ilişki hikâyesi kurmaya yetmiyor; bu, aranızdaki bağın zayıf olduğu anlamına gelmez.');
  if (!chart.isExact) lines.push('Doğum saati eksik olduğu için yaklaşık açılar bu özete alınmadı; saat bilgisi tamamlandığında anlatım değişebilir.');
  if (chart.aspects.some(a => a.hasAmbiguousPlanet)) lines.push('Bazı orta noktaların birden fazla olası konumu var; o açılardan tek bir anlam çıkarmadım.');
  lines.push('Gökyüzü bir pusula sunar; bu bağın nasıl yaşanacağını ise birbirinize gösterdiğiniz özen ve seçimleriniz belirler.');
  return lines.join('\n\n');
}