import { useSuspenseQuery } from '@tanstack/react-query';
import { homeTrafficQuery } from '@/lib/club-queries';
import { Button } from '@/components/ui/button';

const analyticsUrl = 'https://lovable.dev/projects/15410fda-2053-4082-8a1f-157158ad2a3b?view=more&subview=analytics';

export function HomeTraffic() {
  const { data } = useSuspenseQuery(homeTrafficQuery());
  const format = (value: string) => new Date(value).toLocaleDateString('tr-TR', { timeZone: 'Europe/Istanbul', day: 'numeric', month: 'long' });
  const visits = data.daily.reduce((sum, row) => sum + row.visits, 0);
  const views = data.daily.reduce((sum, row) => sum + row.views, 0);
  const countries = [...new Set(data.daily.map(row => row.country))];
  const names = new Intl.DisplayNames(['tr'], { type: 'region' });
  return <section aria-labelledby="home-traffic-title" className="mb-10 rounded-2xl border border-border bg-card p-5 sm:p-8">
    <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto]">
      <div className="min-w-0">
        <h2 id="home-traffic-title" className="font-display text-3xl">Ana sayfa ziyaretleri</h2>
        <p className="mt-2 text-sm text-muted-foreground">{format(data.from)} – {format(data.to)} · tarihli ölçüm</p>
      </div>
      <Button asChild variant="outline"><a href={analyticsUrl} target="_blank" rel="noopener noreferrer">Güncel analizleri aç</a></Button>
    </div>
    <dl className="my-6 grid grid-cols-2 gap-6">
      <div><dt className="text-sm text-muted-foreground">Ziyaret</dt><dd className="mt-1 font-display text-4xl text-primary">{visits}</dd></div>
      <div><dt className="text-sm text-muted-foreground">Sayfa görüntüleme</dt><dd className="mt-1 font-display text-4xl text-primary">{views}</dd></div>
    </dl>
    <p className="text-sm text-muted-foreground">Bunlar kişi sayısı değil, ayrı ziyaretlerdir.</p>
    <div className="mt-6 grid gap-5 border-t border-border pt-5 sm:grid-cols-2">
      <div><h3 className="font-semibold">Ülke</h3><ul className="mt-2 space-y-2">{countries.map(country => <li key={country} className="flex justify-between gap-4 text-sm"><span>{country ? names.of(country) ?? country : 'Bilinmiyor'}</span><span className="text-primary">{data.daily.filter(row => row.country === country).reduce((sum, row) => sum + row.visits, 0)} ziyaret</span></li>)}</ul></div>
      <div><h3 className="font-semibold">Şehir</h3><p className="mt-2 text-sm text-muted-foreground">Mevcut ölçüm şehir bilgisi sağlamıyor.</p></div>
    </div>
    <p className="mt-5 text-xs leading-5 text-muted-foreground">Bu özet kendiliğinden yenilenmez; güncel sayılar Lovable analizlerinde görünür.</p>
  </section>;
}
