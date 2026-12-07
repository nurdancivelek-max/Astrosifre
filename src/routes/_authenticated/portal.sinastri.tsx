import { Suspense } from "react";
import { createFileRoute, Link } from '@tanstack/react-router';
import { useSuspenseQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { toast } from 'sonner';
import { PartnerBirthForm } from '@/components/club/PartnerBirthForm';
import { SynastryReport } from '@/components/club/SynastryReport';
import { VipLock } from '@/components/club/ClubShared';
import { clubQuery, clubHead } from '@/lib/club-queries';
import { activeVip, readBirth, canAddPartner } from '@/lib/club-rules';
import { savePartner } from '@/lib/club.functions';
export const Route=createFileRoute('/_authenticated/portal/sinastri')({head:()=>clubHead('Bizden Ne Olur?','Kendi doğum haritanız ve iki sabit partner ile sinastri.'),component:Sinastri});
function Sinastri(){
 const {data}=useSuspenseQuery(clubQuery()),qc=useQueryClient(),save=useServerFn(savePartner),natal=readBirth(data.profile.birth_data),vip=data.isAdmin||activeVip(data.membership);
 const mutation=useMutation({mutationFn:save,onSuccess:()=>{qc.invalidateQueries({queryKey:['club']});toast.success('Partner haritası kaydedildi.');},onError:e=>toast.error(e.message)});
 return <div><h2 className="font-display text-3xl">Bizden Ne Olur?</h2><p className="my-4 max-w-2xl text-sm leading-6 text-muted-foreground">Sizin haritanız sabit kalır. En fazla iki partner kaydedebilirsiniz; kayıt sonrası değişiklik için AstroŞifre Ekibi ile iletişime geçin.</p>{!natal?<Link to="/portal" className="text-primary underline">Önce kendi doğum haritanızı kaydedin</Link>:!vip?<VipLock title="İlişkinizin devamı size özel"><p className="mt-3 text-sm">İki harita, sevgi ve iletişimde farklı ihtiyaçları buluşturur. Gezegenlerinizin birbirine nasıl dokunduğunu keşfetmek için…</p></VipLock>:<div className="grid gap-6">{([1,2] as const).map(slot=>{const saved=data.partners.find(p=>p.slot===slot),partner=readBirth(saved?.birth_data);return <section key={slot} className="min-w-0 rounded-2xl border border-border bg-background p-5 sm:p-8"><h3 className="mb-4 font-display text-xl">{slot}. Partner · {partner?.name|| (saved?'Kayıtlı harita':'Boş yuva')}</h3>{partner?<><p className="text-sm text-muted-foreground">{partner.date} · {partner.time||'Saat bilinmiyor'} · {partner.place.name}</p><Suspense fallback={<p>Rapor yükleniyor…</p>}><SynastryReport slot={slot}/></Suspense></>:canAddPartner(data.partners.map(p=>p.slot),slot,vip)?<fieldset disabled={mutation.isPending}><PartnerBirthForm submitLabel={mutation.isPending?'Kaydediliyor…':'Partneri kaydet ve sinastri raporunu aç'} onSubmit={birth=>mutation.mutate({data:{slot,birth,noticeRead:true,authorized:true}})}/></fieldset>:<p>Kayıtlı harita okunamadı; AstroŞifre Ekibi ile iletişime geçin.</p>}</section>})}</div>}</div>;
}
