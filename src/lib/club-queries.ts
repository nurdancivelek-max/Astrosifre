import { getDailyClubReport } from "@/lib/club-reports.functions";
import { queryOptions } from "@tanstack/react-query";
import { getClub, getAstrolog } from "@/lib/club.functions";
import { getHomeTraffic } from "./home-traffic.functions";
export const homeTrafficQuery = () => queryOptions({ queryKey: ["home-traffic"], queryFn: () => getHomeTraffic(), staleTime: Infinity });
export const clubQuery = () => queryOptions({ queryKey: ["club"], queryFn: () => getClub(), staleTime: 15000 });
export const astrologQuery = (page=0,search="") => queryOptions({ queryKey: ["astrolog",page,search], queryFn: () => getAstrolog({data:{page,search}}), staleTime: 15000 });
function pageHead(title:string,description:string,noindex:boolean) { return {meta:[{title:`${title} — AstroŞifre`},{name:"description",content:description},{property:"og:title",content:`${title} — AstroŞifre`},{property:"og:description",content:description},{property:"og:type",content:"website"},{name:"twitter:card",content:"summary"},...(noindex?[{name:"robots",content:"noindex"}]:[])]}; }
export function clubHead(title:string,description:string) { return pageHead(title,description,true); }
export function publicClubHead(title:string,description:string) { return pageHead(title,description,false); }

export const dailyReportQuery = () => queryOptions({queryKey:["club-daily"],queryFn:()=>getDailyClubReport(),staleTime:15000});
