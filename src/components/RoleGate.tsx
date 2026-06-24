import { useState, type ReactNode } from "react";
import { Lock, Wrench, BarChart3, AlertCircle } from "lucide-react";
import { RoleNav } from "@/components/RoleNav";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth, signIn, DEMO_CREDENTIALS, isValidEmail, type Role } from "@/lib/auth";

interface RoleGateProps {
  role: Role;
  children: ReactNode;
}

const ROLE_META: Record<Role, { title: string; subtitle: string; icon: typeof Wrench; accent: string }> = {
  washer: {
    title: "Washer Portal",
    subtitle: "Private workspace for CleanRide service providers.",
    icon: Wrench,
    accent: "from-primary to-teal-deep",
  },
  manager: {
    title: "Manager Console",
    subtitle: "Internal analytics — founders & operations only.",
    icon: BarChart3,
    accent: "from-teal-deep to-foreground",
  },
};

export function RoleGate({ role, children }: RoleGateProps) {
  const { role: current, hydrated } = useAuth();

  // Avoid SSR/client mismatch: render nothing meaningful until hydrated.
  if (!hydrated) {
    return (
      <div className="min-h-screen bg-background">
        <RoleNav />
      </div>
    );
  }

  if (current === role) return <>{children}</>;

  return (
    <div className="min-h-screen bg-background">
      <RoleNav />
      <LoginCard role={role} mismatchedRole={current} />
    </div>
  );
}

function LoginCard({ role, mismatchedRole }: { role: Role; mismatchedRole: Role | null }) {
  const meta = ROLE_META[role];
  const Icon = meta.icon;
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!isValidEmail(email)) {
      setError("Please enter a valid email address.");
      return;
    }
    const result = signIn(role, email, password);
    if (!result.ok) {
      setError(
        result.reason === "invalid-email"
          ? "Please enter a valid email address."
          : "Incorrect email or password.",
      );
    }
  }

  const demo = DEMO_CREDENTIALS[role];

  return (
    <section className="mx-auto flex max-w-5xl flex-col items-center px-4 py-16 sm:px-6 sm:py-24">
      <div className="grid w-full gap-8 md:grid-cols-[1.1fr,1fr]">
        <div className="flex flex-col justify-center gap-4">
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
            <Lock className="h-3 w-3" /> Private area
          </span>
          <div className="flex items-center gap-3">
            <div className={`grid h-12 w-12 place-items-center rounded-xl bg-gradient-to-br ${meta.accent} text-primary-foreground shadow-sm`}>
              <Icon className="h-6 w-6" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold leading-tight sm:text-3xl">{meta.title}</h1>
              <p className="text-sm text-muted-foreground">{meta.subtitle}</p>
            </div>
          </div>
          <p className="text-sm text-muted-foreground">
            This dashboard is restricted. Customers can browse the homepage and book a wash without an account — only
            washers and managers need to sign in to see operational data.
          </p>
          {mismatchedRole && (
            <div className="flex items-start gap-2 rounded-lg border border-border bg-muted/40 p-3 text-xs text-muted-foreground">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>
                You're signed in as <strong className="text-foreground">{mismatchedRole}</strong>. Sign in with a{" "}
                <strong className="text-foreground">{role}</strong> account to view this area.
              </span>
            </div>
          )}
        </div>

        <Card className="p-6 shadow-sm">
          <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="email">Email address</Label>
              <Input
                id="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder={demo.email}
                required
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <Button type="submit" className="w-full">
              Sign in to {meta.title}
            </Button>

            <div className="mt-2 rounded-lg border border-dashed border-border bg-muted/30 p-3 text-xs">
              <p className="mb-1 font-medium text-foreground">Demo credentials</p>
              <p className="text-muted-foreground">
                Email: <code className="rounded bg-background px-1 py-0.5 font-mono">{demo.email}</code>
                <br />
                Password: <code className="rounded bg-background px-1 py-0.5 font-mono">{demo.password}</code>
              </p>
            </div>
          </form>
        </Card>
      </div>
    </section>
  );
}
