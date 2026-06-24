import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Clock, MapPin, ShieldCheck, Sparkles, Star, Wallet, CheckCircle2, Car } from "lucide-react";
import { RoleNav } from "@/components/RoleNav";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SERVICES, CITIES, getKPIs } from "@/lib/mock-data";
import { formatMAD, formatNumber } from "@/lib/format";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "CleanRide — On-Demand Mobile Car Wash in Morocco" },
      { name: "description", content: "Book a verified mobile car wash to your home or office. Transparent MAD pricing across Casablanca, Rabat, Marrakech, Tangier and Fes." },
      { property: "og:title", content: "CleanRide — On-Demand Mobile Car Wash" },
      { property: "og:description", content: "Verified washers come to you. Track bookings, rate service, and skip the queue." },
    ],
  }),
  component: Landing,
});

function Landing() {
  const k = getKPIs();
  return (
    <div className="min-h-screen bg-background">
      <RoleNav />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-grid opacity-60" />
        <div className="absolute -left-32 top-20 h-96 w-96 rounded-full bg-primary/20 blur-3xl" />
        <div className="absolute -right-32 top-40 h-96 w-96 rounded-full bg-accent/30 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 pb-20 pt-16 sm:px-6 sm:pt-24">
          <div className="grid items-center gap-12 lg:grid-cols-[1.1fr_0.9fr]">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                <Sparkles className="h-3 w-3" /> On-demand · Morocco
              </span>
              <h1 className="mt-5 font-display text-5xl font-bold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
                Clean<span className="text-gradient-teal">Ride</span>
              </h1>
              <p className="mt-5 max-w-xl text-lg text-muted-foreground sm:text-xl">
                On-demand mobile car wash booking and revenue analytics platform. A verified washer comes to your door — no queues, no driving, transparent MAD pricing.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild size="lg" className="h-12 rounded-full px-6 text-base shadow-lg shadow-primary/20">
                  <Link to="/book">
                    Book a Wash <ArrowRight className="ml-1 h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="h-12 rounded-full px-6 text-base">
                  <Link to="/washer">Washer Portal</Link>
                </Button>
                <Button asChild size="lg" variant="ghost" className="h-12 rounded-full px-6 text-base">
                  <Link to="/manager">
                    Manager Dashboard <ArrowRight className="ml-1 h-4 w-4" />
                  </Link>
                </Button>
              </div>

              <div className="mt-10 flex flex-wrap gap-6 text-sm">
                <Stat label="Bookings" value={formatNumber(k.totalBookings)} />
                <Stat label="Active washers" value={formatNumber(k.activeWashers)} />
                <Stat label="Avg rating" value={`${k.avgRating.toFixed(2)} ★`} />
                <Stat label="Cities" value={CITIES.length.toString()} />
              </div>
            </div>

            <HeroCard />
          </div>
        </div>
      </section>

      {/* Problem / Solution */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <div className="grid gap-6 md:grid-cols-2">
          <Card className="border-destructive/20 bg-destructive/[0.03] p-8">
            <div className="mb-3 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-destructive">
              <span className="h-1.5 w-1.5 rounded-full bg-destructive" /> The Problem
            </div>
            <h2 className="font-display text-2xl font-bold">Car washes waste your day</h2>
            <p className="mt-3 text-muted-foreground">
              Busy professionals lose hours every month driving to crowded car wash centers and waiting in queues. The traditional model wasn't built for people whose time is the most expensive thing they own.
            </p>
            <ul className="mt-5 space-y-2 text-sm text-muted-foreground">
              {["30–60 minutes lost per wash", "Unpredictable queues on weekends", "No service guarantees", "Cash only, no transparency"].map(t => (
                <li key={t} className="flex items-center gap-2">
                  <span className="h-1 w-1 rounded-full bg-destructive" /> {t}
                </li>
              ))}
            </ul>
          </Card>

          <Card className="border-primary/30 bg-primary/[0.04] p-8">
            <div className="mb-3 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" /> Our Solution
            </div>
            <h2 className="font-display text-2xl font-bold">A verified washer at your door</h2>
            <p className="mt-3 text-muted-foreground">
              CleanRide connects you with rated, independent washers. Pick a service, set your address, choose a time — your car gets cleaned where it's parked, while you keep working or relaxing.
            </p>
            <ul className="mt-5 grid grid-cols-2 gap-3 text-sm">
              {[
                { icon: Clock, label: "Save 45 min" },
                { icon: ShieldCheck, label: "Verified washers" },
                { icon: Wallet, label: "Fixed MAD pricing" },
                { icon: Star, label: "Rate every wash" },
              ].map(b => (
                <li key={b.label} className="flex items-center gap-2 rounded-lg bg-card p-3">
                  <b.icon className="h-4 w-4 text-primary" />
                  <span className="font-medium">{b.label}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </section>

      {/* Services */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <h2 className="font-display text-3xl font-bold">Services & pricing</h2>
            <p className="mt-1 text-muted-foreground">Transparent, fixed prices in MAD. No surprises.</p>
          </div>
          <Button asChild variant="ghost" className="hidden sm:inline-flex">
            <Link to="/book">Book now <ArrowRight className="ml-1 h-4 w-4" /></Link>
          </Button>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SERVICES.map((s, i) => (
            <Card key={s.name} className="group relative overflow-hidden p-6 transition-all hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/10">
              {i === 3 && (
                <span className="absolute right-4 top-4 rounded-full bg-accent px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-sand-foreground">
                  Best value
                </span>
              )}
              <div className="grid h-10 w-10 place-items-center rounded-lg bg-primary/10 text-primary">
                <Car className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-display text-lg font-bold">{s.name}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{s.description}</p>
              <div className="mt-5 flex items-end justify-between">
                <span className="font-display text-3xl font-bold text-primary">{formatMAD(s.price)}</span>
                <span className="text-xs text-muted-foreground">~{s.duration} min</span>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <h2 className="text-center font-display text-3xl font-bold">How it works</h2>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {[
            { n: "01", t: "Pick service & place", d: "Choose Basic, Premium, Interior or Full. Set your home or office address." },
            { n: "02", t: "Verified washer accepts", d: "A nearby rated washer accepts your job and shows up at your chosen time." },
            { n: "03", t: "Clean, pay, rate", d: "Watch your car get cleaned. Pay in MAD, rate the washer. Done." },
          ].map(s => (
            <Card key={s.n} className="p-8">
              <span className="font-display text-5xl font-bold text-primary/20">{s.n}</span>
              <h3 className="mt-3 font-display text-xl font-bold">{s.t}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{s.d}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-24 sm:px-6">
        <Card className="relative overflow-hidden bg-gradient-to-br from-teal-deep via-primary to-primary p-12 text-primary-foreground">
          <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-accent/30 blur-3xl" />
          <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div>
              <h2 className="font-display text-3xl font-bold sm:text-4xl">Ready for a cleaner car?</h2>
              <p className="mt-2 max-w-lg opacity-90">Book in under a minute. We'll send a rated washer to your location today.</p>
            </div>
            <Button asChild size="lg" variant="secondary" className="h-12 rounded-full px-6">
              <Link to="/book">Book a Wash <ArrowRight className="ml-1 h-4 w-4" /></Link>
            </Button>
          </div>
        </Card>
      </section>

      <footer className="border-t border-border/60 py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 text-sm text-muted-foreground sm:flex-row sm:px-6">
          <span>© {new Date().getFullYear()} CleanRide. Built with ♥ in Morocco.</span>
          <span>Commission: 10 MAD per booking · Mock demo</span>
        </div>
      </footer>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="font-display text-2xl font-bold">{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  );
}

function HeroCard() {
  return (
    <div className="relative">
      <div className="absolute inset-0 -z-10 rounded-3xl bg-gradient-to-br from-primary/20 to-accent/20 blur-2xl" />
      <Card className="relative overflow-hidden border-border/60 p-6 shadow-2xl shadow-primary/10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-full bg-primary/10">
              <Car className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Booking #B10342</p>
              <p className="font-display font-semibold">Premium Wash</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-success/15 px-2.5 py-1 text-xs font-medium text-success">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-success" /> In Progress
          </span>
        </div>

        <div className="mt-5 space-y-3 text-sm">
          <Row icon={MapPin} label="14 Av. Hassan II, Casablanca" />
          <Row icon={Clock} label="Today, 10:30 — ETA 15 min" />
          <Row icon={Wallet} label="80 MAD · Paid on completion" />
        </div>

        <div className="mt-5 rounded-xl border border-border/60 bg-muted/40 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-primary to-teal-deep text-primary-foreground font-display text-sm font-bold">
                YE
              </div>
              <div>
                <p className="text-sm font-semibold">Youssef El Amrani</p>
                <p className="text-xs text-muted-foreground">4.9 ★ · 142 jobs</p>
              </div>
            </div>
            <CheckCircle2 className="h-5 w-5 text-success" />
          </div>
        </div>

        <div className="mt-4 grid grid-cols-4 gap-1.5">
          {["Pending", "Accepted", "In Progress", "Completed"].map((s, i) => (
            <div key={s} className="text-center">
              <div className={`h-1.5 rounded-full ${i <= 2 ? "bg-primary" : "bg-muted"}`} />
              <p className="mt-1.5 text-[10px] text-muted-foreground">{s}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function Row({ icon: Icon, label }: { icon: React.ComponentType<{ className?: string }>; label: string }) {
  return (
    <div className="flex items-center gap-2 text-muted-foreground">
      <Icon className="h-4 w-4 text-primary" />
      <span>{label}</span>
    </div>
  );
}
