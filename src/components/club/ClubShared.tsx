import { Link, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { LockKeyhole, Check, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MEMBERSHIP_PLANS } from "@/lib/club-rules";
import { requestVip } from "@/lib/club.functions";
export function ClubError({reset}:ErrorComponentProps){const router=useRouter();return <div className="p-8"><h1 className="font-display text-xl">Bilgiler yüklenemedi</h1><p className="my-3 text-muted-foreground">Bağlantınızı kontrol edip yeniden deneyin.</p><Button onClick={()=>{router.invalidate();reset();}}>Yeniden dene</Button></div>;}
export function ClubMissing(){return <p className="p-8">AstroŞifre Danışan Alanı bulunamadı.</p>;}
export function VipLock({title="AstroŞifre Danışan Alanı onaylı üyelerine özel",children}:{title?:string;children?:React.ReactNode}){return <div className="relative overflow-hidden rounded-2xl border border-primary/30 bg-card p-7"><LockKeyhole className="size-7 text-primary"/><h2 className="mt-4 font-display text-xl">{title}</h2>{children}<p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground">Kişisel davetinizle ücretsiz ön kayıt bırakabilirsiniz. Ön kayıt erişim başlatmaz; özel danışanlara AstroŞifre onayıyla 1 yıl hediye erişim verilebilir.</p><Button asChild className="mt-5"><Link to="/portal" hash="uyelik">Ön kayıt durumunu gör <ArrowUpRight className="size-4"/></Link></Button></div>;}
export function PlanCards({member}:{member?:{status:string;ends_at:string|null;requested_plan:string|null}}){
 const call=useServerFn(requestVip),qc=useQueryClient();const mutation=useMutation({mutationFn:call,onSuccess:()=>{qc.invalidateQueries({queryKey:["club"]});toast.success("Ön kaydınız alındı; erişim veya ödeme başlamaz.");},onError:e=>toast.error(e.message)});
 return <div className="rounded-xl border border-border bg-card p-5"><p className="mb-4 text-sm text-muted-foreground">Kişisel davet ve yönetici onayı gerekir. Ön kayıt erişim başlatmaz; özel danışanlara AstroŞifre onayıyla 1 yıl hediye erişim verilebilir.</p>{member?<Button disabled={mutation.isPending||member.status==="pending"||!!member.requested_plan} onClick={()=>mutation.mutate({data:{plan:"annual"}})}>{member.status==="pending"||member.requested_plan?"Onay bekleniyor":"Ücretsiz ön kayıt isteğini ilet"}</Button>:<Button asChild><Link to="/auth">Davetli ön kayıt</Link></Button>}<Button asChild variant="link"><Link to="/portal/hesap">Hesap, davet ve veri talepleri</Link></Button></div>;
}
