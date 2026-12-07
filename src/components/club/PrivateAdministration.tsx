import { Link } from '@tanstack/react-router';
import { useSuspenseQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { privateAdminQuery } from '@/lib/private-client-queries';
import { reviewPrivacyRequest } from '@/lib/private-client.functions';
import { PRIVACY_KINDS } from '@/lib/private-client-rules';
export function PrivateAdministration(){
 const {data}=useSuspenseQuery(privateAdminQuery()),qc=useQueryClient();
 const review=useServerFn(reviewPrivacyRequest);
 const refresh=()=>{void qc.invalidateQueries({queryKey:['private-admin']});void qc.invalidateQueries({queryKey:['private-settings']});};
 const pm=useMutation({mutationFn:review,onSuccess:()=>{refresh();toast.success('Talep durumu güncellendi. Veriler bu işlemle silinmez.');},onError:e=>toast.error(e.message)});
 return <div className="mb-8 grid gap-6">
 <aside className="rounded-xl border border-primary/30 bg-primary/5 p-5"><p className="text-sm">Yasal metinler hâlâ taslak. <Link to="/kvkk" className="underline">İncele</Link></p></aside>
 <section className="rounded-xl border border-border bg-card p-5"><h2 className="font-display text-xl">Hesap ve veri silme talepleri</h2><p className="my-3 text-sm leading-6 text-muted-foreground">Burada yanıtlamak veriyi silmez; silme işlemini ayrıca yapıp sonucu yazın.</p>{data.requests.map(r=><article key={r.id} className="mt-4 rounded-lg border border-border p-4"><h3 className="font-semibold">{PRIVACY_KINDS[r.kind as keyof typeof PRIVACY_KINDS]}</h3><Link to="/astrolog/mesajlar/$userId" params={{userId:r.user_id}} className="mt-2 inline-block text-xs underline">Talep sahibini gör</Link><p className="mt-2 whitespace-pre-wrap text-sm">{r.details||'Açıklama eklenmedi.'}</p><p className="my-2 text-xs text-muted-foreground">{new Date(r.created_at).toLocaleString('tr-TR')} · {r.status==='reviewing'?'İnceleniyor':'Bekliyor'}</p><Button variant="outline" disabled={pm.isPending||r.status==='reviewing'} onClick={()=>pm.mutate({data:{id:r.id,status:'reviewing'}})}>İncelemeye al</Button><form className="mt-3 grid gap-3" onSubmit={e=>{e.preventDefault();const form=new FormData(e.currentTarget);pm.mutate({data:{id:r.id,status:'answered',response:String(form.get('response')??'')}});}}><textarea aria-label="Veri talebine yanıt" name="response" minLength={10} maxLength={2000} required className="min-h-24 rounded border border-input bg-background p-3 text-sm"/><Button disabled={pm.isPending}>Yanıtı kaydet ve talebi kapat</Button></form></article>)}{!data.requests.length&&<p className="text-sm text-muted-foreground">Açık veri talebi yok.</p>}</section>
 </div>;
}
