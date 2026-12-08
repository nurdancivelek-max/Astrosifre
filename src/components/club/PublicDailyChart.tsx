import { useState } from 'react';
import { BirthForm } from '@/components/BirthForm';
import { BiWheel } from '@/components/club/BiWheel';
import { publicDailyReport } from '@/lib/public-chart';
import { signOf, formatDeg } from '@/lib/astro';

export function PublicDailyChart() {
  const [result, setResult] = useState<ReturnType<typeof publicDailyReport> | null>(null);
  return <div className="grid gap-6">
    <section className="rounded-2xl border border-border bg-card/60 p-6 sm:p-8">
      <h2 className="font-display text-2xl">Doğum haritanız ve bugünün gökyüzü</h2>
      <p className="mb-6 mt-2 text-sm leading-6 text-muted-foreground">Bilgiler yalnız bu cihazda hesaplanır; kaydedilmez ve gönderilmez.</p>
      <BirthForm askName timeOptional submitLabel="Haritamı hesapla" onSubmit={birth => setResult(publicDailyReport(birth))} />
    </section>
    {result && <section className="grid gap-6 lg:grid-cols-[1.05fr_1fr]">
      <div className="min-w-0 rounded-2xl border border-border bg-background p-4">
        <BiWheel natal={result.natal} transit={result.today} unknown={!result.birth.time} />
        <div className="flex justify-center gap-5 text-xs"><span>İç halka: doğum</span><span className="text-primary">Dış halka: bugün</span></div>
        <p className="mt-3 text-center text-xs text-muted-foreground">Gökyüzü anı: {result.today.date.toLocaleString('tr-TR', { timeZone: result.birth.place.timezone })} · {result.birth.place.timezone}</p>
        {!result.birth.time && <p className="mt-3 text-xs text-muted-foreground">Doğum saati olmadan evler ve yükselen gösterilmez; Ay konumu yaklaşıktır.</p>}
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {result.natal.planets.filter(planet => planet.key === 'Sun' || planet.key === 'Moon').map(planet => <div key={planet.key} className="rounded-xl bg-card p-4"><p className="text-sm text-muted-foreground">{planet.glyph} {planet.name}</p><p className="mt-1 font-display text-lg">{signOf(planet.lon).name}</p></div>)}
          <div className="rounded-xl bg-card p-4"><p className="text-sm text-muted-foreground">Yükselen</p><p className="mt-1 font-display text-lg">{result.birth.time ? signOf(result.natal.angles.asc).name : 'Saat bilgisi gerekli'}</p></div>
        </div>
      </div>
      <div className="min-w-0"><h2 className="font-display text-2xl">Günün öne çıkan temaları</h2><div className="mt-5 grid gap-4">
        {result.transits.slice(0, 5).map((transit, index) => <article key={index} className="rounded-xl border border-border bg-advice p-5 text-advice-foreground"><h3 className="font-semibold">{transit.transit.name} {transit.aspect.glyph} {transit.target.name}</h3><p className="mt-2 text-sm leading-6">{transit.text}</p><p className="mt-2 text-xs">{transit.aspect.name} · Orb {transit.orb.toFixed(2)}° · Doğum {formatDeg(transit.target.lon)}</p></article>)}
        {!result.transits.length && <p className="rounded-xl bg-advice p-5 text-sm">Şu an 2° içinde belirgin bir açı yok.</p>}
      </div></div>
    </section>}
  </div>;
}
