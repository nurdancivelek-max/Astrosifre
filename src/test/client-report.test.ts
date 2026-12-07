import { describe, expect, it } from 'vitest';
import { ASPECTS } from '@/lib/astro';
import type { CompositeAspect, CompositeChart } from '@/lib/composite';
import type { CompositeTransit } from '@/lib/composite-transits';
import { compositeClientReport, horaryClientReport, reportText } from '@/lib/client-report';

const type = (angle: number) => { const t = ASPECTS.find(a => a.angle === angle); if (!t) throw new Error('Aspect missing'); return t; };
const aspect = (o: Partial<CompositeAspect> = {}): CompositeAspect => ({ a: 'Venus', b: 'Mars', type: type(90), orb: 1, isApproximate: false, maxOrbDeviation: 0, hasAmbiguousPlanet: false, ...o });
const chart = (aspects: CompositeAspect[], isExact = true): CompositeChart => ({ planets: [], aspects, isExact, timeUnknownA: !isExact, timeUnknownB: false, timezoneFallback: false, houses: null });
const JARGON = /orb sapması|orta nokta|Alternatif|günlük örnek|tarama sınırı|uygulayan|void of course|\d+°\d+/;

describe('Danışan raporu dili', () => {
  it('kompozit raporu açıyı adıyla anlatır, hesap terimlerini ve konum dökümünü içermez', () => {
    const transit: CompositeTransit = { transit: 'Jupiter', target: 'Venus', aspect: type(120), start: new Date('2027-03-03T12:00:00Z'), end: new Date('2027-04-20T12:00:00Z'), exact: new Date('2027-03-20T12:00:00Z'), minOrb: 0.2, targetUncertain: false, startsBeforeRange: false, endsAfterRange: true, text: 'büyüme teması, sevgi alanını destekler.' };
    const text = reportText(compositeClientReport(chart([aspect(), aspect({ isApproximate: true, a: 'Sun', b: 'Moon' })]), 'Ada', '', [transit], '2027-01-01', '2027-12-31'));
    expect(text).toContain('Venüs–Mars kare açısı');
    expect(text).toContain('Ada & 2. Kişi');
    expect(text).toContain('3 Mart 2027 – 20 Nisan 2027 · sonrasında da sürüyor');
    expect(text).toContain('Yıldızınız hep parlasın,\nAstroŞifre');
    expect(text).not.toContain('Güneş–Ay');
    expect(text).not.toMatch(JARGON);
  });
  it('doğum saati eksikse belirsizliği sade bir cümleyle korur', () => {
    expect(reportText(compositeClientReport(chart([], false), '', '', null, '', ''))).toContain('Doğum saati eksik');
  });
  it('horary raporu sade gerekçeleri kullanır ve imzayla biter', () => {
    const text = reportText(horaryClientReport('Bu iş olur mu?', { querent: 'Moon', quesited: 'Mars', quesitedHouse: 10, verdict: 'belirsiz', reasons: ['Ay ile Mars arasında uygulayan Kare (2.9°)'], cautions: [], plainReasons: ['Ay ile Mars birbirine yaklaşıyor ve aralarında kare açısı kuruluyor: gerçekleşebilir, ama emek ve sabır isteyerek.'], plainCautions: [] }, new Date('2026-12-07T17:46:00Z')));
    expect(text).toContain('net bir evet ya da hayır demiyor');
    expect(text).toContain('sizi Ay, sorduğunuz konuyu Mars temsil ediyor');
    expect(text).toContain('kare açısı');
    expect(text).not.toMatch(JARGON);
    expect(text.trimEnd().endsWith('Yıldızınız hep parlasın,\nAstroŞifre')).toBe(true);
  });
});
