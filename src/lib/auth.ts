// Lightweight client-side demo auth for the CleanRide business case.
// This is intentionally NOT real authentication — the whole app runs on mock
// data and exists as a portfolio / business-case demo. A localStorage flag
// gates the Washer and Manager dashboards so they aren't viewable by anyone
// who lands on the public site.

import { useEffect, useState } from "react";

export type Role = "washer" | "manager";

const STORAGE_KEY = "cleanride.auth";

export const DEMO_CREDENTIALS: Record<Role, { email: string; password: string; label: string }> = {
  washer: { email: "washer@cleanride.ma", password: "wash123", label: "Washer" },
  manager: { email: "manager@cleanride.ma", password: "admin123", label: "Manager" },
};

// RFC 5322-lite — good enough for client-side gating on a demo.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(value: string): boolean {
  return EMAIL_RE.test(value.trim());
}

interface AuthState {
  role: Role | null;
}

function read(): AuthState {
  if (typeof window === "undefined") return { role: null };
  try {
    // Clear any legacy persistent session from older versions so users always
    // start logged out on a fresh visit.
    window.localStorage.removeItem(STORAGE_KEY);
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return { role: null };
    const parsed = JSON.parse(raw) as AuthState;
    return parsed.role === "washer" || parsed.role === "manager" ? parsed : { role: null };
  } catch {
    return { role: null };
  }
}

function write(state: AuthState) {
  if (typeof window === "undefined") return;
  if (state.role) {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } else {
    window.sessionStorage.removeItem(STORAGE_KEY);
  }
  window.dispatchEvent(new Event("cleanride-auth-change"));
}

export type SignInResult =
  | { ok: true }
  | { ok: false; reason: "invalid-email" | "bad-credentials" };

export function signIn(role: Role, email: string, password: string): SignInResult {
  const trimmed = email.trim().toLowerCase();
  if (!isValidEmail(trimmed)) return { ok: false, reason: "invalid-email" };
  const expected = DEMO_CREDENTIALS[role];
  if (trimmed === expected.email.toLowerCase() && password === expected.password) {
    write({ role });
    return { ok: true };
  }
  return { ok: false, reason: "bad-credentials" };
}

export function signOut() {
  write({ role: null });
}

export function useAuth() {
  // Start as null on both SSR and first client render to avoid hydration
  // mismatches. The real value is hydrated in an effect.
  const [state, setState] = useState<AuthState>({ role: null });
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setState(read());
    setHydrated(true);
    const sync = () => setState(read());
    window.addEventListener("cleanride-auth-change", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("cleanride-auth-change", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  return { role: state.role, hydrated };
}
