import { describe, expect, it } from 'vitest';
import { publicDailyReport, publicSynastryReport } from '@/lib/public-chart';

const istanbul = { name: 'İstanbul', latitude: 41.0082, longitude: 28.9784, timezone: 'Europe/Istanbul' };
const first = { date: '1990-04-15', time: '10:30', place: istanbul };
const second = { date: '1992-08-20', time: '', place: istanbul };

describe('visitor calculations', () => {
  it('calculates a real natal chart and current transits without an account', () => {
    const now = new Date('2026-12-08T09:00:00Z');
    const report = publicDailyReport(first, now);
    expect(report.natal.planets).toHaveLength(11);
    expect(report.today.date).toEqual(now);
    expect(report.transits.every(transit => transit.orb <= 2 && transit.text.length > 0)).toBe(true);
  });
  it('marks an unknown birth time as approximate and keeps houses out of the reading', () => {
    const report = publicDailyReport({ ...first, time: '' });
    expect(report.birth.time).toBe('');
    expect(report.transits.every(transit => !transit.text.includes('ev'))).toBe(true);
  });
  it('uses the existing synastry engine and flags uncertainty', () => {
    const report = publicSynastryReport(first, second);
    expect(report.unknown).toBe(true);
    expect(report.aspects.every(aspect => aspect.text.length > 0 && aspect.orb >= 0)).toBe(true);
  });
  it('rejects invalid visitor input instead of producing a chart', () => {
    expect(() => publicDailyReport({ ...first, date: 'not-a-date' })).toThrow();
  });
});
