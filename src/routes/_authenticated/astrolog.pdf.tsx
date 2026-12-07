import { createFileRoute } from '@tanstack/react-router';
import { clubHead } from '@/lib/club-queries';
import { PdfWorkspace } from '@/components/club/PdfWorkspace';
export const Route=createFileRoute('/_authenticated/astrolog/pdf')({head:()=>clubHead('PDF raporu','AstroŞifre Masası’nda kendi yorumlarınızdan PDF raporu hazırlayın.'),component:PdfWorkspace});
