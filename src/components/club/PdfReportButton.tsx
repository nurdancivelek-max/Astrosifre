import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { buildReportPdf,deliverReportPdf,openReportPdf,type PdfReport } from '@/lib/report-pdf';
export function PdfReportButton({report}:{report:PdfReport}) {
 const [ready,setReady]=useState<{report:PdfReport;blob:Blob}|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const blob=ready?.report===report?ready.blob:null;
 const prepare=async()=>{setBusy(true);setError('');try{setReady({report,blob:await buildReportPdf(report)});}catch{setError('PDF hazırlanamadı; tekrar deneyin.');}finally{setBusy(false);}};
 return <div className="grid justify-items-start gap-2"><div className="flex flex-wrap gap-2"><Button type="button" variant="outline" disabled={busy} onClick={blob?()=>{setError('');deliverReportPdf(blob).catch(()=>setError('Paylaşım açılamadı; “PDF aç” seçeneğini kullanın.'));}:prepare}>{busy?'PDF hazırlanıyor…':blob?'PDF indir / paylaş':'PDF hazırla'}</Button>{blob&&<Button type="button" variant="outline" onClick={()=>openReportPdf(blob)}>PDF aç</Button>}</div>{blob&&<p className="text-xs text-muted-foreground">iPhone’da PDF’yi açıp Paylaş → Dosyalara Kaydet’i seçebilirsiniz.</p>}{error&&<p role="alert" className="text-sm text-destructive">{error}</p>}</div>;
}
