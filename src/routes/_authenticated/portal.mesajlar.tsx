import { createFileRoute } from '@tanstack/react-router';
import { useSuspenseQuery,useQueryClient } from '@tanstack/react-query';
import { clubQuery,clubHead } from '@/lib/club-queries';
import { activeVip } from '@/lib/club-rules';
import { VipLock } from '@/components/club/ClubShared';
import { MessageThread } from '@/components/club/MessageThread';
import { Button } from '@/components/ui/button';
export const Route=createFileRoute('/_authenticated/portal/mesajlar')({head:()=>clubHead('AstroŞifre Danışma Hattı','AstroŞifre Ekibi ile size özel yazışma alanı.'),component:Messages});
function Messages(){const{data}=useSuspenseQuery(clubQuery()),qc=useQueryClient(),vip=activeVip(data.membership);return <div><div className="mb-6 grid grid-cols-[minmax(0,1fr)_auto] gap-3"><h2 className="font-display text-2xl">AstroŞifre Danışma Hattı</h2><Button variant="outline" onClick={()=>qc.invalidateQueries({queryKey:['club']})}>Yenile</Button></div>{!vip&&<div className="mb-6"><VipLock title="Özel mesajlaşma VIP üyelerine açık"/></div>}{vip&&<MessageThread key={data.profile.id} userId={data.profile.id} messages={data.messages}/>}</div>;}
