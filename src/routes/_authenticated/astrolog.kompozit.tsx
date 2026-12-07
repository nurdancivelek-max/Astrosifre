import { createFileRoute } from '@tanstack/react-router';
import { CompositeWorkspace } from '@/components/club/CompositeWorkspace';
import { clubHead } from '@/lib/club-queries';
export const Route=createFileRoute('/_authenticated/astrolog/kompozit')({head:()=>clubHead('Kompozit çalışma masası','Özel kompozit hesaplama ve seçilebilir transit tarihleri.'),component:CompositeWorkspace});
