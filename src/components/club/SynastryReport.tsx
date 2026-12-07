import { useMemo } from 'react';
import { birthChart, type ClubBirth } from '@/lib/club-rules';
import { crossAspects, crossText } from '@/lib/synastry';
export function SynastryReport({ natal, partner }: { natal: ClubBirth; partner: ClubBirth }) {
 const aspects = useMemo(() => crossAspects(birthChart(natal), birthChart(partner)), [natal,partner]);
 return <section className="mt-6 grid gap-4" aria-label="Sinastri raporu"><h3 className="font-display text-xl">İki haritanın buluşması</h3><p className="text-sm text-muted-foreground">Sinastri, iki kişinin gezegenleri arasındaki açıları inceler. Bu rapor kompozit değildir; ilişkinin sonucuna dair kesin hüküm vermez.</p>{(!natal.time||!partner.time)&&<p className="rounded-xl bg-advice p-4 text-sm">Doğum saati eksik: 12:00 yalnızca yaklaşık referanstır. Özellikle Ay konumları ve açıları değişebilir; evler ve yükselen yorumlanmaz.</p>}{aspects.map((a,i)=><article key={i} className="rounded-xl border border-border bg-card p-4"><h4 className="font-semibold">Sizin {a.aName} · {a.type.name} · Partnerin {a.bName}</h4><p className="mt-2 text-sm leading-6">{crossText(a)}</p><p className="mt-2 text-xs text-primary">Orb: {a.orb.toFixed(2)}°</p></article>)}{!aspects.length&&<p>Seçili orb sınırlarında açı bulunamadı; bu uyumsuzluk anlamına gelmez.</p>}</section>;
}
