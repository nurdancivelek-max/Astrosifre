import { useSuspenseQuery, queryOptions } from '@tanstack/react-query';
import { getClubSynastry } from '@/lib/club-reports.functions';
export function SynastryReport({slot}: {slot:1|2}) {
 const {data}=useSuspenseQuery(queryOptions({queryKey:['club-synastry',slot],queryFn:()=>getClubSynastry({data:{slot}}),staleTime:15000}));
 const aspects=data.aspects;
 return <section className="mt-6 grid gap-4" aria-label="Sinastri raporu"><h3 className="font-display text-xl">İki haritanın buluşması</h3><p className="text-sm text-muted-foreground">Sinastri, iki kişinin gezegenleri arasındaki açıları inceler. Bu rapor kompozit değildir; ilişkinin sonucuna dair kesin hüküm vermez.</p>{data.unknown&&<p className="rounded-xl bg-advice p-4 text-sm">Doğum saati eksik: 12:00 yalnızca yaklaşık referanstır. Özellikle Ay konumları ve açıları değişebilir; evler ve yükselen yorumlanmaz.</p>}{aspects.map((a,i)=><article key={i} className="rounded-xl border border-border bg-card p-4"><h4 className="font-semibold">Sizin {a.aName} · {a.type.name} · Partnerin {a.bName}</h4><p className="mt-2 text-sm leading-6">{a.text}</p><p className="mt-2 text-xs text-primary">Orb: {a.orb.toFixed(2)}°</p></article>)}{!aspects.length&&<p>Seçili orb sınırlarında açı bulunamadı; bu uyumsuzluk anlamına gelmez.</p>}</section>;
}
