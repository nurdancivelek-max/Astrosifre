import { describe, it, expect } from 'vitest';
import { ASPECTS } from '@/lib/astro';
import type { CompositeChart, CompositeAspect } from '@/lib/composite';
import { summarizeComposite } from '@/lib/composite-summary';

function chart(aspects: CompositeAspect[], isExact = true): CompositeChart {
  return { planets: [], aspects, isExact, timeUnknownA: !isExact, timeUnknownB: false, timezoneFallback: false, houses: null };
}
function aspect(angle: number, overrides: Partial<CompositeAspect> = {}): CompositeAspect {
  const type = ASPECTS.find(a => a.angle === angle);
  if (!type) throw new Error('Aspect missing');
  return { a: 'Venus', b: 'Mars', type, orb: 1, isApproximate: false, maxOrbDeviation: 0, hasAmbiguousPlanet: false, ...overrides };
}
describe('Kompozit özetinin harita dayanağı', () => {
  it('gerçek açı adını ve orbunu korur, kareyi destekleyici akış gibi yorumlamaz', () => {
    const text = summarizeComposite(chart([aspect(90, { orb: 0.42 })]));
    expect(text).toContain('Venüs–Mars');
    expect(text).toContain('0.42° orb');
    expect(text).toContain('zorlayabilen ihtiyaçlara');
    expect(text).not.toContain('birbirini destekleyen bir akış');
  });
  it('üçgeni kareden farklı yorumlar', () => {
    expect(summarizeComposite(chart([aspect(120)]))).toContain('birbirini destekleyen bir akış');
  });
  it('yaklaşık açıdan kesin hikâye üretmez', () => {
    const text = summarizeComposite(chart([aspect(0, { isApproximate: true })], false));
    expect(text).not.toContain('Venüs–Mars');
    expect(text).toContain('Doğum saati eksik');
  });
  it('alternatif orta nokta dalını kesinleştirmez', () => {
    const text = summarizeComposite(chart([aspect(0, { hasAmbiguousPlanet: true })]));
    expect(text).not.toContain('Venüs–Mars');
    expect(text).toContain('birden fazla olası konumu');
  });
  it('açı yokken uyumsuzluk veya uyum puanı uydurmaz', () => {
    const text = summarizeComposite(chart([]));
    expect(text).toContain('bilgilerle belirgin bir ilişki hikâyesi kurmaya yetmiyor');
    expect(text).not.toMatch(/%|kader|eksik parçanız/);
  });
  it('en yakın üç açıyı seçer ve girdi sırasını değiştirmez', () => {
    const data = chart([aspect(0, { orb: 4 }), aspect(60, { orb: 2 }), aspect(90, { orb: 1 }), aspect(120, { orb: 3 })]);
    const text = summarizeComposite(data);
    expect(text).not.toContain('4.00° orb');
    expect(text.indexOf('1.00° orb')).toBeLessThan(text.indexOf('2.00° orb'));
    expect(data.aspects[0]?.orb).toBe(4);
  });
});