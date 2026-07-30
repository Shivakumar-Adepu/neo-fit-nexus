import { useCallback, useEffect, useState } from "react";
import type { FlexUser } from "./flex-data";

const USER_KEY = "flex.user";
const BOOKINGS_KEY = "flex.bookings";

export type Booking = {
  id: string;
  mode: "now" | "schedule";
  workoutId: string;
  durationId: string;
  participants: number;
  trainerId: string;
  date: string;
  time: string;
  address: { flat: string; area: string; city: string; landmark: string };
  total: number;
  status: "Upcoming" | "Completed";
  createdAt: string;
};

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function getUser(): FlexUser | null {
  return read<FlexUser | null>(USER_KEY, null);
}

export function saveUser(user: FlexUser) {
  window.localStorage.setItem(USER_KEY, JSON.stringify(user));
  window.dispatchEvent(new Event("flex:update"));
}

export function getBookings(): Booking[] {
  return read<Booking[]>(BOOKINGS_KEY, []);
}

export function addBooking(booking: Booking) {
  const all = [booking, ...getBookings()];
  window.localStorage.setItem(BOOKINGS_KEY, JSON.stringify(all));
  window.dispatchEvent(new Event("flex:update"));
}

export function resetApp() {
  window.localStorage.removeItem(USER_KEY);
  window.localStorage.removeItem(BOOKINGS_KEY);
  window.dispatchEvent(new Event("flex:update"));
}

export function useHydrated() {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  return hydrated;
}

export function useFlex() {
  const hydrated = useHydrated();
  const [user, setUser] = useState<FlexUser | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);

  const sync = useCallback(() => {
    setUser(getUser());
    setBookings(getBookings());
  }, []);

  useEffect(() => {
    sync();
    window.addEventListener("flex:update", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("flex:update", sync);
      window.removeEventListener("storage", sync);
    };
  }, [sync]);

  return { hydrated, user, bookings, sync };
}

export function trialDaysLeft(joinedAt?: string) {
  if (!joinedAt) return 14;
  const days = Math.floor((Date.now() - new Date(joinedAt).getTime()) / 86400000);
  return Math.max(0, 14 - days);
}

export function inr(n: number) {
  return `₹${n.toLocaleString("en-IN")}`;
}
