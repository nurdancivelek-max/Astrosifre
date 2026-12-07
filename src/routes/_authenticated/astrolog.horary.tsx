import { createFileRoute } from '@tanstack/react-router';
import { HoraryWorkspace } from '@/components/club/HoraryWorkspace';
import { clubHead } from '@/lib/club-queries';
export const Route=createFileRoute('/_authenticated/astrolog/horary')({head:()=>clubHead('Horary çalışma masası','Yalnızca AstroŞifre Ekibi için soru astrolojisi.'),component:HoraryWorkspace});
