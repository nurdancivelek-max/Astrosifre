import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Button } from '@/components/ui/button';
import { buildReportPdf, canSharePdfFile, deliverReportPdf, isAppleMobile, type PdfReport } from '@/lib/report-pdf';
import { reportText } from '@/lib/client-report';

export function PdfReportButton({ report }: { report: PdfReport }) {
  const [open, setOpen] = useState(false);
  return <>
    <Button type="button" variant="outline" onClick={() => setOpen(true)}>Raporu aç</Button>
    {open && <ReportViewer report={report} onClose={() => setOpen(false)} />}
  </>;
}

/** The report opens inside the page, so no browser has to open a generated file in a new tab. */
function ReportViewer({ report, onClose }: { report: PdfReport; onClose: () => void }) {
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [pdf, setPdf] = useState<Blob | null>(null);
  const [fileOk, setFileOk] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    setFileOk(!isAppleMobile() || canSharePdfFile());
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const copy = async () => {
    try { await navigator.clipboard.writeText(reportText(report)); setNote('Rapor kopyalandı; WhatsApp’a yapıştırabilirsiniz.'); }
    catch { setNote('Kopyalanamadı; metni parmağınızla seçip kopyalayabilirsiniz.'); }
  };
  const print = () => { setNote(''); window.print(); };
  const file = async () => {
    setNote('');
    try {
      if (pdf) { await deliverReportPdf(pdf); return; }
      setBusy(true);
      setPdf(await buildReportPdf(report));
    } catch { setNote('PDF dosyası açılamadı; “Yazdır / PDF kaydet” seçeneğini kullanın.'); }
    finally { setBusy(false); }
  };

  return createPortal(
    <div data-print-report role="dialog" aria-modal="true" aria-label={report.title} className="fixed inset-0 z-50 overflow-y-auto bg-background px-4 pb-16 pt-4">
      <div data-print-hide className="mx-auto flex max-w-2xl flex-wrap items-center gap-2">
        <Button type="button" onClick={copy}>WhatsApp için kopyala</Button>
        <Button type="button" variant="outline" onClick={print}>Yazdır / PDF kaydet</Button>
        {fileOk && <Button type="button" variant="outline" disabled={busy} onClick={file}>{busy ? 'Hazırlanıyor…' : pdf ? 'PDF dosyasını paylaş' : 'PDF dosyası hazırla'}</Button>}
        <Button ref={closeRef} type="button" variant="ghost" className="ml-auto" onClick={onClose}>Kapat</Button>
        <p role="status" className="basis-full text-sm text-primary">{note}</p>
      </div>
      <article className="mx-auto mt-4 max-w-2xl rounded-2xl border border-primary/40 bg-card/60 p-6 md:p-10">
        <p className="font-display text-xl text-gold">AstroŞifre</p>
        <h2 className="mt-3 break-words font-display text-3xl">{report.title}</h2>
        {report.subtitle && <p className="mt-2 break-words text-sm text-muted-foreground">{report.subtitle}</p>}
        {report.sections.map((s, i) => (
          <section key={i} className="mt-8 border-t border-primary/20 pt-6">
            <h3 className="font-display text-xl text-gold">{s.title}</h3>
            <p className="mt-3 whitespace-pre-line break-words text-base leading-8">{s.text}</p>
          </section>
        ))}
      </article>
    </div>,
    document.body,
  );
}
