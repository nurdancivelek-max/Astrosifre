import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { buildReportPdf,deliverReportPdf,type PdfReport } from '@/lib/report-pdf';
export function PdfReportButton({report}:{report:PdfReport}) {
 const [ready,setReady]=useState<{report:PdfReport;blob:Blob}|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const blob=ready?.report===report?ready.blob:null;
 const prepare=async()=>{setBusy(true);setError('');try{setReady({report,blob:await buildReportPdf(report)});}catch{setError('PDF hazırlanamadı; tekrar deneyin.');}finally{setBusy(false);}};
 return <div className="grid justify-items-start gap-2"><Button type="button" variant="outline" disabled={busy} onClick={blob?()=>{deliverReportPdf(blob).catch(()=>setError('Dosya indirilemedi; tekrar deneyin.'));}:prepare}>{busy?'PDF hazırlanıyor…':blob?'PDF indir / paylaş':'PDF hazırla'}</Button>{error&&<p role="alert" className="text-sm text-destructive">{error}</p>}</div>;
}
