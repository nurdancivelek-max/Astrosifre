import { useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { addManagedClient, getManagedClients } from '@/lib/managed-clients.functions';

export function ManagedClients() {
  const [email, setEmail] = useState('');
  const qc = useQueryClient(), add = useServerFn(addManagedClient), get = useServerFn(getManagedClients);
  const records = useQuery({ queryKey: ['managed-clients'], queryFn: () => get() });
  const mutation = useMutation({ mutationFn: add, onSuccess: result => {
    setEmail('');
    void qc.invalidateQueries({ queryKey: ['managed-clients'] });
    void qc.invalidateQueries({ queryKey: ['astrolog'] });
    void qc.invalidateQueries({ queryKey: ['club'] });
    toast.success(result.kind === 'approved' ? 'Kayıtlı danışanın 1 yıllık erişimi açıldı.' : 'Danışan masanıza kaydedildi; üyelik hesabı oluşturulmadı.');
  }, onError: e => toast.error(e.message) });
  return <section className="my-6 rounded-xl border border-border bg-card p-5">
    <h3 className="font-display text-xl">Danışan ekle</h3>
    <p className="my-3 text-sm text-muted-foreground">Üye olmayanı masanıza kaydedin; kayıtlı hesabın 1 yıllık erişimini açın.</p>
    <form className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]" onSubmit={e => { e.preventDefault(); mutation.mutate({ data: { email } }); }}>
      <div className="min-w-0"><Label htmlFor="managed-email">Danışanın e-postası</Label><Input id="managed-email" type="email" required maxLength={254} value={email} onChange={e => setEmail(e.target.value)} /></div>
      <Button className="self-end" disabled={mutation.isPending}>{mutation.isPending ? 'Kaydediliyor…' : 'Danışanı ekle'}</Button>
    </form>
    {records.isPending && <p className="mt-4 text-sm" role="status">Masa kayıtları yükleniyor…</p>}
    {records.isError && <p className="mt-4 text-sm" role="alert">Masa kayıtları yüklenemedi.</p>}
    {!!records.data?.length && <div className="mt-4 grid gap-2"><h4 className="text-sm font-semibold">Üyelik açmadan eklenenler</h4>{records.data.map(r => <p key={r.id} className="break-all text-sm text-muted-foreground">{r.email}</p>)}</div>}
  </section>;
}