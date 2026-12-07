import { Link, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { LockKeyhole, Check, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MEMBERSHIP_PLANS, activeVip } from "@/lib/club-rules";
import { requestVip } from "@/lib/club.functions";
export function ClubError({reset}:ErrorComponentProps){const router=useRouter();return <div className="p-8"><h1 className="font-display text-xl">Bilgiler yüklenemedi</h1><p className="my-3 text-muted-foreground">Bağlantınızı kontrol edip yeniden deneyin.</p><Button onClick={()=>{router.invalidate();reset();}}>Yeniden dene</Button></div>;}
export function ClubMissing(){return <p className="p-8">Bu özel alan bulunamadı.</p>;}
export function VipLock({title="Bu alan VIP üyelerine özel",children}:{title?:string;children?:React.ReactNode}){return <div className="relative overflow-hidden rounded-2xl border border-primary/30 bg-card p-7"><LockKeyhole className="size-7 text-primary"/><h2 className="mt-4 font-display text-xl">{title}</h2>{children}<p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground">Kısa özet sizinle. Günlük kişisel transitler, tam sinastri ve özel danışma hattı onaylı üyeliğinizle açılır.</p><Button asChild className="mt-5"><Link to="/portal" hash="uyelik">Üyelik seçeneklerini gör <ArrowUpRight className="size-4"/></Link></Button></div>;}
export function PlanCards({member}:{member?:{status:string;ends_at:string|null;requested_plan:string|null}}){
 const call=useServerFn(requestVip),qc=useQueryClient();const mutation=useMutation({mutationFn:call,onSuccess:()=>{qc.invalidateQueries({queryKey:["club"]});toast.success("Başvurunuz alındı. AstroŞifre onayı bekleniyor.");},onError:e=>toast.error(e.message)});
 return <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{MEMBERSHIP_PLANS.map(p=><article key={p.id} className={`relative flex min-w-0 flex-col rounded-2xl border p-6 ${p.id==="annual"?"border-primary bg-primary/5 shadow-glow":"border-border bg-background"}`}>
  {p.id==="annual"&&<span className="absolute -top-3 left-5 rounded-full bg-primary px-3 py-1 text-[10px] font-semibold text-primary-foreground">Yıllık avantaj</span>}
  <h3 className="font-display text-lg">{p.label}</h3><p className="mt-4 font-display text-3xl font-semibold">{p.price.toLocaleString("tr-TR")} <span className="text-base text-muted-foreground">TL</span></p><p className="mt-1 text-xs text-muted-foreground">Aylık yaklaşık {Math.round(p.price/p.months)} TL</p>
  <ul className="my-5 grid gap-2 text-xs text-muted-foreground">{["Günlük kişisel transitler","2 partner ile sinastri","AstroŞifre Danışma Hattı"].map(x=><li key={x} className="flex gap-2"><Check className="size-3.5 shrink-0 text-primary"/>{x}</li>)}</ul>
  {member?<Button className="mt-auto" variant={p.id==="annual"?"default":"outline"} disabled={mutation.isPending||member.requested_plan===p.id} onClick={()=>mutation.mutate({data:{plan:p.id}})}>{member.requested_plan===p.id?"Başvuru alındı":activeVip(member)?"Uzatma başvurusu":"VIP başvurusu yap"}</Button>:<Button asChild variant={p.id==="annual"?"default":"outline"} className="mt-auto"><Link to="/auth">Üyelik kapısını aç</Link></Button>}
 </article>)}</div>;
}
