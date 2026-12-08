import { createFileRoute, Link } from '@tanstack/react-router';
import { useSuspenseQuery, useQueryClient } from '@tanstack/react-query';
import { clubQuery, publicClubHead } from '@/lib/club-queries';
import { activeVip } from '@/lib/club-rules';
import { VipLock } from '@/components/club/ClubShared';
import { MessageThread } from '@/components/club/MessageThread';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';

export const Route = createFileRoute('/portal/mesajlar')({ head: () => publicClubHead('AstroŞifre Danışma Hattı', 'Onaylı danışanlar için AstroŞifre ile özel yazışma alanı.'), component: MessagesAccess });
function MessagesAccess() {
  const { user, loading } = useAuth();
  if (loading) return <p className="text-sm text-muted-foreground">Sayfa açılıyor…</p>;
  return user ? <Messages /> : <section className="max-w-2xl rounded-2xl border border-border bg-card/60 p-6 sm:p-8"><h2 className="font-display text-2xl">AstroŞifre Danışma Hattı</h2><p className="mt-3 text-sm leading-6 text-muted-foreground">Özel yazışmalar yalnız giriş yapan onaylı danışana ve AstroŞifre’ye görünür.</p><Button asChild className="mt-5"><Link to="/auth">E-posta ile giriş</Link></Button></section>;
}
function Messages() {
  const { data } = useSuspenseQuery(clubQuery()), qc = useQueryClient(), vip = activeVip(data.membership);
  return <div><div className="mb-6 grid grid-cols-[minmax(0,1fr)_auto] gap-3"><h2 className="font-display text-2xl">AstroŞifre Danışma Hattı</h2><Button variant="outline" onClick={() => qc.invalidateQueries({ queryKey: ['club'] })}>Yenile</Button></div>{!vip && <div className="mb-6"><VipLock title="Özel mesajlaşma onaylı danışanlara açık" /></div>}{vip && <MessageThread key={data.profile.id} userId={data.profile.id} messages={data.messages} />}</div>;
}
