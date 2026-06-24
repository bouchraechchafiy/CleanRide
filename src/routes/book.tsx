import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { RoleNav } from "@/components/RoleNav";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { BOOKINGS, SERVICES, CITIES, WASHERS, type ServiceType, type City, type BookingStatus } from "@/lib/mock-data";
import { formatMAD } from "@/lib/format";
import { Car, MapPin, Calendar, Clock, Star, CheckCircle2, Sparkles, ArrowRight, History } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/book")({
  head: () => ({
    meta: [
      { title: "Book a Wash — CleanRide" },
      { name: "description", content: "Book a mobile car wash to your home or office in Casablanca, Rabat, Marrakech, Tangier or Fes." },
    ],
  }),
  component: CustomerDashboard,
});

const STATUS_COLORS: Record<BookingStatus, string> = {
  Pending: "bg-warning/20 text-warning border-warning/30",
  Accepted: "bg-primary/15 text-primary border-primary/30",
  "In Progress": "bg-accent text-sand-foreground border-accent",
  Completed: "bg-success/15 text-success border-success/30",
  Cancelled: "bg-destructive/15 text-destructive border-destructive/30",
};

function CustomerDashboard() {
  // Use a stable mock "current customer" — pick someone with many bookings
  const customerId = "C2003";
  const myBookings = useMemo(
    () => BOOKINGS.filter(b => b.customerId === customerId).slice(0, 12),
    []
  );

  const active = myBookings.find(b => ["Pending", "Accepted", "In Progress"].includes(b.status));

  return (
    <div className="min-h-screen bg-background">
      <RoleNav />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <header className="mb-8">
          <p className="text-sm text-muted-foreground">Welcome back</p>
          <h1 className="font-display text-3xl font-bold sm:text-4xl">Book your next wash</h1>
        </header>

        <Tabs defaultValue="book" className="w-full">
          <TabsList className="mb-6">
            <TabsTrigger value="book"><Sparkles className="mr-1.5 h-3.5 w-3.5" />New booking</TabsTrigger>
            <TabsTrigger value="active">Active {active && <span className="ml-1.5 h-1.5 w-1.5 animate-pulse rounded-full bg-primary" />}</TabsTrigger>
            <TabsTrigger value="history"><History className="mr-1.5 h-3.5 w-3.5" />History</TabsTrigger>
          </TabsList>

          <TabsContent value="book">
            <BookingForm />
          </TabsContent>

          <TabsContent value="active">
            {active ? <ActiveBooking booking={active} /> : (
              <Card className="p-12 text-center text-muted-foreground">
                <CheckCircle2 className="mx-auto h-10 w-10 text-success" />
                <p className="mt-3 font-medium">No active bookings</p>
                <p className="text-sm">Book a new wash to see live tracking here.</p>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="history">
            <HistoryList bookings={myBookings} />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

function BookingForm() {
  const [service, setService] = useState<ServiceType>("Premium Wash");
  const [carType, setCarType] = useState("Sedan");
  const [city, setCity] = useState<City>("Casablanca");
  const [address, setAddress] = useState("");
  const [date, setDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().slice(0, 10);
  });
  const [time, setTime] = useState("10:00");

  const selectedService = SERVICES.find(s => s.name === service)!;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!address.trim()) {
      toast.error("Please enter an address");
      return;
    }
    toast.success("Booking confirmed!", {
      description: `${service} on ${date} at ${time} — ${formatMAD(selectedService.price)}`,
    });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
      <Card className="p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Service */}
          <div>
            <Label className="mb-3 block text-sm font-semibold">Service type</Label>
            <div className="grid grid-cols-2 gap-3">
              {SERVICES.map(s => (
                <button
                  key={s.name}
                  type="button"
                  onClick={() => setService(s.name)}
                  className={`rounded-xl border-2 p-4 text-left transition-all ${
                    service === s.name
                      ? "border-primary bg-primary/5 shadow-sm"
                      : "border-border hover:border-primary/40"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-display font-semibold">{s.name}</span>
                    <span className="font-bold text-primary">{formatMAD(s.price)}</span>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">{s.description}</p>
                  <p className="mt-1 text-xs text-muted-foreground">~{s.duration} min</p>
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label className="mb-2 block text-sm font-semibold">Car type</Label>
              <Select value={carType} onValueChange={setCarType}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {["Sedan", "SUV", "Hatchback", "Pickup", "Coupe"].map(c => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="mb-2 block text-sm font-semibold">City</Label>
              <Select value={city} onValueChange={v => setCity(v as City)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {CITIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label className="mb-2 block text-sm font-semibold">Address</Label>
            <Input
              placeholder="e.g. 14 Avenue Hassan II, Casablanca"
              value={address}
              onChange={e => setAddress(e.target.value)}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label className="mb-2 block text-sm font-semibold">Date</Label>
              <Input type="date" value={date} onChange={e => setDate(e.target.value)} />
            </div>
            <div>
              <Label className="mb-2 block text-sm font-semibold">Time</Label>
              <Input type="time" value={time} onChange={e => setTime(e.target.value)} />
            </div>
          </div>

          <Button type="submit" size="lg" className="w-full rounded-full">
            Confirm booking · {formatMAD(selectedService.price)}
            <ArrowRight className="ml-1 h-4 w-4" />
          </Button>
        </form>
      </Card>

      {/* Summary */}
      <Card className="h-fit overflow-hidden p-0">
        <div className="bg-gradient-to-br from-primary to-teal-deep p-6 text-primary-foreground">
          <p className="text-sm opacity-80">Estimated total</p>
          <p className="mt-1 font-display text-4xl font-bold">{formatMAD(selectedService.price)}</p>
          <p className="mt-1 text-xs opacity-80">Paid on completion · No hidden fees</p>
        </div>
        <div className="space-y-3 p-6 text-sm">
          <Row icon={Car} k="Service" v={service} />
          <Row icon={MapPin} k="Location" v={`${city}${address ? ` · ${address.slice(0, 24)}` : ""}`} />
          <Row icon={Calendar} k="Date" v={date} />
          <Row icon={Clock} k="Time" v={time} />
          <div className="my-3 border-t border-border" />
          <Row icon={Sparkles} k="Duration" v={`~${selectedService.duration} min`} />
          <p className="rounded-lg bg-sand p-3 text-xs text-sand-foreground">
            💡 <strong>You save ~45 minutes</strong> vs traditional car wash. No queue, no driving.
          </p>
        </div>
      </Card>
    </div>
  );
}

function Row({ icon: Icon, k, v }: { icon: React.ComponentType<{ className?: string }>; k: string; v: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="flex items-center gap-2 text-muted-foreground">
        <Icon className="h-4 w-4" /> {k}
      </span>
      <span className="font-medium">{v}</span>
    </div>
  );
}

function ActiveBooking({ booking }: { booking: typeof BOOKINGS[number] }) {
  const washer = WASHERS.find(w => w.id === booking.washerId);
  const steps: BookingStatus[] = ["Pending", "Accepted", "In Progress", "Completed"];
  const currentIdx = steps.indexOf(booking.status);

  return (
    <Card className="overflow-hidden p-0">
      <div className="bg-gradient-to-br from-primary to-teal-deep p-6 text-primary-foreground">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs opacity-80">Booking #{booking.id}</p>
            <h2 className="mt-1 font-display text-2xl font-bold">{booking.service}</h2>
          </div>
          <Badge className={`${STATUS_COLORS[booking.status]} border`}>{booking.status}</Badge>
        </div>
        <div className="mt-6 grid grid-cols-4 gap-2">
          {steps.map((s, i) => (
            <div key={s}>
              <div className={`h-1.5 rounded-full ${i <= currentIdx ? "bg-accent" : "bg-primary-foreground/20"}`} />
              <p className={`mt-1.5 text-[10px] ${i <= currentIdx ? "opacity-100" : "opacity-60"}`}>{s}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-6 p-6 md:grid-cols-2">
        <div className="space-y-3 text-sm">
          <Row icon={MapPin} k="Address" v={booking.address} />
          <Row icon={Car} k="Car" v={booking.carType} />
          <Row icon={Calendar} k="Date" v={booking.date.toLocaleDateString()} />
          <Row icon={Clock} k="Time" v={`${String(booking.hour).padStart(2, "0")}:00`} />
        </div>
        {washer && (
          <div className="rounded-xl border border-border bg-muted/30 p-4">
            <p className="text-xs uppercase tracking-wider text-muted-foreground">Your washer</p>
            <div className="mt-3 flex items-center gap-3">
              <div className="grid h-12 w-12 place-items-center rounded-full bg-gradient-to-br from-primary to-teal-deep font-display font-bold text-primary-foreground">
                {washer.name.split(" ").map(p => p[0]).slice(0, 2).join("")}
              </div>
              <div>
                <p className="font-display font-semibold">{washer.name}</p>
                <p className="text-xs text-muted-foreground">{washer.rating} ★ · {washer.completedJobs} jobs</p>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {washer.badges.map(b => (
                <Badge key={b} variant="secondary" className="text-[10px]">{b}</Badge>
              ))}
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}

function HistoryList({ bookings }: { bookings: typeof BOOKINGS }) {
  const [rateOpen, setRateOpen] = useState<string | null>(null);
  const [rating, setRating] = useState(5);

  return (
    <Card className="overflow-hidden">
      <div className="divide-y divide-border">
        {bookings.map(b => {
          const washer = WASHERS.find(w => w.id === b.washerId);
          return (
            <div key={b.id} className="flex flex-wrap items-center gap-4 p-4 hover:bg-muted/30">
              <div className="grid h-10 w-10 place-items-center rounded-lg bg-primary/10 text-primary">
                <Car className="h-5 w-5" />
              </div>
              <div className="flex-1 min-w-[180px]">
                <p className="font-display font-semibold">{b.service}</p>
                <p className="text-xs text-muted-foreground">{b.date.toLocaleDateString()} · {b.city} · {washer?.name}</p>
              </div>
              <span className="font-mono text-sm font-semibold">{formatMAD(b.price)}</span>
              <Badge className={`${STATUS_COLORS[b.status]} border`} variant="outline">{b.status}</Badge>
              {b.status === "Completed" && (
                b.rating ? (
                  <span className="inline-flex items-center gap-1 text-sm font-medium text-warning">
                    {b.rating.toFixed(1)} <Star className="h-3.5 w-3.5 fill-warning" />
                  </span>
                ) : (
                  <Button size="sm" variant="outline" onClick={() => setRateOpen(b.id)}>
                    Rate <Star className="ml-1 h-3.5 w-3.5" />
                  </Button>
                )
              )}
            </div>
          );
        })}
      </div>

      <Dialog open={!!rateOpen} onOpenChange={o => !o && setRateOpen(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rate your washer</DialogTitle>
          </DialogHeader>
          <div className="flex justify-center gap-1 py-4">
            {[1, 2, 3, 4, 5].map(n => (
              <button key={n} onClick={() => setRating(n)} className="transition-transform hover:scale-110">
                <Star className={`h-8 w-8 ${n <= rating ? "fill-warning text-warning" : "text-muted-foreground"}`} />
              </button>
            ))}
          </div>
          <DialogFooter>
            <Button onClick={() => { toast.success(`Rated ${rating} stars — thank you!`); setRateOpen(null); }}>
              Submit rating
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
