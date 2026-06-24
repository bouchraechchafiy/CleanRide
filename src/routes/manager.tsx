import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import { RoleNav } from "@/components/RoleNav";
import { KpiCard } from "@/components/KpiCard";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  getKPIs, getRevenueByMonth, getBookingsByCity, getServiceMix,
  getPeakHourHeatmap, getBookingFunnel, getTopWashers, getForecast,
  getServicePerformance, getBreakEven,
  BOOKINGS, OPERATING_COSTS, COMMISSION_RATE, CAC_MAD, LTV_MAD, FIXED_MONTHLY_COSTS,
} from "@/lib/mock-data";
import { formatMAD, formatNumber, formatPercent } from "@/lib/format";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Legend,
  LineChart, Line, AreaChart, Area, PieChart, Pie, Cell, ComposedChart, ReferenceLine,
} from "recharts";
import {
  ShoppingCart, Wallet, Percent, Users, UserCheck, Star, TrendingUp,
  DollarSign, Target, Activity, Briefcase, Coins, ArrowUpRight, CheckCircle2,
} from "lucide-react";

import { RoleGate } from "@/components/RoleGate";

export const Route = createFileRoute("/manager")({
  head: () => ({
    meta: [
      { title: "Manager Dashboard — CleanRide" },
      { name: "description", content: "Marketplace KPIs, unit economics, break-even and forecast for CleanRide founders." },
    ],
  }),
  component: ManagerDashboardGated,
});

function ManagerDashboardGated() {
  return (
    <RoleGate role="manager">
      <ManagerDashboard />
    </RoleGate>
  );
}

const CHART_COLORS = ["var(--color-chart-1)", "var(--color-chart-2)", "var(--color-chart-3)", "var(--color-chart-4)", "var(--color-chart-5)"];
const TOOLTIP_STYLE = {
  background: "var(--color-card)",
  border: "1px solid var(--color-border)",
  borderRadius: 8,
  fontSize: 12,
};

function ManagerDashboard() {
  const k = useMemo(() => getKPIs(), []);
  const monthly = useMemo(() => getRevenueByMonth(), []);
  const cityData = useMemo(() => getBookingsByCity(), []);
  const serviceMix = useMemo(() => getServiceMix(), []);
  const heatmap = useMemo(() => getPeakHourHeatmap(), []);
  const funnel = useMemo(() => getBookingFunnel(), []);
  const top = useMemo(() => getTopWashers(6), []);
  const forecast = useMemo(() => getForecast(), []);
  const servicePerf = useMemo(() => getServicePerformance(), []);
  const breakEven = useMemo(() => getBreakEven(), []);

  return (
    <div className="min-h-screen bg-background">
      <RoleNav />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <header className="mb-8 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-sm text-muted-foreground">Founder view · last 6 months · marketplace economics</p>
            <h1 className="font-display text-3xl font-bold sm:text-4xl">Manager Dashboard</h1>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-success/30 bg-success/10 px-4 py-2 text-sm">
            <span className="h-2 w-2 animate-pulse rounded-full bg-success" />
            <span className="font-medium text-success">Profitable · {(COMMISSION_RATE * 100).toFixed(0)}% take rate</span>
          </div>
        </header>

        {/* KPIs */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <KpiCard label="GTV (Gross Transaction Value)" value={k.gtv} format={v => formatMAD(v, { compact: true })} icon={<DollarSign className="h-4 w-4" />} accent="sand" hint={`${formatNumber(k.totalBookings)} bookings`} />
          <KpiCard label="Platform Revenue" value={k.commission} format={v => formatMAD(v, { compact: true })} icon={<Coins className="h-4 w-4" />} accent="teal" hint={`${(COMMISSION_RATE * 100).toFixed(0)}% commission`} />
          <KpiCard label="Net Profit" value={k.netProfit} format={v => formatMAD(v, { compact: true })} icon={<TrendingUp className="h-4 w-4" />} accent="success" hint={`after ${formatMAD(k.opCosts)} costs`} />
          <KpiCard label="Profit Margin" value={k.profitMargin} format={v => `${v.toFixed(0)}%`} icon={<Percent className="h-4 w-4" />} accent="success" decimals={0} />
          <KpiCard label="Active Customers" value={k.activeCustomers} format={formatNumber} icon={<Users className="h-4 w-4" />} accent="sand" />
          <KpiCard label="Active Washers" value={k.activeWashers} format={formatNumber} icon={<UserCheck className="h-4 w-4" />} accent="teal" />
          <KpiCard label="Average Order Value" value={k.aov} format={v => formatMAD(v)} icon={<Target className="h-4 w-4" />} accent="teal" />
          <KpiCard label="Customer Rating" value={k.avgRating} format={v => `${v.toFixed(2)} ★`} icon={<Star className="h-4 w-4" />} accent="warning" decimals={2} />
          <KpiCard label="Monthly Growth" value={k.growth} format={v => `${v >= 0 ? "+" : ""}${v.toFixed(1)}%`} icon={<Activity className="h-4 w-4" />} accent={k.growth >= 0 ? "success" : "destructive"} delta={k.growth} decimals={1} />
          <KpiCard label="Total Bookings" value={k.totalBookings} format={formatNumber} icon={<ShoppingCart className="h-4 w-4" />} accent="teal" />
          <KpiCard label="Completion Rate" value={k.completionRate} format={v => formatPercent(v, 1)} icon={<CheckCircle2 className="h-4 w-4" />} accent="success" decimals={1} />
          <KpiCard label="Washer Payouts" value={k.payouts} format={v => formatMAD(v, { compact: true })} icon={<Wallet className="h-4 w-4" />} accent="sand" hint="90% to washers" />
        </div>

        <Tabs defaultValue="financial" className="mt-10">
          <TabsList className="mb-6">
            <TabsTrigger value="financial">Finance</TabsTrigger>
            <TabsTrigger value="operations">Operations</TabsTrigger>
          </TabsList>

          <TabsContent value="financial" className="space-y-6">
            <FinancialTab monthly={monthly} kpis={k} servicePerf={servicePerf} breakEven={breakEven} forecast={forecast} />
          </TabsContent>

          <TabsContent value="operations" className="space-y-6">
            <OperationsTab cityData={cityData} serviceMix={serviceMix} heatmap={heatmap} funnel={funnel} top={top} />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

function FinancialTab({
  monthly, kpis, servicePerf, breakEven, forecast,
}: {
  monthly: ReturnType<typeof getRevenueByMonth>;
  kpis: ReturnType<typeof getKPIs>;
  servicePerf: ReturnType<typeof getServicePerformance>;
  breakEven: ReturnType<typeof getBreakEven>;
  forecast: ReturnType<typeof getForecast>;
}) {
  const ltvCacRatio = LTV_MAD / CAC_MAD;

  // Combined historical + forecast for revenue line
  const combined = [
    ...monthly.map(m => ({ month: m.month, actual: Math.round(m.commission), forecast: null as number | null, low: null as number | null, high: null as number | null })),
    ...forecast.map(f => ({ month: f.month, actual: null, forecast: f.commission, low: f.low, high: f.high })),
  ];

  return (
    <>
      {/* Revenue vs Costs Trend */}
      <Card className="p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-bold">Revenue vs Costs — last 6 months</h3>
            <p className="text-xs text-muted-foreground">Platform revenue (commission) against monthly operating costs</p>
          </div>
          <div className="flex flex-wrap gap-4 text-xs">
            <LegendDot color="var(--color-chart-1)" label="Platform Revenue" />
            <LegendDot color="var(--color-chart-5)" label="Operating Costs" />
            <LegendDot color="var(--color-chart-4)" label="Net Profit" />
          </div>
        </div>
        <div className="mt-4 h-72">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={monthly}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} stroke="var(--color-muted-foreground)" />
              <YAxis tick={{ fontSize: 11 }} stroke="var(--color-muted-foreground)" tickFormatter={v => `${v}`} />
              <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v: number) => formatMAD(v)} />
              <Bar dataKey="opCosts" fill="var(--color-chart-5)" name="Operating Costs" opacity={0.55} radius={[6, 6, 0, 0]} />
              <Bar dataKey="commission" fill="var(--color-chart-1)" name="Platform Revenue" radius={[6, 6, 0, 0]} />
              <Line type="monotone" dataKey="netProfit" stroke="var(--color-chart-4)" strokeWidth={2.5} name="Net Profit" dot />
              <ReferenceLine y={0} stroke="var(--color-muted-foreground)" strokeDasharray="2 2" />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Service Performance Table */}
      <Card className="p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-bold">Service Performance</h3>
            <p className="text-xs text-muted-foreground">Marketplace contribution by service line</p>
          </div>
          <Badge variant="secondary" className="font-mono">10% take rate</Badge>
        </div>
        <div className="mt-4 overflow-hidden rounded-lg border">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-3 py-2 text-left">Service</th>
                <th className="px-3 py-2 text-right">Price</th>
                <th className="px-3 py-2 text-right">Bookings</th>
                <th className="px-3 py-2 text-right">GTV</th>
                <th className="px-3 py-2 text-right">Platform Revenue</th>
                <th className="px-3 py-2 text-right">Washer Payout</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {servicePerf.map((s) => (
                <tr key={s.service} className="hover:bg-muted/30">
                  <td className="px-3 py-2 font-medium">{s.service}</td>
                  <td className="px-3 py-2 text-right font-mono text-muted-foreground">{formatMAD(s.price)}</td>
                  <td className="px-3 py-2 text-right font-mono">{formatNumber(s.bookings)}</td>
                  <td className="px-3 py-2 text-right font-mono font-semibold">{formatMAD(s.revenue)}</td>
                  <td className="px-3 py-2 text-right font-mono font-semibold text-primary">{formatMAD(s.commission)}</td>
                  <td className="px-3 py-2 text-right font-mono text-muted-foreground">{formatMAD(s.payout)}</td>
                </tr>
              ))}
              <tr className="bg-muted/40 font-semibold">
                <td className="px-3 py-2">Total</td>
                <td className="px-3 py-2 text-right text-muted-foreground">—</td>
                <td className="px-3 py-2 text-right font-mono">{formatNumber(servicePerf.reduce((s, r) => s + r.bookings, 0))}</td>
                <td className="px-3 py-2 text-right font-mono">{formatMAD(servicePerf.reduce((s, r) => s + r.revenue, 0))}</td>
                <td className="px-3 py-2 text-right font-mono text-primary">{formatMAD(servicePerf.reduce((s, r) => s + r.commission, 0))}</td>
                <td className="px-3 py-2 text-right font-mono text-muted-foreground">{formatMAD(servicePerf.reduce((s, r) => s + r.payout, 0))}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </Card>

      {/* Break-even + Unit Economics + Cost breakdown */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Break-even Analysis</p>
            {breakEven.isProfit ? (
              <Badge className="bg-success/15 text-success hover:bg-success/15">Profitable</Badge>
            ) : (
              <Badge variant="destructive">Below break-even</Badge>
            )}
          </div>
          <p className="mt-3 font-display text-3xl font-bold">{formatNumber(breakEven.breakEvenBookings)}<span className="ml-1 text-base font-normal text-muted-foreground">bookings/mo</span></p>
          <p className="mt-1 text-xs text-muted-foreground">required to cover {formatMAD(1500)} monthly operating costs</p>
          <div className="mt-4 space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Current bookings (6mo)</span>
              <span className="font-mono font-semibold">{formatNumber(breakEven.currentMonthlyBookings)}</span>
            </div>
            <div className="h-2 rounded-full bg-muted overflow-hidden">
              <div className="h-2 rounded-full bg-gradient-to-r from-success to-primary" style={{ width: `${Math.min(100, (breakEven.breakEvenBookings / breakEven.currentMonthlyBookings) * 100)}%` }} />
            </div>
            <p className="text-xs text-success font-medium">
              <ArrowUpRight className="inline h-3 w-3" /> Well above break-even threshold
            </p>
          </div>
        </Card>

        <Card className="p-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Unit Economics</p>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <div className="rounded-lg border border-border p-3">
              <p className="text-[10px] uppercase text-muted-foreground">CAC</p>
              <p className="font-display text-xl font-bold">{formatMAD(CAC_MAD)}</p>
            </div>
            <div className="rounded-lg border border-border p-3">
              <p className="text-[10px] uppercase text-muted-foreground">LTV (12mo)</p>
              <p className="font-display text-xl font-bold">{formatMAD(LTV_MAD)}</p>
            </div>
          </div>
          <div className="mt-4 rounded-lg bg-gradient-to-br from-success/10 to-primary/10 p-4">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">LTV / CAC Ratio</p>
            <p className="mt-1 font-display text-3xl font-bold text-success">{ltvCacRatio.toFixed(1)}×</p>
            <p className="mt-1 text-xs text-muted-foreground">Healthy when ≥ 3× — strong unit economics</p>
          </div>
        </Card>

        <Card className="p-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Operating Cost Breakdown</p>
          <p className="mt-2 font-display text-3xl font-bold">{formatMAD(kpis.opCosts)}</p>
          <p className="text-xs text-muted-foreground">6-month total</p>
          <div className="mt-4 space-y-3">
            <CostRow label="Hosting & Infrastructure" value={OPERATING_COSTS.hosting} total={kpis.opCosts} color="var(--color-chart-1)" />
            <CostRow label="Marketing & Acquisition" value={OPERATING_COSTS.marketing} total={kpis.opCosts} color="var(--color-chart-2)" />
            <CostRow label="Admin & Support" value={OPERATING_COSTS.adminSupport} total={kpis.opCosts} color="var(--color-chart-4)" />
          </div>
        </Card>
      </div>

      {/* Forecast */}
      <Card className="p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-bold">6-month Revenue Forecast</h3>
            <p className="text-xs text-muted-foreground">Projected platform revenue Jul → Dec with ±10% confidence band</p>
          </div>
          <Badge variant="secondary">+54% growth projected</Badge>
        </div>
        <div className="mt-4 h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={combined}>
              <defs>
                <linearGradient id="band" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="var(--color-primary)" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="var(--color-primary)" stopOpacity={0.05} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} stroke="var(--color-muted-foreground)" />
              <YAxis tick={{ fontSize: 11 }} stroke="var(--color-muted-foreground)" tickFormatter={v => `${(v / 1000).toFixed(1)}k`} />
              <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v: number) => v ? formatMAD(v) : "—"} />
              <Area type="monotone" dataKey="high" stroke="none" fill="url(#band)" />
              <Area type="monotone" dataKey="low" stroke="none" fill="var(--color-background)" />
              <Line type="monotone" dataKey="actual" stroke="var(--color-chart-1)" strokeWidth={2.5} name="Actual revenue" dot />
              <Line type="monotone" dataKey="forecast" stroke="var(--color-chart-4)" strokeWidth={2.5} strokeDasharray="5 5" name="Forecast" dot />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-4 grid gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {forecast.map(f => (
            <div key={f.month} className="rounded-lg border border-border bg-muted/20 p-3">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{f.month}</p>
              <p className="mt-1 font-display text-lg font-bold">{formatMAD(f.commission)}</p>
            </div>
          ))}
        </div>
      </Card>
    </>
  );
}

function CostRow({ label, value, total, color }: { label: string; value: number; total: number; color: string }) {
  const pct = (value / total) * 100;
  return (
    <div>
      <div className="flex justify-between text-sm">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-mono font-semibold">{formatMAD(value)}</span>
      </div>
      <div className="mt-1 h-1.5 rounded-full bg-muted overflow-hidden">
        <div className="h-1.5 rounded-full" style={{ width: `${pct}%`, background: color }} />
      </div>
    </div>
  );
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-muted-foreground">
      <span className="h-2.5 w-2.5 rounded-sm" style={{ background: color }} />
      {label}
    </span>
  );
}

function OperationsTab({ cityData, serviceMix, heatmap, funnel, top }: {
  cityData: ReturnType<typeof getBookingsByCity>;
  serviceMix: ReturnType<typeof getServiceMix>;
  heatmap: ReturnType<typeof getPeakHourHeatmap>;
  funnel: ReturnType<typeof getBookingFunnel>;
  top: ReturnType<typeof getTopWashers>;
}) {
  const maxHeat = Math.max(...heatmap.data.map(d => d.count));
  const pendingCount = BOOKINGS.filter(b => b.status === "Pending").length;
  const completedCount = BOOKINGS.filter(b => b.status === "Completed").length;

  return (
    <>
      <Card className="p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-bold">Peak hours × city</h3>
            <p className="text-xs text-muted-foreground">Where & when bookings come in</p>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="text-muted-foreground">Low</span>
            <div className="h-3 w-32 rounded" style={{ background: "linear-gradient(to right, var(--color-muted), var(--color-primary))" }} />
            <span className="text-muted-foreground">High</span>
          </div>
        </div>
        <div className="mt-5 overflow-x-auto">
          <div className="inline-grid gap-1" style={{ gridTemplateColumns: `auto repeat(${heatmap.hours.length}, minmax(28px, 1fr))` }}>
            <div />
            {heatmap.hours.map(h => (
              <div key={h} className="text-center text-[10px] text-muted-foreground">{h}h</div>
            ))}
            {heatmap.cities.map(city => (
              <div key={city} className="contents">
                <div className="pr-2 text-xs font-medium text-muted-foreground">{city}</div>
                {heatmap.hours.map(h => {
                  const cell = heatmap.data.find(d => d.hour === h && d.city === city)!;
                  const intensity = maxHeat ? cell.count / maxHeat : 0;
                  return (
                    <div
                      key={`${city}-${h}`}
                      className="grid aspect-square place-items-center rounded text-[10px] font-medium"
                      style={{
                        background: intensity > 0
                          ? `oklch(0.52 0.11 185 / ${0.1 + intensity * 0.85})`
                          : "var(--color-muted)",
                        color: intensity > 0.5 ? "var(--color-primary-foreground)" : "var(--color-muted-foreground)",
                      }}
                      title={`${city} · ${h}:00 · ${cell.count} bookings`}
                    >
                      {cell.count || ""}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <h3 className="font-display text-lg font-bold">Bookings by city</h3>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={cityData} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11 }} stroke="var(--color-muted-foreground)" />
                <YAxis type="category" dataKey="city" tick={{ fontSize: 12 }} stroke="var(--color-muted-foreground)" />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Bar dataKey="count" fill="var(--color-chart-1)" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="font-display text-lg font-bold">Service mix</h3>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={serviceMix} dataKey="count" nameKey="service" innerRadius={50} outerRadius={90} paddingAngle={3}>
                  {serviceMix.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <Card className="p-6">
        <h3 className="font-display text-lg font-bold">Booking funnel</h3>
        <p className="text-xs text-muted-foreground">Drop-off at each stage</p>
        <div className="mt-5 space-y-2">
          {funnel.map((stage, i) => {
            const pct = (stage.count / funnel[0].count) * 100;
            const prev = i > 0 ? funnel[i - 1].count : null;
            const dropoff = prev ? ((prev - stage.count) / prev) * 100 : 0;
            return (
              <div key={stage.stage} className="flex items-center gap-4">
                <span className="w-24 text-sm font-medium">{stage.stage}</span>
                <div className="relative flex-1">
                  <div className="h-9 rounded-lg bg-muted">
                    <div
                      className="flex h-9 items-center justify-end rounded-lg bg-gradient-to-r from-primary to-teal-deep px-3 text-xs font-semibold text-primary-foreground"
                      style={{ width: `${pct}%` }}
                    >
                      {formatNumber(stage.count)} · {pct.toFixed(0)}%
                    </div>
                  </div>
                </div>
                {i > 0 && (
                  <Badge variant={dropoff > 20 ? "destructive" : "secondary"} className="w-20 justify-center text-[10px]">
                    −{dropoff.toFixed(0)}%
                  </Badge>
                )}
              </div>
            );
          })}
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <Card className="p-6">
          <h3 className="font-display text-lg font-bold">Operations snapshot</h3>
          <div className="mt-5 space-y-4">
            <OpRow label="Pending bookings" value={pendingCount} accent="warning" />
            <OpRow label="Completed bookings" value={completedCount} accent="success" />
            <OpRow label="Avg completion time" value="52 min" accent="teal" />
            <OpRow label="Washer utilization" value="74%" accent="teal" />
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="font-display text-lg font-bold">Best performing washers</h3>
          <div className="mt-4 overflow-hidden rounded-lg border">
            <table className="w-full text-sm">
              <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-3 py-2 text-left">#</th>
                  <th className="px-3 py-2 text-left">Washer</th>
                  <th className="px-3 py-2 text-left">City</th>
                  <th className="px-3 py-2 text-right">Jobs</th>
                  <th className="px-3 py-2 text-right">Earned</th>
                  <th className="px-3 py-2 text-right">Rating</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {top.map((w, i) => (
                  <tr key={w.id} className="hover:bg-muted/30">
                    <td className="px-3 py-2 font-semibold text-muted-foreground">{i + 1}</td>
                    <td className="px-3 py-2 font-medium">{w.name}</td>
                    <td className="px-3 py-2 text-muted-foreground">{w.city}</td>
                    <td className="px-3 py-2 text-right font-mono">{w.jobs}</td>
                    <td className="px-3 py-2 text-right font-mono font-semibold">{formatMAD(w.earned, { compact: true })}</td>
                    <td className="px-3 py-2 text-right">
                      <span className="inline-flex items-center gap-1 text-warning">
                        {w.avgRating.toFixed(2)} <Star className="h-3 w-3 fill-warning" />
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </>
  );
}

function OpRow({ label, value, accent }: { label: string; value: string | number; accent: "warning" | "success" | "teal" }) {
  const colors = {
    warning: "bg-warning/15 text-warning",
    success: "bg-success/15 text-success",
    teal: "bg-primary/10 text-primary",
  };
  return (
    <div className="flex items-center justify-between rounded-lg border border-border p-3">
      <span className="flex items-center gap-2 text-sm font-medium">
        <span className={`grid h-7 w-7 place-items-center rounded-md ${colors[accent]}`}>
          <Briefcase className="h-3.5 w-3.5" />
        </span>
        {label}
      </span>
      <span className="font-display text-lg font-bold">{value}</span>
    </div>
  );
}
