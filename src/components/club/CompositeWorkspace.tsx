import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { calculateCompositeChart, type CompositeChart, type CircularArc } from "@/lib/composite";
import { formatDeg, PLANETS } from "@/lib/astro";
import { scanCompositeRange, planetName, type CompositeTransit } from "@/lib/composite-transits";
import { PlaceSearch } from "@/components/PlaceSearch";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { transitRangeDays } from "@/lib/club-rules";
import type { Place } from "@/lib/geo";
import { PdfReportButton } from './PdfReportButton';
import { summarizeComposite, COMPOSITE_SIGNATURE } from '@/lib/composite-summary';

interface Person { name: string; date: string; time: string; unknown: boolean; place: Place | null }
const EMPTY: Person = { name: "", date: "", time: "", unknown: false, place: null };

function missing(p: Person): string[] {
  const m: string[] = [];
  if (!p.date) m.push("doğum tarihi");
  else {
    const parsed = new Date(`${p.date}T12:00:00Z`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(p.date) || !Number.isFinite(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== p.date) m.push("geçerli doğum tarihi");
  }
  if (!p.unknown && !p.time) m.push("doğum saati (ya da “bilmiyorum”)");
  if (!p.place) m.push("doğum yeri");
  else {
    try {
      if (!p.place.timezone || !Number.isFinite(p.place.latitude) || !Number.isFinite(p.place.longitude)) throw new Error();
      new Intl.DateTimeFormat("tr-TR", { timeZone: p.place.timezone }).format();
    } catch { m.push("saat dilimi bilinen doğum yeri"); }
  }
  if (!p.unknown && p.time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(p.time)) m.push("geçerli doğum saati");
  return m;
}

function PersonCard({ id, label, v, set, err }: { id: string; label: string; v: Person; set: (p: Person) => void; err?: string[] }) {
  const [editPlace, setEditPlace] = useState(false);
  return (
    <div className={`min-w-0 rounded-2xl border bg-card/80 p-4 shadow-sm md:p-5 ${err?.length ? "border-destructive/60" : "border-primary/30"}`}>
      <h2 className="mb-3 font-display text-lg font-semibold">{label}</h2>
      <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="grid min-w-0 grid-cols-1 gap-1.5 sm:col-span-2">
          <Label htmlFor={`${id}-name`}>İsim veya takma ad <span className="text-muted-foreground">(isteğe bağlı)</span></Label>
          <Input id={`${id}-name`} value={v.name} onChange={(e) => set({ ...v, name: e.target.value })} />
        </div>
        <div className="grid min-w-0 grid-cols-1 gap-1.5">
          <Label htmlFor={`${id}-date`}>Doğum tarihi</Label>
          <Input id={`${id}-date`} type="date" value={v.date} onChange={(e) => set({ ...v, date: e.target.value })} />
        </div>
        <div className="grid min-w-0 grid-cols-1 gap-1.5">
          <Label htmlFor={`${id}-time`}>Doğum saati</Label>
          <Input id={`${id}-time`} type="time" value={v.unknown ? "" : v.time} disabled={v.unknown} onChange={(e) => set({ ...v, time: e.target.value })} />
          <label className="flex items-center gap-2 text-sm text-muted-foreground">
            <input type="checkbox" checked={v.unknown} onChange={(e) => set({ ...v, unknown: e.target.checked })} className="h-4 w-4 accent-primary" />
            Doğum saatimi bilmiyorum
          </label>
        </div>
        <div className="grid min-w-0 grid-cols-1 gap-1.5 sm:col-span-2">
          <Label>Doğum yeri (şehir / ilçe)</Label>
          {v.place && !editPlace ? (
            <div className="flex min-w-0 items-center justify-between rounded-md border border-primary/40 bg-primary/5 px-3 py-2 text-sm">
              <span className="min-w-0 flex-1 truncate" title={v.place.name}>📍 {v.place.name}</span>
              <Button type="button" variant="ghost" size="sm" className="ml-2 shrink-0" onClick={() => { set({ ...v, place: null }); setEditPlace(true); }}>Değiştir</Button>
            </div>
          ) : (
            <PlaceSearch value={null} onChange={(p) => { set({ ...v, place: p }); setEditPlace(false); }} />
          )}
        </div>
      </div>
      {err && err.length > 0 && <p className="mt-3 text-sm text-destructive">Eksik: {err.join(", ")}</p>}
    </div>
  );
}

function arcLabel(arc: CircularArc) {
  return `${formatDeg(arc.startLon)} → ${formatDeg(arc.endLon)} (yay ${arc.arcLength.toFixed(2)}°)`;
}

const ASPECT_MEANINGS: Record<number, string> = {
  0: "Bu iki gezegenin temsil ettiği konular birlikte ve yoğun biçimde öne çıkar.",
  60: "Bu iki gezegenin konuları arasında geliştirilebilecek bir iş birliği teması vardır.",
  90: "Bu iki gezegenin konuları arasında farklı ihtiyaçları dengeleme teması öne çıkar.",
  120: "Bu iki gezegenin konuları arasında akış ve birbirini destekleme teması öne çıkar.",
  180: "Bu iki gezegenin konuları arasında karşılıklı ihtiyaçları uzlaştırma teması öne çıkar.",
};

export function CompositeWorkspace() {
  const [a, setA] = useState<Person>(EMPTY);
  const [b, setB] = useState<Person>(EMPTY);
  const [result, setResult] = useState<CompositeChart | null>(null);
  const [error, setError] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [transits, setTransits] = useState<CompositeTransit[] | null>(null);
  const [scanning, setScanning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [quincunx, setQuincunx] = useState(true);
  const summary = useMemo(() => result ? summarizeComposite(result) : '', [result]);
  const pdfReport = useMemo(() => result ? ({
    title: 'Kompozit ve transit raporu', subtitle: `${a.name.trim() || '1. Kişi'} & ${b.name.trim() || '2. Kişi'}`,
    sections: [
      {title:'İlişkinizin gökyüzünden bir özet', text:summary},
      {title:'Hesaplama sınırları', text:`Gezegen orta noktaları hesaplanır; yükselen ve evler hesaplanmaz.${!result.isExact?' Doğum saati eksik: 12:00 yaklaşık referanstır; gezegenler, açılar ve transit tarihleri değişebilir; olası aralıklar kesin sınır garantisi değildir.':''}`},
      {title:'Kompozit gezegenleri', text:result.planets.map(p=>`${p.name}: ${p.timeUnknown ? `Yaklaşık · ${p.possibleArc?arcLabel(p.possibleArc):'Güvenilir aralık bulunamadı'}`:formatDeg(p.lon)}${p.alternateArc?` · Alternatif aralık: ${arcLabel(p.alternateArc)}`:''}${p.alternateMidpoint!==undefined?` · Alternatif: ${formatDeg(p.alternateMidpoint)}`:''}${p.isOppositionAmbiguous||p.arcCrossesOpposition?' · 180° karşıtlık / orta nokta belirsizliği':''}`).join('\n\n')},
      {title:'İlişki temaları ve açılar',text:result.aspects.map(x=>`${planetName(x.a).name} · ${x.type.name} · ${planetName(x.b).name} · Orb ${x.orb.toFixed(2)}°\n${x.isApproximate?`Yaklaşık; azami orb sapması ${x.maxOrbDeviation.toFixed(2)}°; tüm olası saatler için doğrulanmamıştır.`:!x.hasAmbiguousPlanet?ASPECT_MEANINGS[x.type.angle]:''}${x.hasAmbiguousPlanet?` Orta nokta belirsizliği var; ${x.alternate?`alternatif dal ${x.alternate.type.name}, orb ${x.alternate.orb.toFixed(2)}°`:'alternatif dalda majör açı yok'}.`:''}`).join('\n\n')||'Kullanılan sınırlarda açı bulunamadı; uyumsuzluk anlamına gelmez.'},
      ...(transits ? [{title:`Transitler · ${from} – ${to}`,text:`Günlük tarama, 1,5° orb; tarihler kesin olay zamanları değildir.\n\n${transits.map(t=>`${planetName(t.transit).name} · ${t.aspect.name} · Kompozit ${planetName(t.target).name}\n${t.start.toLocaleDateString('tr-TR')} – ${t.end.toLocaleDateString('tr-TR')} · En yakın günlük örnek ${t.exact.toLocaleDateString('tr-TR')} · Orb ${t.minOrb.toFixed(2)}°${t.startsBeforeRange?' · Dönemden önce başlamış; başlangıç tarama sınırıdır.':''}${t.endsAfterRange?' · Dönemden sonra sürüyor; bitiş tarama sınırıdır.':''}\n${t.text}${t.targetUncertain||result.planets.find(p=>p.key===t.target)?.alternateMidpoint!==undefined?'\nBelirsiz veya alternatifli konum; bu transit referans dalına aittir, tarihler değişebilir.':''}`).join('\n\n')||'Bu dönemde kullanılan sınırlarda transit bulunamadı.'}`}]:[]),
      {title:'AstroŞifre’den', text:COMPOSITE_SIGNATURE},
    ],
  }) : null, [result,a.name,b.name,transits,from,to,summary]);
  const scan = async () => {
    if (!result) return;
    setError(""); setTransits(null);
    try {
      const days = transitRangeDays(from, to);
      setScanning(true); setProgress(0);
      const list = await scanCompositeRange(result.planets, new Date(`${from}T12:00:00Z`), days, quincunx, setProgress);
      setTransits(list);
    } catch { setError("Geçerli bir başlangıç ve bitiş tarihi seçin."); }
    finally { setScanning(false); }
  };
  const [errs, setErrs] = useState<{ a?: string[]; b?: string[] }>({});

  const updateA = (p: Person) => { setA(p); setResult(null); setTransits(null); setError(""); setErrs({}); };
  const updateB = (p: Person) => { setB(p); setResult(null); setTransits(null); setError(""); setErrs({}); };
  const solve = () => {
    setResult(null);
    setError("");
    const ea = missing(a), eb = missing(b);
    setErrs({ a: ea, b: eb });
    if (ea.length || eb.length || !a.place || !b.place) return;
    try {
      const chart = calculateCompositeChart(
        { date: a.date, time: a.unknown ? null : a.time, timeZone: a.place.timezone, lat: a.place.latitude, lon: a.place.longitude },
        { date: b.date, time: b.unknown ? null : b.time, timeZone: b.place.timezone, lat: b.place.latitude, lon: b.place.longitude },
      );
      if (chart.timezoneFallback || chart.planets.some((p) => !Number.isFinite(p.lon))) throw new Error();
      setResult(chart);
      setTransits(null);
      const today = new Date();
      setFrom(today.toISOString().slice(0,10));
      setTo(new Date(today.getTime()+365*86400000).toISOString().slice(0,10));
      setTimeout(() => document.getElementById("sonuc")?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" }), 50);
    } catch {
      setError("Hesaplama tamamlanamadı. Doğum tarihlerini, saatlerini ve seçtiğiniz yerleri kontrol edip yeniden deneyin.");
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 pb-28 pt-3 md:py-12">
      {/* Başlık */}
      <header className="text-center">
        <h1 className="mt-1.5 font-display text-3xl font-bold md:mt-3 md:text-5xl">
          Kompozit <span className="text-gold">Çalışma Masası</span>
        </h1>
        <p className="mx-auto mt-2 max-w-xl text-sm text-muted-foreground md:mt-3 md:text-base">
          İki haritanın orta noktalarından doğan tek bir ilişki haritası: ilişkinizin kendine ait karakteri.
        </p>
      </header>

      {/* Form */}
      <fieldset disabled={scanning} className="mt-5 grid gap-4 md:mt-8 md:grid-cols-2 md:gap-5">
        <PersonCard id="a" label="1. Kişi · Sen" v={a} set={updateA} err={errs.a} />
        <PersonCard id="b" label="2. Kişi · O" v={b} set={updateB} err={errs.b} />
      </fieldset>

      <div className="mt-6 text-center">
        <Button
          type="button"
          onClick={solve}
          disabled={scanning}
          size="lg"
          className="h-auto w-full whitespace-normal px-8 py-3.5 font-display font-semibold sm:w-auto"
        >
          ✦ İlişkinin Şifresini Çöz
        </Button>
        <p className="mt-2 text-xs text-muted-foreground">
          Doğum bilgileri bu cihazda hesaplanır ve kaydedilmez.
        </p>
      </div>

      {error && <p role="alert" className="mt-4 text-center text-sm text-destructive">{error}</p>}
      {result && (
        <div id="sonuc" className="mt-10 grid scroll-mt-20 gap-8" aria-live="polite">
          {pdfReport&&<PdfReportButton report={pdfReport}/>}
          <header className="border-b border-primary/30 pb-4 text-center">
            <h2 className="font-display text-2xl font-semibold">İlişkinin Kozmik Kimliği</h2>
            <p className="mt-2 break-words text-sm text-muted-foreground">{a.name.trim() || "1. Kişi"} &amp; {b.name.trim() || "2. Kişi"}</p>
          </header>
          <section aria-labelledby="composite-summary-heading" className="rounded-2xl border border-primary/30 bg-card/60 p-5 md:p-8">
            <h2 id="composite-summary-heading" className="font-display text-2xl text-gold">İlişkinizin gökyüzünden bir özet</h2>
            <p className="mt-4 text-base leading-8">{summary}</p>
            <p className="mt-5 whitespace-pre-line font-display text-xl text-gold">{COMPOSITE_SIGNATURE}</p>
          </section>
          {!result.isExact && (
            <div className="border-l-2 border-primary bg-primary/5 p-4 text-sm text-muted-foreground">
              <strong className="text-foreground">Doğum saati bilinmiyor:</strong> Saat bilgisi olmayan kişi için 12:00 yalnızca yaklaşık referanstır, gerçek doğum saati değildir.
              Aşağıdaki olası aralıklar, doğum gününün 00:00–23:59 arasındaki gezegen hareketi örneklenerek hesaplanmıştır; kesin sınır garantisi değildir.
              Ay’ın değişimi sabit bir sapmayla değil, o güne ait hesaplamayla gösterilir.
            </div>
          )}
          <section aria-label="Composite gezegen konumları">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {result.planets.map((p) => (
                <article key={p.key} className="min-w-0 rounded-lg border border-border bg-card p-4">
                  <div className="text-3xl text-gold" aria-hidden="true">{p.glyph}</div>
                  <h3 className="mt-2 text-sm font-semibold">Composite {p.name}</h3>
                  {p.timeUnknown ? (
                    <div className="mt-2 space-y-2 text-sm">
                      <p className="font-semibold text-primary">Yaklaşık · Olası aralık</p>
                      <p>{p.possibleArc ? arcLabel(p.possibleArc) : "Güvenilir konum aralığı bulunamadı."}</p>
                      {p.alternateArc && <p>Alternatif aralık: {arcLabel(p.alternateArc)}</p>}
                      {p.arcCrossesOpposition && <p className="text-xs text-muted-foreground">180° karşıtlık geçişi: iki orta nokta dalı mümkündür.</p>}
                    </div>
                  ) : (
                    <div className="mt-2 space-y-2 text-sm">
                      <p className="font-display text-lg font-semibold text-gold">{formatDeg(p.lon)}</p>
                      {p.isOppositionAmbiguous && <p className="text-xs text-muted-foreground">180° karşıtlık: tek bir orta nokta seçilemez.</p>}
                      {p.alternateMidpoint !== undefined && <p>Alternatif: {formatDeg(p.alternateMidpoint)}</p>}
                    </div>
                  )}
                </article>
              ))}
            </div>
            <p className="mt-4 text-sm text-muted-foreground">Bu Composite hesaplaması gezegen orta noktalarını kapsar; yükselen ve evler hesaplanmaz.</p>
          </section>

          <section className="border-t border-border pt-6">
            <h2 className="font-display text-2xl font-semibold">İlişki Temaları ve Açılar</h2>
            <p className="mt-2 text-sm text-muted-foreground">Gezegenler arasındaki majör açılar.</p>
            {!result.isExact && <p className="mt-2 text-sm text-primary">Açılar 12:00 referansına bağlıdır; gerçek doğum saatinde değişebilir veya hiç oluşmayabilir.</p>}
            <ul className="mt-5 divide-y divide-border">
              {result.aspects.map((aspect) => (
                <li key={`${aspect.a}-${aspect.b}`} className="py-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-semibold">{PLANETS.find((p) => p.key === aspect.a)?.name} {aspect.type.glyph} {PLANETS.find((p) => p.key === aspect.b)?.name} · {aspect.type.name}</h3>
                    <span className="text-sm tabular-nums text-primary">{aspect.isApproximate ? "Referans orb" : "Orb"}: {aspect.orb.toFixed(2)}°</span>
                  </div>
                  {!aspect.isApproximate && !aspect.hasAmbiguousPlanet && <p className="mt-1 text-sm text-muted-foreground">{ASPECT_MEANINGS[aspect.type.angle]}</p>}
                  {aspect.isApproximate && <p className="mt-1 text-sm text-muted-foreground">Yaklaşık · Saat belirsizliğinden hesaplanan azami orb sapması: {aspect.maxOrbDeviation.toFixed(2)}°. Bu açı tüm olası saatler için doğrulanmış değildir.</p>}
                  {aspect.hasAmbiguousPlanet && <p className="mt-1 text-sm text-muted-foreground">Orta nokta belirsizliği var; açı olası dallardan birine aittir. {aspect.alternate ? `Alternatif dal: ${aspect.alternate.type.name}, orb ${aspect.alternate.orb.toFixed(2)}°.` : "Alternatif dalda majör açı bulunmuyor."}</p>}
                </li>
              ))}
            </ul>
            {result.aspects.length === 0 && <p className="mt-4 text-sm text-muted-foreground">Kullanılan orb sınırlarında majör açı bulunamadı; bu, ilişkinin uyumsuz olduğu anlamına gelmez.</p>}
          </section>
          <section className="border-t border-border pt-6">
            <h2 className="font-display text-xl font-semibold">Seçtiğiniz Dönemin Transitleri</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">Jüpiter–Plüton gezegenlerinin kompozit noktalarına 1,5° orb içindeki açıları. Dönemi siz seçin; günlük örnekleme yapılır, tarihler kesin olay zamanları değildir.</p>
            <fieldset disabled={scanning} className="mt-5 grid gap-4 sm:grid-cols-2">
              <div><Label htmlFor="transit-from">Transit başlangıcı</Label><Input id="transit-from" type="date" value={from} onChange={e=>{setFrom(e.target.value);setTransits(null);}}/></div>
              <div><Label htmlFor="transit-to">Transit bitişi</Label><Input id="transit-to" type="date" value={to} onChange={e=>{setTo(e.target.value);setTransits(null);}}/></div>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={quincunx} onChange={e=>{setQuincunx(e.target.checked);setTransits(null);}}/>150° uyumlama açılarını dahil et</label>
            </fieldset>
            <Button className="mt-4" disabled={scanning} onClick={scan}>{scanning?`Transitler hesaplanıyor · %${progress}`:"Seçili dönem transitlerini hesapla"}</Button>
            <p className="mt-3 text-xs text-muted-foreground">Geniş tarih aralıklarının taranması daha uzun sürer.</p>
            {transits?.length===0&&<p className="mt-4 text-sm">Bu dönemde kullanılan sınırlar içinde transit bulunamadı; bu, olay yaşanmayacağı anlamına gelmez.</p>}
            {transits&&<ul className="mt-5 grid gap-3">{transits.map((t,i)=>{const a=planetName(t.transit),b=planetName(t.target),fmt=(d:Date)=>d.toLocaleDateString('tr-TR',{timeZone:'UTC'});return <li key={i} className="min-w-0 rounded-xl border border-border bg-card p-5"><h3 className="font-semibold">{a.glyph} Transit {a.name} {t.aspect.glyph} {t.aspect.name} · Kompozit {b.name}</h3><p className="mt-2 text-sm text-primary">{fmt(t.start)} – {fmt(t.end)} · En yakın günlük örnek: {fmt(t.exact)} ({t.minOrb.toFixed(2)}°)</p>{t.startsBeforeRange&&<p className="mt-2 text-xs text-muted-foreground">Seçtiğiniz dönemden önce başlamış bir etki; gösterilen başlangıç tarama sınırıdır.</p>}{t.endsAfterRange&&<p className="mt-2 text-xs text-muted-foreground">Seçtiğiniz dönemden sonra da devam ediyor; gösterilen bitiş tarama sınırıdır.</p>}<p className="mt-2 text-sm leading-6">{t.text}</p>{(t.targetUncertain||result.planets.find(p=>p.key===t.target)?.alternateMidpoint!==undefined)&&<p className="mt-2 text-xs text-muted-foreground">Kompozit konumu belirsiz veya alternatifli; bu transit seçili referans dalına aittir. Tarihler değişebilir.</p>}</li>})}</ul>}
          </section>
        </div>
      )}
    </div>
  );
}
