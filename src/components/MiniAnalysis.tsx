import { useId, useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { PlaceSearch } from "@/components/PlaceSearch";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { miniAnalysis } from "@/lib/mini-analysis";
import type { Place } from "@/lib/geo";

export function MiniAnalysis() {
  const id = useId();
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [place, setPlace] = useState<Place | null>(null);
  const [result, setResult] = useState<ReturnType<typeof miniAnalysis> | null>(null);
  const [error, setError] = useState("");
  const clear = () => { setResult(null); setError(""); };
  function submit(event: FormEvent) {
    event.preventDefault();
    if (!place) { setError("Arama sonuçlarından doğum yerinizi seçin."); return; }
    try { setResult(miniAnalysis({ date, time, place })); setError(""); }
    catch { setError("Doğum tarihi, saati ve yerini kontrol edip yeniden deneyin."); }
  }
  return <section aria-labelledby={`${id}-title`} className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
    <div className="rounded-2xl border border-primary/30 bg-card p-6 sm:p-8">
      <p className="text-xs uppercase tracking-widest text-primary">E-posta gerekmez · Ücretsiz</p>
      <h2 id={`${id}-title`} className="mt-2 font-display text-2xl">Haritanızdan üç cümle</h2>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">Önce küçük bir keşif. Doğum saatinizi biliyorsanız ekleyin; bilmiyorsanız boş bırakabilirsiniz.</p>
      <form onSubmit={submit} className="mt-6 grid gap-5 sm:grid-cols-3">
        <div><label htmlFor={`${id}-date`} className="text-sm">Doğum tarihi</label><Input id={`${id}-date`} type="date" required min="1900-01-01" max="2100-12-31" value={date} onChange={e => { setDate(e.target.value); clear(); }} /></div>
        <div><p className="text-sm">Doğum yeri</p><PlaceSearch value={place} onChange={p => { setPlace(p); clear(); }} onClear={() => { setPlace(null); clear(); }} /></div>
        <div><label htmlFor={`${id}-time`} className="text-sm">Doğum saati (isteğe bağlı)</label><Input id={`${id}-time`} type="time" value={time} onChange={e => { setTime(e.target.value); clear(); }} /></div>
        <Button type="submit" className="sm:col-span-3 sm:justify-self-start">Ücretsiz mini yorumumu gör</Button>
      </form>
      {error && <p role="alert" className="mt-4 text-sm text-destructive">{error}</p>}
      {result && <div role="status" className="mt-6 rounded-xl bg-advice p-5 text-advice-foreground">
        <h3 className="font-display text-lg">Mini yorumunuz</h3>
        <div className="mt-3 space-y-3 text-sm leading-7">{result.sentences.map(sentence => <p key={sentence}>{sentence}</p>)}</div>
      </div>}
      <p className="mt-5 text-xs leading-6 text-muted-foreground">Doğum bilgileriniz bu mini analiz için kaydedilmez. Şehir araması ve ziyaret ölçümü için dış hizmetlerden yararlanılır; ayrıntılar <Link to="/gizlilik" className="underline underline-offset-4">Gizlilik Politikası</Link>'nda.</p>
    </div>
  </section>;
}