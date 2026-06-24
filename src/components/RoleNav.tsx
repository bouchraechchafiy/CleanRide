import { Link, useRouterState } from "@tanstack/react-router";
import { Sparkles, User, Wrench, BarChart3, Lock, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth, signOut, type Role } from "@/lib/auth";

const links = [
  { to: "/", label: "Home", icon: Sparkles, private: null as Role | null },
  { to: "/book", label: "Customer", icon: User, private: null as Role | null },
  { to: "/washer", label: "Washer", icon: Wrench, private: "washer" as Role | null },
  { to: "/manager", label: "Manager", icon: BarChart3, private: "manager" as Role | null },
] as const;

export function RoleNav() {
  const pathname = useRouterState({ select: s => s.location.pathname });
  const { role, hydrated } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2 font-display text-lg font-bold">
          <div className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-primary to-teal-deep text-primary-foreground shadow-sm">
            <Sparkles className="h-4 w-4" />
          </div>
          <span>
            Clean<span className="text-primary">Ride</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 rounded-full border border-border bg-card/60 p-1 md:flex">
          {links.map(l => {
            const active = l.to === "/" ? pathname === "/" : pathname.startsWith(l.to);
            const Icon = l.icon;
            const locked = hydrated && l.private !== null && role !== l.private;
            return (
              <Link
                key={l.to}
                to={l.to}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition-all",
                  active
                    ? "bg-foreground text-background shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                {l.label}
                {locked && <Lock className="h-3 w-3 opacity-60" />}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {hydrated && role ? (
            <>
              <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium capitalize text-primary">
                {role} session
              </span>
              <button
                onClick={signOut}
                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                <LogOut className="h-3 w-3" />
                Sign out
              </button>
            </>
          ) : (
            <span className="rounded-full bg-sand px-2.5 py-1 text-xs font-medium text-sand-foreground">
              🇲🇦 Maroc
            </span>
          )}
        </div>

        {/* Mobile pills */}
        <nav className="flex items-center gap-1 md:hidden">
          {links.map(l => {
            const active = l.to === "/" ? pathname === "/" : pathname.startsWith(l.to);
            const Icon = l.icon;
            const locked = hydrated && l.private !== null && role !== l.private;
            return (
              <Link
                key={l.to}
                to={l.to}
                className={cn(
                  "relative grid h-9 w-9 place-items-center rounded-full",
                  active ? "bg-foreground text-background" : "text-muted-foreground"
                )}
                aria-label={l.label}
              >
                <Icon className="h-4 w-4" />
                {locked && (
                  <Lock className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-background p-px text-muted-foreground" />
                )}
              </Link>
            );
          })}
          {hydrated && role && (
            <button
              onClick={signOut}
              aria-label="Sign out"
              className="ml-1 grid h-9 w-9 place-items-center rounded-full border border-border text-muted-foreground"
            >
              <LogOut className="h-4 w-4" />
            </button>
          )}
        </nav>
      </div>
    </header>
  );
}
