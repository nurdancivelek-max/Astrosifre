import { createFileRoute, Link } from '@tanstack/react-router';
import { useState } from 'react';
import { useSuspenseQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { clubHead } from '@/lib/club-queries';
import { privateSettingsQuery } from '@/lib/private-client-queries';
import { submitPrivacyRequest } from '@/lib/private-client.functions';
import { PRIVACY_KINDS } from '@/lib/private-client-rules';
import { ClubError, ClubMissing } from '@/components/club/ClubShared';
export const Route = createFileRoute('/_authenticated/portal/hesap')({ head: () => clubHead('Hesap ve veri talepleri', 'Hesabınız ve özel veri talepleriniz.'), loader: ({ context }) => context.queryClient.ensureQueryData(privateSettingsQuery()), errorComponent: ClubError, notFoundComponent: ClubMissing, component: AccountSettings });
function AccountSettings() {
 const {data}=useSuspenseQuery(privateSettingsQuery()),qc=useQueryClient();
 const [kind,setKind]=useState<keyof typeof PRIVACY_KINDS>('account_delete'),[details,setDetails]=useState('');
 const privacy=useServerFn(submitPrivacyRequest);
 const refresh=()=>{void qc.invalidateQueries({queryKey:['private-settings']});void qc.invalidateQueries({queryKey:['club']});};
 const pm=useMutation({mutationFn:privacy,onSuccess:()=>{refresh();setDetails('');toast.success('Talebiniz kaydedildi. Bu işlem verileri kendiliğinden silmez.');},onError:e=>toast.error(e.message)});
 return <div className="grid gap-6">
 <section className="rounded-xl border border-border bg-card p-6"><h2 className="font-display text-xl">Hesap ve veri talepleri</h2><p className="my-3 text-sm leading-6 text-muted-foreground">Hesap, veri veya partner verisi silme talebinizi iletebilir, yanıtı izleyebilirsiniz. Talep oluşturmak silme işlemi değildir; yönetici değerlendirir ve yaptığı işlemi açıklar. Şifre, kimlik belgesi veya hassas bilgi eklemeyin.</p><form className="grid gap-3" onSubmit={e=>{e.preventDefault();pm.mutate({data:{kind,details}});}}><label className="grid gap-2 text-sm">Talep türü<select className="rounded-lg border border-input bg-background p-3" value={kind} onChange={e=>setKind(e.target.value as keyof typeof PRIVACY_KINDS)}>{Object.entries(PRIVACY_KINDS).map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label><label className="grid gap-2 text-sm">Talep açıklaması (isteğe bağlı)<textarea maxLength={2000} value={details} onChange={e=>setDetails(e.target.value)} className="min-h-24 rounded-lg border border-input bg-background p-3"/></label><Button disabled={pm.isPending}>Talebi ilet</Button></form><div className="mt-5 grid gap-3">{data.requests.map(r=><article key={r.id} className="rounded-lg border border-border p-4"><h3 className="font-semibold">{PRIVACY_KINDS[r.kind as keyof typeof PRIVACY_KINDS]}</h3><p className="mt-2 text-sm">{r.status==='pending'?'İletildi':r.status==='reviewing'?'İnceleniyor':'Yanıtlandı'} · {new Date(r.created_at).toLocaleDateString('tr-TR')}</p>{r.response&&<p className="mt-3 whitespace-pre-wrap text-sm">{r.response}</p>}</article>)}</div><p className="mt-4 text-xs text-muted-foreground">Hesabınıza erişemiyorsanız astrosifre@gmail.com adresine yazabilirsiniz. <Link to="/kvkk" className="underline">KVKK taslağı</Link> ile <Link to="/gizlilik" className="underline">Gizlilik Politikası taslağı</Link> henüz tamamlanmış değildir.</p></section>
 </div>;
}
