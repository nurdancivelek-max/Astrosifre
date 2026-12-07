import { QueryClient, QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, useRef, type ReactNode } from "react";
import { toast } from "sonner";
import { endAccountSession } from "@/lib/auth-session";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { Toaster } from "@/components/ui/sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { MobileNavigation } from "@/components/MobileNavigation";
import { useReferralCapture } from "@/hooks/useReferralCapture";

function NotFoundComponent() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4">
      <div className="max-w-md text-center">
        <h1 className="font-display text-7xl font-bold text-gold">404</h1>
        <h2 className="mt-4 text-xl font-semibold">Bu yıldız haritada yok</h2>
        <p className="mt-2 text-sm text-muted-foreground">Aradığınız sayfa bulunamadı.</p>
        <Link
          to="/"
          className="mt-6 inline-flex rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
        >
          Ana sayfa
        </Link>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold">Sayfa yüklenemedi</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Bir şeyler ters gitti. Yeniden deneyin.
        </p>
        <button
          onClick={() => {
            router.invalidate();
            reset();
          }}
          className="mt-6 inline-flex rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
        >
          Tekrar dene
        </button>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "AstroŞifre" },
      { name: "description", content: "Günlük gökyüzü rehberi ve onaylı danışanlara özel AstroŞifre Kulübü." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700&family=Sora:wght@500;600;700&family=Cinzel:wght@500;600;700&family=Cormorant+Garamond:ital,wght@1,500&display=swap",
      },
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.ico", type: "image/x-icon" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="tr">
      <head>
        <HeadContent />
      </head>
      <body className="font-sans">
        {children}
        <Scripts />
      </body>
    </html>
  );
}

const NAV = [
  { to: "/", label: "Günün Gökyüzü" },
  { to: "/portal", label: "AstroŞifre Danışan Alanı" },
  { to: "/portal/sinastri", label: "Bizden Ne Olur?" },
  { to: "/portal/mesajlar", label: "Danışma Hattı" },
] as const;

function Header() {
  const { user } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-center px-4 py-3 lg:justify-between lg:gap-4">
        <Link
          to="/"
          aria-label="Astrosifre ana sayfa"
          className="flex shrink-0 items-center gap-2.5"
        >
          <svg viewBox="0 0 48 48" className="h-10 w-10 text-primary" aria-hidden="true">
            <circle cx="24" cy="24" r="22" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <circle
              cx="24"
              cy="24"
              r="18.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.6"
              strokeDasharray="1 2.2"
            />
            <ellipse
              cx="24"
              cy="24"
              rx="15"
              ry="6"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.8"
              transform="rotate(-20 24 24)"
            />
            <path
              d="M20 13a11 11 0 1 0 0 22a8.5 8.5 0 1 1 0-22z"
              fill="currentColor"
              opacity="0.85"
            />
            <path
              d="M30 14l1.3 3.7L35 19l-3.7 1.3L30 24l-1.3-3.7L25 19l3.7-1.3z"
              fill="currentColor"
            />
            <circle cx="33" cy="31" r="1" fill="currentColor" />
            <circle cx="14" cy="11" r="0.8" fill="currentColor" />
          </svg>
          <span className="flex flex-col leading-none">
            <span className="font-display text-xl font-bold tracking-[0.12em] text-gold">
              ASTROSIFRE
            </span>
            <span className="mt-1 text-[9px] uppercase tracking-[0.35em] text-muted-foreground">
              Kozmik Rehber
            </span>
          </span>
        </Link>
        <nav aria-label="Ana menü" className="hidden items-center gap-0 text-xs lg:flex">
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              className="shrink-0 rounded-md px-2 py-1.5 text-muted-foreground hover:text-foreground"
              activeProps={{ className: "text-primary" }}
            >
              {n.label}
            </Link>
          ))}
          {user ? (
            <Link
              to="/portal"
              className="hidden rounded-md border border-primary/40 px-3 py-1.5 text-primary lg:inline-flex"
            >
              Hesabım
            </Link>
          ) : (
            <Link
              to="/auth"
              className="hidden rounded-md border border-primary/40 px-3 py-1.5 text-primary lg:inline-flex"
            >
              Giriş
            </Link>
          )}
          {user && <button className="ml-3 text-xs text-muted-foreground" onClick={() => endAccountSession(queryClient, () => supabase.auth.signOut(), () => router.navigate({ to: "/auth", replace: true })).catch(e => toast.error(e.message))}>Çıkış yap</button>}
        </nav>
      </div>
    </header>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const router = useRouter();
  const accountId = useRef<string | null>(null);
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "INITIAL_SESSION") { accountId.current = session?.user.id ?? null; return; }
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      const nextId = session?.user.id ?? null;
      const changed = accountId.current !== nextId;
      accountId.current = nextId;
      // Erase account-bound caches on identity changes, not token refreshes.
      if (changed || event === "SIGNED_OUT") {
        void queryClient.cancelQueries();
        queryClient.clear();
      }
      void router.invalidate();
      if (event !== "SIGNED_OUT") void queryClient.invalidateQueries();
    });
    return () => data.subscription.unsubscribe();
  }, [router, queryClient]);
  useReferralCapture();

  return (
    <QueryClientProvider client={queryClient}>
      <div className="mobile-page min-h-screen">
        <Header />
        <main>
          <Outlet />
        </main>
        <footer className="mt-24 border-t border-border px-4 py-8 text-center text-xs text-muted-foreground">
          <div className="mx-auto max-w-3xl">
            <p className="font-display text-base font-semibold text-foreground">AstroŞifre</p>
            <p className="mt-3 leading-6">Astrolojik yorumlar eğlence ve kişisel keşif amaçlıdır; tıbbi, hukuki veya finansal tavsiye değildir.</p>
            <nav aria-label="Yasal bilgiler" className="mt-4 flex flex-wrap justify-center gap-x-6 gap-y-2">
              <Link to="/kvkk" className="py-2 underline underline-offset-4 hover:text-foreground">KVKK Aydınlatma Metni</Link>
              <Link to="/gizlilik" className="py-2 underline underline-offset-4 hover:text-foreground">Gizlilik Politikası</Link>
              <Link to="/kullanim-kosullari" className="py-2 underline underline-offset-4 hover:text-foreground">Kullanım Koşulları</Link>
            </nav>
            <a href="mailto:astrosifre@gmail.com" className="mt-4 inline-block break-all py-2 text-primary underline underline-offset-4">astrosifre@gmail.com</a>
            <p className="mt-4">© {new Date().getFullYear()} AstroŞifre</p>
          </div>
        </footer>
        <MobileNavigation />
      </div>
      <Toaster />
    </QueryClientProvider>
  );
}
