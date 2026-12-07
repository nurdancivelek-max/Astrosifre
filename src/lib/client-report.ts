// Client-facing report text: aspects stay named, calculation jargon stays on the desk screen.
import { PLANETS, type PlanetKey } from './astro';
import type { CompositeChart } from './composite';
import type { CompositeTransit } from './composite-transits';
import { COMPOSITE_SIGNATURE, describeAspect, reliableAspects, summarizeComposite } from './composite-summary';
import type { HoraryResult } from './horary';
import type { PdfReport } from './report-pdf';

const name = (key: PlanetKey) => PLANETS.find(p => p.key === key)?.name ?? key;
const day = (d: Date) => d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const SIGNATURE = { title: 'AstroŞifre’den', text: COMPOSITE_SIGNATURE };

export function compositeClientReport(chart: CompositeChart, nameA: string, nameB: string, transits: CompositeTransit[] | null, from: string, to: string): PdfReport {
  const sections = [{ title: 'İlişkinizin gökyüzünden bir özet', text: summarizeComposite(chart) }];
  const others = reliableAspects(chart).slice(3);
  if (others.length) sections.push({ title: 'Aranızdaki diğer açılar', text: others.map(describeAspect).join('\n\n') });
  if (transits) {
    const items = transits.map(t => [
      `Gökyüzündeki ${name(t.transit)} ile ilişkinizin ${name(t.target)} noktası: ${t.aspect.name}`,
      `${day(t.start)} – ${day(t.end)}${t.startsBeforeRange ? ' · daha önce başlamıştı' : ''}${t.endsAfterRange ? ' · sonrasında da sürüyor' : ''}`,
      t.text[0]?.toLocaleUpperCase('tr-TR') + t.text.slice(1),
      ...(t.targetUncertain ? ['Doğum saati kesin olmadığı için bu tarihler kayabilir.'] : []),
    ].join('\n'));
    sections.push({
      title: `Önünüzdeki dönem · ${day(new Date(`${from}T12:00:00Z`))} – ${day(new Date(`${to}T12:00:00Z`))}`,
      text: items.length
        ? `${items.join('\n\n')}\n\nTarihler yaklaşık dönemleri gösterir; belirli bir olayın günü değildir.`
        : 'Bu dönemde ilişkinizin haritasına dokunan belirgin bir gökyüzü hareketi görünmüyor; bu, bir şey yaşanmayacağı anlamına gelmez.',
    });
  }
  sections.push(SIGNATURE);
  return { title: 'İlişkinizin gökyüzü', subtitle: `${nameA.trim() || '1. Kişi'} & ${nameB.trim() || '2. Kişi'}`, sections };
}

const ANSWER: Record<HoraryResult['verdict'], string> = {
  olumlu: 'Gökyüzü bu soruya “evet”e yakın bir yanıt veriyor.',
  olumsuz: 'Gökyüzü bu soruya “hayır”a yakın bir yanıt veriyor.',
  belirsiz: 'Gökyüzü net bir evet ya da hayır demiyor; sonuç şartlara ve gösterilecek çabaya bağlı görünüyor.',
};

export function horaryClientReport(question: string, judge: HoraryResult, askedAt: Date): PdfReport {
  const sections = [{
    title: 'Gökyüzünün yanıtı',
    text: `${ANSWER[judge.verdict]}\n\nBu haritada sizi ${name(judge.querent)}, sorduğunuz konuyu ${name(judge.quesited)} temsil ediyor.`,
  }];
  if (judge.plainReasons.length) sections.push({ title: 'Gökyüzü ne anlatıyor?', text: judge.plainReasons.join('\n\n') });
  if (judge.plainCautions.length) sections.push({ title: 'Akılda tutulacaklar', text: judge.plainCautions.join('\n\n') });
  sections.push({ title: 'AstroŞifre’den', text: `Gökyüzü bir pusuladır; karar her zaman sizindir.\n\n${COMPOSITE_SIGNATURE}` });
  return { title: question.trim(), subtitle: `Soru astrolojisi · ${askedAt.toLocaleString('tr-TR', { dateStyle: 'long', timeStyle: 'short' })}`, sections };
}

/** Plain text of a report, for copying into a chat. */
export function reportText(report: PdfReport): string {
  return [report.title, ...(report.subtitle ? [report.subtitle] : []), ...report.sections.map(s => `${s.title.toLocaleUpperCase('tr-TR')}\n${s.text}`)].join('\n\n');
}
