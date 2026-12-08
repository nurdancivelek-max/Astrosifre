import { computeChart } from '@/lib/astro';
import { birthChart, clubBirthSchema, type ClubBirth } from '@/lib/club-rules';
import { dailyTransits, dailyTransitText } from '@/lib/daily-transits';
import { crossAspects, crossText } from '@/lib/synastry';

export function publicDailyReport(input: unknown, now = new Date()) {
  const birth = clubBirthSchema.parse(input);
  const natal = birthChart(birth);
  const today = computeChart(now, birth.place.latitude, birth.place.longitude);
  return {
    birth,
    natal,
    today,
    transits: dailyTransits(natal, today).map(transit => ({ ...transit, text: dailyTransitText(transit) })),
  };
}

export function publicSynastryReport(first: ClubBirth, second: ClubBirth) {
  return {
    unknown: !first.time || !second.time,
    aspects: crossAspects(birthChart(first), birthChart(second)).map(aspect => ({ ...aspect, text: crossText(aspect) })),
  };
}
