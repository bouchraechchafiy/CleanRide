export function formatMAD(n: number, opts: { compact?: boolean; decimals?: number } = {}) {
  const { compact, decimals = 0 } = opts;
  if (compact && Math.abs(n) >= 1000) {
    return `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}k MAD`;
  }
  const formatted = new Intl.NumberFormat("fr-MA", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(n);
  return `${formatted} MAD`;
}

export function formatNumber(n: number) {
  return new Intl.NumberFormat("fr-MA").format(n);
}

export function formatPercent(n: number, decimals = 1) {
  return `${n.toFixed(decimals)}%`;
}
