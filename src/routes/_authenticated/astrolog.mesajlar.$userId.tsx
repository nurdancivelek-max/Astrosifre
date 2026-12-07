import { createFileRoute,Link,notFound } from '@tanstack/react-router';
import { z } from 'zod';
import { queryOptions,useSuspenseQuery,useQueryClient } from '@tanstack/react-query';
import { useMemo } from 'react';
import { getClubThread } from '@/lib/club.functions';
import { clubHead } from '@/lib/club-queries';
import { birthChart,readBirth } from '@/lib/club-rules';
import { computeChart } from '@/lib/astro';
import { MessageThread } from '@/components/club/MessageThread';
import { BiWheel } from '@/components/club/BiWheel';
import { ClubError,ClubMissing } from '@/components/club/ClubShared';
import { Button } from '@/components/ui/button';
const threadQuery=(userId:string)=>queryOptions({queryKey:['club-thread',userId],queryFn:()=>getClubThread({data:{userId}}),staleTime:15000});
export const Route=createFileRoute('/_authenticated/astrolog/mesajlar/$userId')({head:()=>clubHead('Danışan görüşmesi','Özel görüşme ve danışanın günlük haritası.'),loader:({context,params})=>{if(!z.string().uuid().safeParse(params.userId).success)throw notFound();return context.queryClient.ensureQueryData(threadQuery(params.userId));},errorComponent:ClubError,notFoundComponent:ClubMissing,component:Thread});
function Thread(){const{userId}=Route.useParams(),{data}=useSuspenseQuery(threadQuery(userId)),qc=useQueryClient(),birth=readBirth(data.profile.birth_data),chart=useMemo(()=>birth?{natal:birthChart(birth),transit:computeChart(new Date(),birth.place.latitude,birth.place.longitude)}:null,[data.profile.birth_data]);return <section><div className="mb-6 grid grid-cols-[minmax(0,1fr)_auto] gap-3"><div className="min-w-0"><Link to="/astrolog/mesajlar" className="text-xs text-primary">← Mesaj kutusu</Link><h2 className="mt-3 font-display text-2xl">{data.profile.display_name||'Danışan'}</h2><p className="break-words text-sm text-muted-foreground">{data.profile.email}</p></div><Button variant="outline" onClick={()=>qc.invalidateQueries({queryKey:['club-thread',userId]})}>Yenile</Button></div><div className="grid gap-6 lg:grid-cols-2"><MessageThread key={userId} messages={data.messages} userId={userId}/><aside className="min-w-0 rounded-2xl border border-border bg-background p-5"><h3 className="font-display text-xl">Danışanın günlük haritası</h3>{birth&&chart?<><p className="mt-3 text-sm text-muted-foreground">{birth.date} · {birth.time||'Saat bilinmiyor'} · {birth.place.name}</p><BiWheel natal={chart.natal} transit={chart.transit} unknown={!birth.time}/><p className="text-center text-xs text-muted-foreground">İç halka: doğum · Dış halka: bugün</p>{!birth.time&&<p className="mt-4 text-sm">Doğum saati bilinmiyor; evler gösterilmez. Konumlar yaklaşık 12:00 referansıdır.</p>}</>:<p className="mt-4 text-sm text-muted-foreground">Danışan henüz kişisel haritasını kaydetmemiş.</p>}</aside></div></section>;}
