import { synastrySummary } from '@/lib/synastry-summary';
import type { CrossAspect } from '@/lib/synastry';
const basis=(a:CrossAspect)=>`Sizin ${a.aName} · ${a.type.name} · Partnerin ${a.bName} · Orb ${a.orb.toFixed(2)}°`;
export function SynastryConclusion({aspects,unknown}:{aspects:CrossAspect[];unknown:boolean}) {
 const summary=synastrySummary(aspects);
 if(!summary)return null;
 return <section aria-label="Genel uyum ve tavsiye" className="mt-4 grid gap-5 rounded-2xl border border-primary/30 bg-card p-5 sm:p-8">
  <header><h3 className="font-display text-2xl">İlişkinize genel bir bakış</h3><p className="mt-3 text-lg text-primary">{summary.score}/100 · {summary.label}</p><p className="mt-2 text-xs text-muted-foreground">Bu, açıların sembolik denge puanıdır; ilişkinin başarı yüzdesi değildir.</p></header>
  {unknown&&<p className="text-sm text-muted-foreground">Doğum saati eksik olduğu için Ay açıları ve bu özet yaklaşık kabul edilmelidir.</p>}
  {summary.support&&<div><h4 className="font-semibold">Birbirinize iyi gelebileceğiniz yer</h4><p className="mt-2 text-sm leading-6">{summary.support.text}</p><p className="mt-2 text-xs text-primary">{basis(summary.support.aspect)}</p></div>}
  {summary.challenge&&<div><h4 className="font-semibold">Özen isteyen yer</h4><p className="mt-2 text-sm leading-6">{summary.challenge.text}</p><p className="mt-2 text-xs text-primary">{basis(summary.challenge.aspect)}</p></div>}
  <div><h4 className="font-display text-xl">AstroŞifre tavsiyesi</h4><p className="mt-2 text-sm leading-6">{summary.advice}</p><p className="mt-2 text-xs text-muted-foreground">Dayanak: {basis(summary.focus)}</p></div>
 </section>;
}
