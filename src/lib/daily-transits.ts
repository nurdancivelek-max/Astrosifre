import { ASPECTS, type Chart, type PlanetKey } from "@/lib/astro";
export const DAILY_ORB = 2;
export function dailyTransits(natal:Chart, today:Chart) {
  return today.planets.filter(p=>p.key!=="Node").flatMap(t=>natal.planets.filter(p=>p.key!=="Node").flatMap(n=>ASPECTS.flatMap(a=>{
    const sep=Math.abs(((t.lon-n.lon+540)%360)-180),orb=Math.abs(sep-a.angle);
    return orb<=DAILY_ORB ? [{transit:t,target:n,aspect:a,orb}] : [];
  }))).sort((a,b)=>a.orb-b.orb);
}
const theme:Partial<Record<PlanetKey,string>>={Sun:"kendinizi ortaya koyma",Moon:"duygusal ihtiyaçlar",Mercury:"iletişim ve düşünceler",Venus:"ilişkiler ve değerler",Mars:"enerji ve girişim",Jupiter:"gelişim ve fırsatlar",Saturn:"sorumluluk ve sınırlar",Uranus:"değişim",Neptune:"hayaller ve belirsizlik",Pluto:"güç dengeleri ve dönüşüm"};
export function dailyTransitText(t:ReturnType<typeof dailyTransits>[number]) {
  const tone=t.aspect.angle===60||t.aspect.angle===120?"destekleyici bir akış sunabilir":t.aspect.angle===90||t.aspect.angle===180?"denge ve bilinçli çaba gerektirebilir":"yoğun biçimde öne çıkabilir";
  return `${t.transit.name} ile ${theme[t.transit.key]}, doğum ${t.target.name} gezegeninizin ${theme[t.target.key]} temasıyla buluşuyor; bu alan ${tone}. Bu sembolik yorum bir olay garantisi değildir.`;
}
