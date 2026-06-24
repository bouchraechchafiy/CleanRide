import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { RoleNav } from "@/components/RoleNav";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { KpiCard } from "@/components/KpiCard";
import { BOOKINGS, WASHERS, CUSTOMERS, COMMISSION_RATE, washerEarnings, getTopWashers } from "@/lib/mock-data";
import { formatMAD } from "@/lib/format";
import { MapPin, Star, Briefcase, Wallet, TrendingUp, CheckCircle2, X, Trophy } from "lucide-react";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { toast } from "sonner";

import { RoleGate } from "@/components/RoleGate";

export const Route = createFileRoute("/washer")({
  head: () => ({
    meta: [
      { title: "Washer Portal — CleanRide" },
      { name: "description", content: "Job feed, earnings, and performance for CleanRide washers." },
    ],
  }),
  component: WasherPortalGated,
});

function WasherPortalGated() {
  return (
    <RoleGate role="washer">
      <WasherPortal />
    </RoleGate>
  );
}

function WasherPortal() {
  // Stable mock "current washer" — pick a top earner
  const top = useMemo(() => getTopWashers(1)[0], []);
  const washer = top;
  const earnings = useMemo(() => washerEarnings(washer.id), [washer.id]);

  const myJobs = useMemo(() => BOOKINGS.filter(b => b.washerId === washer.id), [washer.id]);
  const completedJobs = myJobs.filter(b => b.status === "Completed");
  const availableJobs = useMemo(() => BOOKINGS.filter(b => b.status === "Pending").slice(0, 8), []);

  const leaderboard = useMemo(() => getTopWashers(8), []);
  const myRank = leaderboard.findIndex(w => w.id === washer.id) + 1;

  // Earnings history (last 14 days)
  const earningsHistory = useMemo(() => {
    const out: { day: string; earned: number }[] = [];
    const now = Date.now();
    for (let i = 13; i >= 0; i--) {
      const dayStart = now - i * 24 * 3600 * 1000;
      const dayEnd = dayStart + 24 * 3600 * 1000;
      const earned = completedJobs
        .filter(b => b.date.getTime() >= dayStart && b.date.getTime() < dayEnd)
        .reduce((s, b) => s + b.price * (1 - COMMISSION_RATE), 0);
      const d = new Date(dayStart);
      out.push({ day: d.toLocaleDateString("en", { weekday: "short" }).slice(0, 2), earned });
    }
    return out;
  }, [completedJobs]);

  return (
    <div className="min-h-screen bg-background">
      <RoleNav />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {/* Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-primary to-teal-deep font-display text-lg font-bold text-primary-foreground shadow-lg shadow-primary/20">
              {washer.name.split(" ").map(p => p[0]).slice(0, 2).join("")}
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Welcome,</p>
              <h1 className="font-display text-2xl font-bold sm:text-3xl">{washer.name}</h1>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {washer.badges.map(b => <Badge key={b} variant="secondary" className="text-[10px]">{b}</Badge>)}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-warning/30 bg-warning/10 px-4 py-2">
            <Trophy className="h-4 w-4 text-warning" />
            <span className="text-sm font-semibold">Rank #{myRank} this month</span>
          </div>
        </div>

        {/* KPIs */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <KpiCard label="Earned today" value={earnings.today} format={v => formatMAD(v)} icon={<Wallet className="h-4 w-4" />} accent="success" />
          <KpiCard label="This week" value={earnings.week} format={v => formatMAD(v)} icon={<TrendingUp className="h-4 w-4" />} accent="teal" />
          <KpiCard label="This month" value={earnings.month} format={v => formatMAD(v)} icon={<Wallet className="h-4 w-4" />} accent="sand" />
          <KpiCard label="Rating" value={washer.avgRating} format={v => `${v.toFixed(2)} ★`} icon={<Star className="h-4 w-4" />} accent="warning" decimals={2} />
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <Tabs defaultValue="available">
            <TabsList>
              <TabsTrigger value="available">Available jobs <Badge variant="secondary" className="ml-1.5">{availableJobs.length}</Badge></TabsTrigger>
              <TabsTrigger value="completed">My completed</TabsTrigger>
            </TabsList>

            <TabsContent value="available" className="mt-4 space-y-3">
              {availableJobs.map(b => {
                const customer = CUSTOMERS.find(c => c.id === b.customerId);
                const fee = b.price * COMMISSION_RATE;
                const payout = b.price - fee;
                return (
                  <Card key={b.id} className="p-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <p className="font-display font-semibold">{b.service}</p>
                          <Badge variant="outline" className="text-[10px]">{b.carType}</Badge>
                        </div>
                        <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
                          <MapPin className="h-3.5 w-3.5" /> {b.address}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Customer: {customer?.name} · {b.date.toLocaleString("en", { dateStyle: "medium", timeStyle: "short" })}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-display text-2xl font-bold text-primary">{formatMAD(payout)}</p>
                        <p className="text-[10px] text-muted-foreground">{formatMAD(b.price)} − {(COMMISSION_RATE * 100).toFixed(0)}% fee ({formatMAD(fee)})</p>
                      </div>
                    </div>
                    <div className="mt-3 flex justify-end gap-2">
                      <Button size="sm" variant="outline" onClick={() => toast.info("Job declined")}>
                        <X className="mr-1 h-3.5 w-3.5" /> Decline
                      </Button>
                      <Button size="sm" onClick={() => toast.success(`Job ${b.id} accepted!`)}>
                        <CheckCircle2 className="mr-1 h-3.5 w-3.5" /> Accept
                      </Button>
                    </div>
                  </Card>
                );
              })}
            </TabsContent>

            <TabsContent value="completed" className="mt-4">
              <Card className="overflow-hidden">
                <div className="divide-y divide-border">
                  {completedJobs.slice(0, 12).map(b => (
                    <div key={b.id} className="flex items-center gap-3 p-4">
                      <div className="grid h-9 w-9 place-items-center rounded-lg bg-success/15 text-success">
                        <CheckCircle2 className="h-4 w-4" />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium">{b.service}</p>
                        <p className="text-xs text-muted-foreground">{b.date.toLocaleDateString()} · {b.city}</p>
                      </div>
                      {b.rating && (
                        <span className="inline-flex items-center gap-1 text-sm text-warning">
                          {b.rating.toFixed(1)} <Star className="h-3.5 w-3.5 fill-warning" />
                        </span>
                      )}
                      <span className="font-mono text-sm font-semibold text-success">+{formatMAD(b.price * (1 - COMMISSION_RATE))}</span>
                    </div>
                  ))}
                </div>
              </Card>
            </TabsContent>
          </Tabs>

          <div className="space-y-6">
            {/* Earnings chart */}
            <Card className="p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Earnings · last 14 days</p>
              <div className="mt-3 h-44">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={earningsHistory}>
                    <defs>
                      <linearGradient id="earnings" x1="0" x2="0" y1="0" y2="1">
                        <stop offset="0%" stopColor="var(--color-primary)" stopOpacity={0.4} />
                        <stop offset="100%" stopColor="var(--color-primary)" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                    <XAxis dataKey="day" tick={{ fontSize: 11 }} stroke="var(--color-muted-foreground)" />
                    <YAxis tick={{ fontSize: 11 }} stroke="var(--color-muted-foreground)" />
                    <Tooltip contentStyle={{ background: "var(--color-card)", border: "1px solid var(--color-border)", borderRadius: 8, fontSize: 12 }} formatter={(v: number) => formatMAD(v)} />
                    <Area type="monotone" dataKey="earned" stroke="var(--color-primary)" strokeWidth={2} fill="url(#earnings)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Card>

            {/* Performance */}
            <Card className="p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Performance</p>
              <div className="mt-4 space-y-4">
                <Metric label="Completion rate" value={94} suffix="%" />
                <Metric label="On-time arrival" value={88} suffix="%" />
                <Metric label="Customer satisfaction" value={Math.round(washer.avgRating * 20)} suffix="%" />
              </div>
              <div className="mt-5 rounded-lg bg-sand p-3 text-xs text-sand-foreground">
                <strong>💡 Tip:</strong> Accept jobs within 2 minutes to boost your ranking by ~12%.
              </div>
            </Card>

            {/* Leaderboard */}
            <Card className="p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Top washers this month</p>
                <Briefcase className="h-3.5 w-3.5 text-muted-foreground" />
              </div>
              <div className="mt-3 space-y-1.5">
                {leaderboard.map((w, i) => (
                  <div key={w.id} className={`flex items-center gap-3 rounded-lg p-2 ${w.id === washer.id ? "bg-primary/10" : ""}`}>
                    <span className={`grid h-6 w-6 place-items-center rounded-full text-xs font-bold ${
                      i === 0 ? "bg-warning text-background"
                      : i === 1 ? "bg-muted-foreground/30"
                      : i === 2 ? "bg-accent text-sand-foreground"
                      : "bg-muted text-muted-foreground"
                    }`}>{i + 1}</span>
                    <span className="flex-1 truncate text-sm font-medium">{w.name}</span>
                    <span className="font-mono text-xs text-muted-foreground">{formatMAD(w.earned, { compact: true })}</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}

function Metric({ label, value, suffix }: { label: string; value: number; suffix: string }) {
  return (
    <div>
      <div className="mb-1.5 flex justify-between text-sm">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-semibold">{value}{suffix}</span>
      </div>
      <Progress value={value} className="h-2" />
    </div>
  );
}
