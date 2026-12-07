import fontAsset from '@/assets/report-font.ttf.asset.json';
export interface PdfReport { title: string; subtitle?: string; sections: {title:string; text:string}[] }

/** Data-based PDF layout: wrap Unicode text and break only between lines. Browser event handlers call this. */
export async function buildReportPdf(report:PdfReport, fontBytes?:Uint8Array):Promise<Blob> {
 const [{PDFDocument,rgb}, {default:fontkit}]=await Promise.all([import('pdf-lib'),import('@pdf-lib/fontkit')]);
 if(!fontBytes){const response=await fetch(fontAsset.url);if(!response.ok)throw new Error('PDF yazı tipi yüklenemedi.');fontBytes=new Uint8Array(await response.arrayBuffer());}
 const doc=await PDFDocument.create();doc.registerFontkit(fontkit);
 const font=await doc.embedFont(fontBytes,{subset:true});
 doc.setTitle(report.title);doc.setAuthor('AstroŞifre');
 const ink=rgb(0.09,0.12,0.2),gold=rgb(0.48,0.36,0.16);
 const width=595.28,height=841.89,margin=48;
 let page=doc.addPage([width,height]),y=height-margin;
 const newPage=()=>{page=doc.addPage([width,height]);y=height-margin;};
 const line=(text:string,size:number,color=ink)=>{
  if(y<margin+36)newPage();
  page.drawText(text,{x:margin,y,size,font,color});y-=size*1.5;
 };
 const paragraph=(value:string,size=11,color=ink)=>{
  // User-written content is plain text, never HTML; normalize controls unsupported by fonts.
  for(const raw of value.replace(/[\u0000-\u0008\u000b-\u001f]/g,'').replace(/\r/g,'').split('\n')){
   let current='';
   for(const word of raw.split(/\s+/)){
    const next=current?`${current} ${word}`:word;
    if(font.widthOfTextAtSize(next,size)<=width-margin*2){current=next;continue;}
    if(current)line(current,size,color);
    current='';
    for(const char of word){
     if(font.widthOfTextAtSize(current+char,size)>width-margin*2){line(current,size,color);current=char;}else current+=char;
    }
   }
   line(current,size,color);
  }
 };
 paragraph('AstroŞifre',18,gold);y-=12;
 paragraph(report.title,20);if(report.subtitle)paragraph(report.subtitle,11);
 y-=20;
 for(const section of report.sections){if(y<margin+85)newPage();paragraph(section.title,13,gold);y-=4;paragraph(section.text);y-=18;}
 const pages=doc.getPages();pages.forEach((p,i)=>p.drawText(`AstroŞifre · ${i+1} / ${pages.length}`,{x:margin,y:24,size:8,font,color:gold}));
 const bytes=await doc.save();return new Blob([new Uint8Array(bytes).buffer],{type:'application/pdf'});
}
const FILENAME='AstroSifre-rapor.pdf';
export function isAppleMobile() {
 return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1);
}
/** True when the device can hand a PDF file to its own share sheet. */
export function canSharePdfFile(blob?:Blob) {
 try{return typeof navigator.share==='function'&&!!navigator.canShare?.({files:[new File([blob??''],FILENAME,{type:'application/pdf'})]});}catch{return false;}
}
/** Never opens a blob URL in a new tab: iOS Safari answers that with "WebKitBlobResource error 1". */
export async function deliverReportPdf(blob:Blob){
 if(matchMedia('(pointer: coarse)').matches&&canSharePdfFile(blob)){
  try{await navigator.share({files:[new File([blob],FILENAME,{type:blob.type})],title:'AstroŞifre raporu'});return;}catch(e){if((e as DOMException).name==='AbortError')return;throw e;}
 }
 const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=FILENAME;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
}
