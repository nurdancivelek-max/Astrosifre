import { Link } from "@tanstack/react-router";
import { Compass, Heart, Home, ScrollText, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";

export function MobileNavigation() {
  const { user } = useAuth();
  const items = [
    { to: "/", label: "AstroŞifre", icon: Home },
    { to: "/portal/sinastri", label: "Bizden Ne Olur?", icon: Heart },
    { to: "/portal/mesajlar", label: "Danışma Hattı", icon: ScrollText },
    { to: user ? "/portal" : "/auth", label: user ? "AstroŞifre Kulübü" : "Giriş", icon: UserRound },
  ] as const;
  return (
    <nav
      aria-label="Alt menü"
      className="mobile-navigation fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/85 backdrop-blur-md lg:hidden"
    >
      <div className="mx-auto flex max-w-lg justify-around gap-1 px-2 pt-2">
        {items.filter(item => user || item.to === "/" || item.to === "/auth").map(({ to, label, icon: Icon }) => (
          <Button
            key={to}
            asChild
            variant="ghost"
            className="h-14 min-w-0 flex-1 flex-col gap-1 px-0 text-muted-foreground"
          >
            <Link
              to={to}
              activeOptions={{ exact: true }}
              activeProps={{ className: "bg-secondary text-foreground" }}
            >
              <Icon aria-hidden="true" className="size-5" />
              <span className="flex h-6 items-center justify-center whitespace-normal text-center text-[11px] font-medium leading-3">
                {label}
              </span>
            </Link>
          </Button>
        ))}
      </div>
    </nav>
  );
}
