import { useSuspenseQuery, queryOptions } from '@tanstack/react-query';
import { getClubSynastry } from '@/lib/club-reports.functions';
import { SynastryConclusion } from './SynastryConclusion';
export function SynastryReport({slot}: {slot:1|2}) {
 const {data}=useSuspenseQuery(queryOptions({queryKey:['club-synastry',slot],queryFn:()=>getClubSynastry({data:{slot}}),staleTime:15000}));
 const aspects=data.aspects;
 return <section className="mt-6 grid gap-4" aria-label="Sinastri raporu"><h3 className="font-display text-xl">İki haritanın buluşması</h3><p className="text-sm text-muted-foreground">Aranızdaki bağa, iki haritanın açıları üzerinden bakalım.</p>{data.unknown&&<p className="rounded-xl bg-advice p-4 text-sm">Doğum saati eksik: Ay konumu ve açıları yaklaşıktır; evler yorumlanmaz.</p>}{aspects.map((a,i)=><article key={i} className="rounded-xl border border-border bg-card p-4"><h4 className="font-semibold">Sizin {a.aName} · {a.type.name} · Partnerin {a.bName}</h4><p className="mt-2 text-sm leading-6">{a.text}</p><p className="mt-2 text-xs text-primary">Orb (tam açıdan fark): {a.orb.toFixed(2)}°</p></article>)}{!aspects.length&&<p>Bu sınırlar içinde açı bulunamadı.</p>}<SynastryConclusion aspects={aspects} unknown={data.unknown}/></section>;
}
