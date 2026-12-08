import { createFileRoute, Link } from '@tanstack/react-router';
import { useState } from 'react';
import { useSuspenseQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { publicClubHead } from '@/lib/club-queries';
import { privateSettingsQuery } from '@/lib/private-client-queries';
import { submitPrivacyRequest } from '@/lib/private-client.functions';
import { PRIVACY_KINDS } from '@/lib/private-client-rules';
import { ClubError, ClubMissing } from '@/components/club/ClubShared';
import { useAuth } from '@/hooks/useAuth';

export const Route = createFileRoute('/portal/hesap')({ head: () => publicClubHead('Hesap ve Veri Talepleri', 'Hesabınız ve özel veri talepleriniz yalnız size görünür.'), errorComponent: ClubError, notFoundComponent: ClubMissing, component: AccountAccess });
function AccountAccess() {
  const { user, loading } = useAuth();
  if (loading) return <p className="text-sm text-muted-foreground">Sayfa açılıyor…</p>;
  return user ? <AccountSettings /> : <section className="max-w-2xl rounded-2xl border border-border bg-card/60 p-6 sm:p-8"><h2 className="font-display text-2xl">Hesap ve veri talepleri</h2><p className="mt-3 text-sm leading-6 text-muted-foreground">Hesap bilgilerinizi ve taleplerinizi görmek için e-posta bağlantısıyla giriş yapın.</p><Button asChild className="mt-5"><Link to="/auth">E-posta ile giriş</Link></Button></section>;
}
function AccountSettings() {
  const { data } = useSuspenseQuery(privateSettingsQuery()), qc = useQueryClient();
  const [kind, setKind] = useState<keyof typeof PRIVACY_KINDS>('account_delete'), [details, setDetails] = useState('');
  const privacy = useServerFn(submitPrivacyRequest);
  const refresh = () => { void qc.invalidateQueries({ queryKey: ['private-settings'] }); void qc.invalidateQueries({ queryKey: ['club'] }); };
  const pm = useMutation({ mutationFn: privacy, onSuccess: () => { refresh(); setDetails(''); toast.success('Talebiniz kaydedildi. Bu işlem verileri kendiliğinden silmez.'); }, onError: e => toast.error(e.message) });
  return <div className="grid grid-cols-[minmax(0,1fr)] gap-6"><section className="min-w-0 rounded-xl border border-border bg-card p-6"><h2 className="font-display text-xl">Hesap ve veri talepleri</h2><p className="my-3 text-sm leading-6 text-muted-foreground">Silme talebinizi buradan iletin; AstroŞifre inceleyip yanıtlar. Talep, silme işleminin kendisi değildir.</p><form className="grid grid-cols-[minmax(0,1fr)] gap-3" onSubmit={e => { e.preventDefault(); pm.mutate({ data: { kind, details } }); }}><label className="grid min-w-0 gap-2 text-sm">Talep türü<select className="w-full min-w-0 rounded-lg border border-input bg-background p-3" value={kind} onChange={e => setKind(e.target.value as keyof typeof PRIVACY_KINDS)}>{Object.entries(PRIVACY_KINDS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label><label className="grid gap-2 text-sm">Talep açıklaması (isteğe bağlı)<textarea maxLength={2000} value={details} onChange={e => setDetails(e.target.value)} className="min-h-24 rounded-lg border border-input bg-background p-3" /></label><Button disabled={pm.isPending}>Talebi ilet</Button></form><div className="mt-5 grid gap-3">{data.requests.map(r => <article key={r.id} className="rounded-lg border border-border p-4"><h3 className="font-semibold">{PRIVACY_KINDS[r.kind as keyof typeof PRIVACY_KINDS]}</h3><p className="mt-2 text-sm">{r.status === 'pending' ? 'İletildi' : r.status === 'reviewing' ? 'İnceleniyor' : 'Yanıtlandı'} · {new Date(r.created_at).toLocaleDateString('tr-TR')}</p>{r.response && <p className="mt-3 whitespace-pre-wrap text-sm">{r.response}</p>}</article>)}</div><p className="mt-4 text-xs text-muted-foreground">Hesabınıza erişemiyorsanız astrosifre@gmail.com adresine yazın.</p></section></div>;
}
