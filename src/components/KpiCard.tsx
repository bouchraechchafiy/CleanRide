import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { CountUp } from "./CountUp";
import { cn } from "@/lib/utils";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";

interface KpiCardProps {
  label: string;
  value: number;
  format?: (n: number) => string;
  icon?: ReactNode;
  delta?: number;
  hint?: string;
  decimals?: number;
  accent?: "teal" | "sand" | "success" | "warning" | "destructive";
}

const accentMap = {
  teal: "from-primary/15 to-primary/0 text-primary",
  sand: "from-accent/30 to-accent/0 text-sand-foreground",
  success: "from-success/15 to-success/0 text-success",
  warning: "from-warning/20 to-warning/0 text-warning",
  destructive: "from-destructive/15 to-destructive/0 text-destructive",
};

export function KpiCard({ label, value, format, icon, delta, hint, decimals = 0, accent = "teal" }: KpiCardProps) {
  return (
    <Card className="relative overflow-hidden border-border/60 p-5">
      <div className={cn("absolute -right-8 -top-8 h-24 w-24 rounded-full bg-gradient-to-br blur-2xl", accentMap[accent])} />
      <div className="relative flex items-start justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</p>
          <p className="mt-2 font-display text-2xl font-bold text-foreground">
            <CountUp value={value} format={format} decimals={decimals} />
          </p>
          {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
        </div>
        {icon && (
          <div className={cn("grid h-9 w-9 place-items-center rounded-lg bg-gradient-to-br", accentMap[accent])}>
            {icon}
          </div>
        )}
      </div>
      {typeof delta === "number" && (
        <div className="relative mt-3 flex items-center gap-1 text-xs">
          {delta >= 0 ? (
            <ArrowUpRight className="h-3.5 w-3.5 text-success" />
          ) : (
            <ArrowDownRight className="h-3.5 w-3.5 text-destructive" />
          )}
          <span className={delta >= 0 ? "text-success" : "text-destructive"}>{Math.abs(delta).toFixed(1)}%</span>
          <span className="text-muted-foreground">vs last period</span>
        </div>
      )}
    </Card>
  );
}
