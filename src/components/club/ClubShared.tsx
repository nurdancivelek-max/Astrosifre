import { Link, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { LockKeyhole, Check, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
export function ClubError({reset}:ErrorComponentProps){const router=useRouter();return <div className="p-8"><h1 className="font-display text-xl">Bilgiler yüklenemedi</h1><p className="my-3 text-muted-foreground">Bağlantınızı kontrol edip yeniden deneyin.</p><Button onClick={()=>{router.invalidate();reset();}}>Yeniden dene</Button></div>;}
export function ClubMissing(){return <p className="p-8">AstroŞifre Kulübü bulunamadı.</p>;}
export function VipLock({title="AstroŞifre Kulübü davetli üyelerine özel",children}:{title?:string;children?:React.ReactNode}){return <div className="rounded-2xl border border-primary/30 bg-card p-7"><LockKeyhole className="size-7 text-primary"/><h2 className="mt-4 font-display text-xl">{title}</h2>{children}<p className="mt-3 text-sm leading-6 text-muted-foreground">Kulüp davetle üye alır. E-posta hesabı tek başına özel erişim sağlamaz. Kayıt ve ön kayıt herkese kapalıdır; erişimi yalnızca AstroŞifre yönetir.</p><Button asChild variant="outline" className="mt-5"><a href="mailto:astrosifre@gmail.com">Bana yazın</a></Button></div>;}
