import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { BirthForm, type BirthData } from '@/components/BirthForm';
export function PartnerBirthForm({onSubmit,submitLabel}:{onSubmit:(b:BirthData)=>void;submitLabel:string}){
 const [noticeRead,setNoticeRead]=useState(false),[authorized,setAuthorized]=useState(false);
 return <div className="grid gap-4"><p className="text-sm leading-6 text-muted-foreground">Yalnızca doğum tarihi, isteğe bağlı saat ve şehir alınır; ad istenmez.</p><Link to="/partner-bilgilendirme" target="_blank" className="text-sm underline">Partner bilgilendirmesi</Link><label className="flex items-start gap-2 text-sm leading-6"><input type="checkbox" checked={noticeRead} onChange={e=>setNoticeRead(e.target.checked)} className="mt-1"/><span>Partner bilgilendirmesini okudum.</span></label><label className="flex items-start gap-2 text-sm leading-6"><input type="checkbox" checked={authorized} onChange={e=>setAuthorized(e.target.checked)} className="mt-1"/><span>Partnerimi bilgilendirdim; bilgilerini ekleme yetkim var.</span></label><p className="text-xs leading-6 text-muted-foreground">Partnerinizin haberi yoksa bilgilerini eklemeyin.</p><fieldset disabled={!noticeRead||!authorized}><BirthForm timeOptional submitLabel={submitLabel} onSubmit={b=>{if(noticeRead&&authorized)onSubmit(b);}}/></fieldset></div>;
}
