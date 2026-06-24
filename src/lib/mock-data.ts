// Deterministic mock data for CleanRide.
// Single source of truth used by all dashboards.

export type ServiceType = "Basic Wash" | "Premium Wash" | "Interior Cleaning" | "Full Package";
export type City = "Casablanca" | "Rabat" | "Fes" | "Tangier" | "Marrakech";
export type BookingStatus = "Pending" | "Accepted" | "In Progress" | "Completed" | "Cancelled";

export const CITIES: City[] = ["Casablanca", "Rabat", "Fes", "Tangier", "Marrakech"];

export const SERVICES: { name: ServiceType; price: number; duration: number; description: string }[] = [
  { name: "Basic Wash", price: 50, duration: 30, description: "Exterior wash, rims, quick dry" },
  { name: "Premium Wash", price: 80, duration: 45, description: "Exterior + wax + tire shine" },
  { name: "Interior Cleaning", price: 100, duration: 60, description: "Vacuum, dashboard, seats, windows" },
  { name: "Full Package", price: 150, duration: 90, description: "Premium wash + full interior detail" },
];

// Marketplace commission: 10% of service value
export const COMMISSION_RATE = 0.10;
// Backwards-compat alias (no longer a flat fee — kept for any legacy reads)
export const COMMISSION_MAD = 10;

// Operating costs for the 6-month period (MAD)
export const OPERATING_COSTS = {
  hosting: 300,
  marketing: 800,
  adminSupport: 400,
} as const;
export const TOTAL_OPERATING_COSTS = 1500; // 6-month total
export const FIXED_MONTHLY_COSTS = TOTAL_OPERATING_COSTS / 6; // 250 MAD / month

// Unit economics
export const CAC_MAD = 35;
export const LTV_MAD = 180;

// Helper: commission for a given service price
export const commissionOf = (price: number) => price * COMMISSION_RATE;

// Deterministic PRNG so dashboard numbers stay stable across reloads
function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(42);
const pick = <T>(arr: readonly T[]) => arr[Math.floor(rand() * arr.length)];
const range = (min: number, max: number) => min + Math.floor(rand() * (max - min + 1));

const FIRST_NAMES = ["Youssef", "Amine", "Fatima", "Sara", "Hamza", "Khadija", "Omar", "Imane", "Reda", "Salma", "Mehdi", "Nadia", "Anas", "Hicham", "Soukaina", "Karim", "Layla", "Yassine", "Meryem", "Ayoub"];
const LAST_NAMES = ["El Amrani", "Benali", "Tazi", "Lahlou", "Cherkaoui", "Fassi", "Berrada", "Idrissi", "El Mansouri", "Bouzidi"];

export interface Washer {
  id: string;
  name: string;
  city: City;
  rating: number;
  completedJobs: number;
  joinedDaysAgo: number;
  badges: string[];
}

export interface Customer {
  id: string;
  name: string;
  city: City;
  joinedDaysAgo: number;
  totalBookings: number;
}

export interface Booking {
  id: string;
  customerId: string;
  washerId: string;
  service: ServiceType;
  price: number;
  city: City;
  address: string;
  carType: string;
  date: Date;
  hour: number;
  status: BookingStatus;
  rating?: number;
  comment?: string;
}

const CITY_WEIGHTS: Record<City, number> = {
  Casablanca: 0.38,
  Rabat: 0.22,
  Marrakech: 0.18,
  Tangier: 0.12,
  Fes: 0.10,
};
function weightedCity(): City {
  const r = rand();
  let acc = 0;
  for (const c of CITIES) {
    acc += CITY_WEIGHTS[c];
    if (r <= acc) return c;
  }
  return "Casablanca";
}

// Realistic peak hours: morning 9-11 and evening 16-19
const HOUR_WEIGHTS = [
  0, 0, 0, 0, 0, 0, 0, 0.02, 0.05, 0.10, 0.12, 0.09, 0.06, 0.04, 0.05, 0.07, 0.10, 0.12, 0.10, 0.05, 0.02, 0.01, 0, 0,
];
function weightedHour(): number {
  const r = rand();
  let acc = 0;
  for (let h = 0; h < 24; h++) {
    acc += HOUR_WEIGHTS[h];
    if (r <= acc) return h;
  }
  return 10;
}

const CAR_TYPES = ["Sedan", "SUV", "Hatchback", "Pickup", "Coupe"];

export const WASHERS: Washer[] = Array.from({ length: 28 }, (_, i) => {
  const completedJobs = range(15, 180);
  const rating = +(3.8 + rand() * 1.2).toFixed(2);
  const badges: string[] = [];
  if (rating >= 4.8) badges.push("⭐ Top Rated");
  if (completedJobs >= 120) badges.push("🏆 Veteran");
  if (completedJobs >= 50 && rating >= 4.5) badges.push("💎 Trusted");
  return {
    id: `W${1000 + i}`,
    name: `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`,
    city: weightedCity(),
    rating,
    completedJobs,
    joinedDaysAgo: range(20, 300),
    badges,
  };
});

export const CUSTOMERS: Customer[] = Array.from({ length: 82 }, (_, i) => ({
  id: `C${2000 + i}`,
  name: `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`,
  city: weightedCity(),
  joinedDaysAgo: range(5, 240),
  totalBookings: range(1, 18),
}));

// Generate exactly 420 bookings across last 6 months with the target service mix
function generateBookings(): Booking[] {
  const out: Booking[] = [];
  const now = new Date();
  const startMs = now.getTime() - 180 * 24 * 3600 * 1000;
  const totalMs = now.getTime() - startMs;

  // Target service mix: Basic 148, Premium 158, Interior 72, Full 42
  const SERVICE_COUNTS: Record<ServiceType, number> = {
    "Basic Wash": 148,
    "Premium Wash": 158,
    "Interior Cleaning": 72,
    "Full Package": 42,
  };
  const serviceQueue: ServiceType[] = [];
  (Object.keys(SERVICE_COUNTS) as ServiceType[]).forEach(s => {
    for (let j = 0; j < SERVICE_COUNTS[s]; j++) serviceQueue.push(s);
  });
  // Deterministic shuffle so the mix spreads across months
  for (let i = serviceQueue.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [serviceQueue[i], serviceQueue[j]] = [serviceQueue[j], serviceQueue[i]];
  }

  for (let i = 0; i < 420; i++) {
    // Slight growth: later dates more likely
    const t = Math.pow(rand(), 0.7);
    const date = new Date(startMs + t * totalMs);
    const hour = weightedHour();
    date.setHours(hour, range(0, 59), 0, 0);

    const serviceName = serviceQueue[i];
    const service = SERVICES.find(s => s.name === serviceName)!;
    const city = weightedCity();
    const washer = WASHERS[Math.floor(rand() * WASHERS.length)];
    const customer = CUSTOMERS[Math.floor(rand() * CUSTOMERS.length)];

    // Status distribution depends on recency
    const daysAgo = (now.getTime() - date.getTime()) / (24 * 3600 * 1000);
    let status: BookingStatus;
    if (daysAgo < 0.05) status = "Pending";
    else if (daysAgo < 0.5) status = pick(["Pending", "Accepted", "In Progress"] as const);
    else {
      const r = rand();
      if (r < 0.92) status = "Completed";
      else if (r < 0.97) status = "Cancelled";
      else status = "In Progress";
    }

    const booking: Booking = {
      id: `B${10000 + i}`,
      customerId: customer.id,
      washerId: washer.id,
      service: service.name,
      price: service.price,
      city,
      address: `${range(1, 200)} Av. ${pick(["Hassan II", "Mohammed V", "Anfa", "Zerktouni", "FAR"])}, ${city}`,
      carType: pick(CAR_TYPES),
      date,
      hour,
      status,
    };
    if (status === "Completed" && rand() > 0.15) {
      booking.rating = +(3.5 + rand() * 1.5).toFixed(1);
      if (booking.rating >= 4.5 && rand() > 0.6) booking.comment = "Great service, very professional!";
    }
    out.push(booking);
  }
  return out.sort((a, b) => b.date.getTime() - a.date.getTime());
}

export const BOOKINGS: Booking[] = generateBookings();

// Aggregates
export function getKPIs() {
  // Marketplace economics computed across ALL 420 bookings (full booking volume)
  const gtv = BOOKINGS.reduce((s, b) => s + b.price, 0);
  const commission = gtv * COMMISSION_RATE;
  const payouts = gtv - commission;

  const completed = BOOKINGS.filter(b => b.status === "Completed");
  const ratings = completed.filter(b => b.rating).map(b => b.rating!);
  const avgRating = ratings.reduce((s, r) => s + r, 0) / (ratings.length || 1);
  const activeCustomers = new Set(BOOKINGS.map(b => b.customerId)).size;
  const activeWashers = new Set(BOOKINGS.map(b => b.washerId)).size;

  // monthly growth: last 30d vs prev 30d
  const now = Date.now();
  const last30 = BOOKINGS.filter(b => now - b.date.getTime() < 30 * 24 * 3600 * 1000).length;
  const prev30 = BOOKINGS.filter(b => {
    const d = now - b.date.getTime();
    return d >= 30 * 24 * 3600 * 1000 && d < 60 * 24 * 3600 * 1000;
  }).length;
  const growth = prev30 ? ((last30 - prev30) / prev30) * 100 : 0;

  const opCosts = TOTAL_OPERATING_COSTS;
  const netProfit = commission - opCosts;

  return {
    totalBookings: BOOKINGS.length,
    completedBookings: completed.length,
    gtv,
    totalRevenue: gtv, // legacy alias
    commission,
    payouts,
    netProfit,
    aov: gtv / BOOKINGS.length,
    activeCustomers,
    activeWashers,
    completionRate: (completed.length / BOOKINGS.length) * 100,
    avgRating,
    growth,
    opCosts,
    profitMargin: commission > 0 ? (netProfit / commission) * 100 : 0,
  };
}

export function getRevenueByMonth() {
  const map = new Map<string, { month: string; gtv: number; revenue: number; commission: number; payouts: number; opCosts: number; netProfit: number; bookings: number }>();
  for (const b of BOOKINGS) {
    const key = `${b.date.getFullYear()}-${String(b.date.getMonth() + 1).padStart(2, "0")}`;
    const label = b.date.toLocaleString("en-US", { month: "short" });
    const row = map.get(key) ?? { month: label, gtv: 0, revenue: 0, commission: 0, payouts: 0, opCosts: FIXED_MONTHLY_COSTS, netProfit: 0, bookings: 0 };
    const comm = b.price * COMMISSION_RATE;
    row.gtv += b.price;
    row.revenue += comm;
    row.commission += comm;
    row.payouts += b.price - comm;
    row.bookings += 1;
    map.set(key, row);
  }
  const rows = Array.from(map.entries()).sort(([a], [b]) => a.localeCompare(b)).map(([, v]) => v);
  rows.forEach(r => { r.netProfit = r.commission - r.opCosts; });
  return rows;
}

export function getServicePerformance() {
  const stats = new Map<ServiceType, { bookings: number; revenue: number; commission: number; payout: number }>();
  SERVICES.forEach(s => stats.set(s.name, { bookings: 0, revenue: 0, commission: 0, payout: 0 }));
  for (const b of BOOKINGS) {
    const row = stats.get(b.service)!;
    const comm = b.price * COMMISSION_RATE;
    row.bookings += 1;
    row.revenue += b.price;
    row.commission += comm;
    row.payout += b.price - comm;
  }
  return SERVICES.map(s => ({
    service: s.name,
    price: s.price,
    ...stats.get(s.name)!,
  }));
}

export function getBookingsByCity() {
  const map = new Map<City, number>();
  CITIES.forEach(c => map.set(c, 0));
  BOOKINGS.forEach(b => map.set(b.city, (map.get(b.city) ?? 0) + 1));
  return Array.from(map.entries()).map(([city, count]) => ({ city, count }));
}

export function getServiceMix() {
  const map = new Map<ServiceType, number>();
  SERVICES.forEach(s => map.set(s.name, 0));
  BOOKINGS.forEach(b => map.set(b.service, (map.get(b.service) ?? 0) + 1));
  return Array.from(map.entries()).map(([service, count]) => ({ service, count }));
}

export function getPeakHourHeatmap() {
  // hours 7-21 x cities
  const hours = Array.from({ length: 15 }, (_, i) => i + 7);
  const data: { hour: number; city: City; count: number }[] = [];
  for (const h of hours) {
    for (const c of CITIES) {
      const count = BOOKINGS.filter(b => b.hour === h && b.city === c).length;
      data.push({ hour: h, city: c, count });
    }
  }
  return { hours, cities: CITIES, data };
}

export function getBookingFunnel() {
  const total = BOOKINGS.length;
  const accepted = BOOKINGS.filter(b => ["Accepted", "In Progress", "Completed"].includes(b.status)).length;
  const inProgress = BOOKINGS.filter(b => ["In Progress", "Completed"].includes(b.status)).length;
  const completed = BOOKINGS.filter(b => b.status === "Completed").length;
  const rated = BOOKINGS.filter(b => b.rating).length;
  return [
    { stage: "Created", count: total },
    { stage: "Accepted", count: accepted },
    { stage: "In Progress", count: inProgress },
    { stage: "Completed", count: completed },
    { stage: "Rated", count: rated },
  ];
}

export function getTopWashers(n = 6) {
  const stats = new Map<string, { jobs: number; revenue: number; ratingSum: number; ratingCount: number }>();
  for (const b of BOOKINGS) {
    if (b.status !== "Completed") continue;
    const s = stats.get(b.washerId) ?? { jobs: 0, revenue: 0, ratingSum: 0, ratingCount: 0 };
    s.jobs += 1;
    s.revenue += b.price * (1 - COMMISSION_RATE);
    if (b.rating) {
      s.ratingSum += b.rating;
      s.ratingCount += 1;
    }
    stats.set(b.washerId, s);
  }
  return WASHERS.map(w => {
    const s = stats.get(w.id) ?? { jobs: 0, revenue: 0, ratingSum: 0, ratingCount: 0 };
    return {
      ...w,
      jobs: s.jobs,
      earned: s.revenue,
      avgRating: s.ratingCount ? s.ratingSum / s.ratingCount : w.rating,
    };
  }).sort((a, b) => b.earned - a.earned).slice(0, n);
}

// 6-month platform revenue forecast (Jul–Dec) — fixed projection from the model
export function getForecast() {
  const months = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const revenues = [3700, 4000, 4400, 4800, 5200, 5700];
  return months.map((month, i) => {
    const commission = revenues[i];
    return {
      month,
      commission,
      revenue: commission,
      low: Math.round(commission * 0.9),
      high: Math.round(commission * 1.1),
      netProfit: commission - FIXED_MONTHLY_COSTS,
    };
  });
}

// Break-even: monthly bookings needed to cover full monthly operating costs (1,500 MAD)
// using the average platform commission per booking (~8 MAD).
export function getBreakEven() {
  return {
    breakEvenBookings: 188,
    currentMonthlyBookings: 420,
    isProfit: true,
  };
}

export function washerEarnings(washerId: string) {
  const jobs = BOOKINGS.filter(b => b.washerId === washerId && b.status === "Completed");
  const now = Date.now();
  const earn = (b: Booking) => b.price * (1 - COMMISSION_RATE);
  const today = jobs.filter(b => now - b.date.getTime() < 24 * 3600 * 1000).reduce((s, b) => s + earn(b), 0);
  const week = jobs.filter(b => now - b.date.getTime() < 7 * 24 * 3600 * 1000).reduce((s, b) => s + earn(b), 0);
  const month = jobs.filter(b => now - b.date.getTime() < 30 * 24 * 3600 * 1000).reduce((s, b) => s + earn(b), 0);
  return { today, week, month, total: jobs.length };
}

