import { useState } from 'react';
import { BirthForm } from '@/components/BirthForm';
import { SynastryConclusion } from '@/components/club/SynastryConclusion';
import { publicSynastryReport } from '@/lib/public-chart';
import type { ClubBirth } from '@/lib/club-rules';

export function PublicSynastry() {
  const [first, setFirst] = useState<ClubBirth | null>(null);
  const [second, setSecond] = useState<ClubBirth | null>(null);
  const report = first && second ? publicSynastryReport(first, second) : null;
  return <div className="grid gap-6">
    <p className="text-sm leading-6 text-muted-foreground">İki kişinin bilgileri yalnız bu cihazda hesaplanır; isim, kayıt veya mesaj gerekmez.</p>
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="min-w-0 rounded-2xl border border-border bg-card/60 p-5 sm:p-7"><h2 className="mb-5 font-display text-xl">Birinci kişi</h2><BirthForm timeOptional submitLabel="Birinci haritayı hesapla" onSubmit={birth => setFirst(birth)} /></section>
      <section className="min-w-0 rounded-2xl border border-border bg-card/60 p-5 sm:p-7"><h2 className="mb-5 font-display text-xl">İkinci kişi</h2><BirthForm timeOptional submitLabel="İkinci haritayı hesapla" onSubmit={birth => setSecond(birth)} /></section>
    </div>
    {report && <section className="grid gap-4" aria-label="Sinastri raporu"><h2 className="font-display text-2xl">İki haritanın buluşması</h2>{report.unknown && <p className="rounded-xl bg-advice p-4 text-sm">Doğum saati eksik: Ay konumu ve açıları yaklaşıktır; evler yorumlanmaz.</p>}{report.aspects.map((aspect, index) => <article key={index} className="rounded-xl border border-border bg-card p-4"><h3 className="font-semibold">Birinci kişinin {aspect.aName} · {aspect.type.name} · İkinci kişinin {aspect.bName}</h3><p className="mt-2 text-sm leading-6">{aspect.text}</p><p className="mt-2 text-xs text-primary">Orb (tam açıdan fark): {aspect.orb.toFixed(2)}°</p></article>)}{!report.aspects.length && <p>Bu sınırlar içinde açı bulunamadı.</p>}<SynastryConclusion aspects={report.aspects} unknown={report.unknown} /></section>}
  </div>;
}
