import { createFileRoute,Outlet } from '@tanstack/react-router';
import { clubHead } from '@/lib/club-queries';
export const Route=createFileRoute('/_authenticated/astrolog/mesajlar')({head:()=>clubHead('Mesaj kutusu','Danışan görüşmeleri ve kişisel harita önizlemeleri.'),component:()=> <Outlet/>});
