import { useCallback, useEffect, useState } from "react";
import type { FlexUser } from "./flex-data";
import { BADGES } from "./heroes";

const USER_KEY = "flex.user";
const BOOKINGS_KEY = "flex.bookings";

export type BookingStatus =
  | "Pending"
  | "Accepted"
  | "EnRoute"
  | "Arrived"
  | "Upcoming"
  | "Completed";

export type Booking = {
  id: string;
  mode: "now" | "schedule";
  workoutId: string;
  durationId: string;
  participants: number;
  trainerId: string;
  trainerRecordId?: string | null;
  trainerUserId?: string | null;
  trainerName?: string;
  trainerPhone?: string;
  date: string;
  time: string;
  address: { flat: string; area: string; city: string; landmark: string };
  total: number;
  status: BookingStatus;
  createdAt: string;
  acceptedAt?: string;
  paymentRef?: string;
  paymentMethod?: string;
  dest?: { lat: number; lng: number };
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
  window.localStorage.removeItem("flex.hero");
  window.localStorage.removeItem("flex.membership");
  window.localStorage.removeItem("flex.outbox");
  window.localStorage.removeItem("flex.session");
  window.localStorage.removeItem("flex.accounts");
  window.localStorage.removeItem("flex.pending_profile");
  window.sessionStorage.removeItem("flex.draft");
  window.sessionStorage.removeItem("flex.mission");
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

/* ---------------- Hero progression (online superhero training) ---------------- */

const HERO_KEY = "flex.hero";

export type HeroProgress = {
  xp: number;
  missions: number;
  kcal: number;
  minutes: number;
  streak: number;
  lastDay: string;
  byHero: Record<string, number>;
  badges: string[];
};

const EMPTY_PROGRESS: HeroProgress = {
  xp: 0,
  missions: 0,
  kcal: 0,
  minutes: 0,
  streak: 0,
  lastDay: "",
  byHero: {},
  badges: [],
};

export function getHeroProgress(): HeroProgress {
  return { ...EMPTY_PROGRESS, ...read<Partial<HeroProgress>>(HERO_KEY, {}) };
}

function dayKey(d = new Date()) {
  return d.toISOString().slice(0, 10);
}

export function completeMission(input: {
  heroId: string;
  xp: number;
  kcal: number;
  minutes: number;
}): { progress: HeroProgress; newBadges: string[] } {
  const prev = getHeroProgress();
  const today = dayKey();
  const yesterday = dayKey(new Date(Date.now() - 86400000));
  const streak =
    prev.lastDay === today
      ? Math.max(1, prev.streak)
      : prev.lastDay === yesterday
        ? prev.streak + 1
        : 1;

  const next: HeroProgress = {
    xp: prev.xp + input.xp,
    missions: prev.missions + 1,
    kcal: prev.kcal + input.kcal,
    minutes: prev.minutes + input.minutes,
    streak,
    lastDay: today,
    byHero: { ...prev.byHero, [input.heroId]: (prev.byHero[input.heroId] ?? 0) + 1 },
    badges: prev.badges,
  };

  const unlocked = BADGES.filter(
    (b) => !prev.badges.includes(b.id) && b.test({ missions: next.missions, streak: next.streak, byHero: next.byHero }),
  ).map((b) => b.id);
  next.badges = [...prev.badges, ...unlocked];

  window.localStorage.setItem(HERO_KEY, JSON.stringify(next));
  window.dispatchEvent(new Event("flex:update"));
  return { progress: next, newBadges: unlocked };
}

export function useHeroProgress() {
  const hydrated = useHydrated();
  const [progress, setProgress] = useState<HeroProgress>(EMPTY_PROGRESS);
  useEffect(() => {
    const sync = () => setProgress(getHeroProgress());
    sync();
    window.addEventListener("flex:update", sync);
    return () => window.removeEventListener("flex:update", sync);
  }, []);
  return { hydrated, progress };
}
