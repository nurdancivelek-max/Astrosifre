import { useMemo,useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { PdfReportButton } from './PdfReportButton';
import { COMPOSITE_SIGNATURE } from '@/lib/composite-summary';
export function PdfWorkspace(){
 const [title,setTitle]=useState('AstroŞifre danışmanlık raporu'),[person,setPerson]=useState(''),[text,setText]=useState('');
 const report=useMemo(()=>({title:title.trim(),subtitle:person.trim(),sections:[{title:'Yorum ve öneriler',text:text.trim()},{title:'AstroŞifre’den',text:COMPOSITE_SIGNATURE}]}),[title,person,text]);
 return <section className="mx-auto grid max-w-3xl gap-6"><header><h2 className="font-display text-3xl">PDF raporu</h2><p className="mt-2 text-sm text-muted-foreground">Kendi yorumunuzu yazın veya mevcut raporunuzdan metin ekleyin.</p></header>
 <div className="grid gap-2"><Label htmlFor="pdf-title">Rapor başlığı</Label><Input id="pdf-title" maxLength={160} value={title} onChange={e=>setTitle(e.target.value)}/></div>
 <div className="grid gap-2"><Label htmlFor="pdf-person">Danışan adı veya takma ad (isteğe bağlı)</Label><Input id="pdf-person" maxLength={160} value={person} onChange={e=>setPerson(e.target.value)}/></div>
 <div className="grid gap-2"><Label htmlFor="pdf-text">Rapor metni</Label><Textarea id="pdf-text" className="min-h-72 text-base leading-7" maxLength={60000} value={text} onChange={e=>setText(e.target.value)}/></div>
 <p className="text-xs text-muted-foreground">Metin yalnızca bu ekranda kalır; kaydedilmez ve otomatik gönderilmez.</p>
 {report.title&&report.sections[0].text&&<PdfReportButton report={report}/>}
 </section>;
}
