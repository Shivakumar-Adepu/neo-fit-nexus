import { useCallback, useEffect, useState } from "react";
import { getBookings, type Booking, type BookingStatus } from "./flex-store";
import { listJobs } from "./jobs.functions";
import { enqueue, flushOutbox, isConfigError } from "./sync";


/* ---------------- UPI ---------------- */

export const UPI_ID =
  (typeof import.meta !== "undefined" && import.meta.env?.["VITE_UPI_ID"]) ||
  "7569918817-2@ybl";
export const UPI_PAYEE =
  (typeof import.meta !== "undefined" && import.meta.env?.["VITE_UPI_PAYEE"]) ||
  "ADEPU SHIVAKUMAR";

export type UpiApp = {
  id: string;
  name: string;
  scheme: string;
  tint: string;
};

export const UPI_APPS: UpiApp[] = [
  { id: "phonepe", name: "PhonePe", scheme: "phonepe://pay", tint: "#5f259f" },
  { id: "gpay", name: "Google Pay", scheme: "tez://upi/pay", tint: "#1a73e8" },
  { id: "paytm", name: "Paytm", scheme: "paytmmp://pay", tint: "#00baf2" },
  { id: "bhim", name: "BHIM", scheme: "bhim://pay", tint: "#ff6a00" },
];

export function upiParams(amount: number, note: string, ref: string) {
  const p = new URLSearchParams({
    pa: UPI_ID,
    pn: UPI_PAYEE,
    am: amount.toFixed(2),
    cu: "INR",
    tn: note,
    tr: ref,
  });
  return p.toString();
}

export function upiUri(amount: number, note: string, ref: string) {
  return `upi://pay?${upiParams(amount, note, ref)}`;
}

export function upiAppUri(app: UpiApp, amount: number, note: string, ref: string) {
  return `${app.scheme}?${upiParams(amount, note, ref)}`;
}

/* ---------------- Realtime dispatch bus ---------------- */

export type LatLng = { lat: number; lng: number };

export type TrainerFeed = {
  bookingId: string;
  pos: LatLng;
  at: number;
  source: "gps" | "simulated";
};

const CHANNEL = "flex.dispatch";
const FEED_KEY = (id: string) => `flex.live.${id}`;

let bc: BroadcastChannel | null = null;
function channel() {
  if (typeof window === "undefined") return null;
  if (!bc && "BroadcastChannel" in window) bc = new BroadcastChannel(CHANNEL);
  return bc;
}

function emit(type: string) {
  window.dispatchEvent(new Event("flex:update"));
  channel()?.postMessage({ type, at: Date.now() });
}

export function onDispatch(fn: () => void) {
  if (typeof window === "undefined") return () => {};
  const ch = channel();
  const handler = () => fn();
  ch?.addEventListener("message", handler);
  window.addEventListener("flex:update", handler);
  window.addEventListener("storage", handler);
  return () => {
    ch?.removeEventListener("message", handler);
    window.removeEventListener("flex:update", handler);
    window.removeEventListener("storage", handler);
  };
}

function writeBookings(all: Booking[]) {
  window.localStorage.setItem("flex.bookings", JSON.stringify(all));
  emit("bookings");
}

export function updateBooking(id: string, patch: Partial<Booking>) {
  const all = getBookings().map((b) => (b.id === id ? { ...b, ...patch } : b));
  writeBookings(all);
  return all.find((b) => b.id === id) ?? null;
}

export function getBooking(id: string): Booking | null {
  return getBookings().find((b) => b.id === id) ?? null;
}

export function acceptBooking(id: string) {
  const next = updateBooking(id, { status: "Accepted", acceptedAt: new Date().toISOString() });
  enqueue("accept", { id }, `accept:${id}`);
  return next;
}

/** Moves a booking along the live timeline and syncs it (offline-safe). */
export function setBookingStage(id: string, status: BookingStatus) {
  const current = getBooking(id);
  if (!current || current.status === status) return current;
  const next = updateBooking(id, { status });
  enqueue("status", { id, status }, `status:${id}`);
  return next;
}

export function publishTrainerFeed(feed: TrainerFeed) {
  window.localStorage.setItem(FEED_KEY(feed.bookingId), JSON.stringify(feed));
  emit("feed");
  enqueue("feed", feed, `feed:${feed.bookingId}`);
}

export function readTrainerFeed(bookingId: string): TrainerFeed | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(FEED_KEY(bookingId));
    return raw ? (JSON.parse(raw) as TrainerFeed) : null;
  } catch {
    return null;
  }
}

/* ---------------- Cloud sync (real-time across devices) ---------------- */

/**
 * Publish a freshly paid booking to the shared cloud board so a trainer on a
 * *different* phone is alerted, not just another tab of the same browser.
 */
export function pushBookingToCloud(booking: Booking) {
  enqueue("create", booking, `create:${booking.id}`);
}

/**
 * Pull the shared board down and merge it into local state. Cloud wins on
 * status (accepted/completed) and on the trainer's live position; anything the
 * device knows about but the cloud doesn't is kept, so the app still works
 * offline and simply catches up when the network returns.
 */
export async function syncFromCloud() {
  if (typeof window === "undefined") return;
  const jobs = await listJobs();
  const local = getBookings();
  const byId = new Map(local.map((b) => [b.id, b] as const));
  let changed = false;

  for (const job of jobs) {
    const remote = job.booking as unknown as Booking;
    const existing = byId.get(remote.id);
    if (!existing || JSON.stringify(existing) !== JSON.stringify(remote)) {
      byId.set(remote.id, { ...existing, ...remote });
      changed = true;
    }
    if (job.feed) {
      const key = FEED_KEY(job.feed.bookingId);
      const raw = JSON.stringify(job.feed);
      if (window.localStorage.getItem(key) !== raw) {
        window.localStorage.setItem(key, raw);
        changed = true;
      }
    }
  }

  if (!changed) return;
  const merged = [...byId.values()].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
  writeBookings(merged);
}

/** Polls the shared board so both sides stay live without a page refresh. */
export function useCloudSync(intervalMs = 3000) {
  useEffect(() => {
    let stopped = false;
    let pausedUntil = 0;
    const run = () => {
      if (stopped || document.hidden || !navigator.onLine) return;
      if (Date.now() < pausedUntil) return;
      void flushOutbox();
      void syncFromCloud().catch((err) => {
        // When server Supabase admin credentials aren't configured locally,
        // stop hammering the endpoint every 3 seconds and retry gently later.
        if (isConfigError(err)) {
          pausedUntil = Date.now() + 120000;
        }
      });
    };
    run();
    const timer = window.setInterval(run, intervalMs);
    document.addEventListener("visibilitychange", run);
    return () => {
      stopped = true;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", run);
    };
  }, [intervalMs]);
}


/* ---------------- Hooks ---------------- */

export function useDispatchBookings() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const sync = useCallback(() => setBookings(getBookings()), []);
  useEffect(() => {
    sync();
    return onDispatch(sync);
  }, [sync]);
  return bookings;
}

export function useLiveBooking(id: string) {
  const [booking, setBooking] = useState<Booking | null>(null);
  const [feed, setFeed] = useState<TrainerFeed | null>(null);
  useEffect(() => {
    const sync = () => {
      setBooking(getBooking(id));
      setFeed(readTrainerFeed(id));
    };
    sync();
    return onDispatch(sync);
  }, [id]);
  return { booking, feed };
}

/* ---------------- Geo helpers ---------------- */

export const DEFAULT_DEST: LatLng = { lat: 12.9716, lng: 77.5946 };

export function haversineKm(a: LatLng, b: LatLng) {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const la1 = (a.lat * Math.PI) / 180;
  const la2 = (b.lat * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) ** 2 + Math.sin(dLng / 2) ** 2 * Math.cos(la1) * Math.cos(la2);
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function bearing(a: LatLng, b: LatLng) {
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const la1 = (a.lat * Math.PI) / 180;
  const la2 = (b.lat * Math.PI) / 180;
  const y = Math.sin(dLng) * Math.cos(la2);
  const x = Math.cos(la1) * Math.sin(la2) - Math.sin(la1) * Math.cos(la2) * Math.cos(dLng);
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}

/** ETA in minutes at an urban average of 22 km/h. */
export function etaMinutes(km: number) {
  return Math.max(1, Math.round((km / 22) * 60));
}

export function offsetKm(origin: LatLng, north: number, east: number): LatLng {
  return {
    lat: origin.lat + north / 110.574,
    lng: origin.lng + east / (111.32 * Math.cos((origin.lat * Math.PI) / 180)),
  };
}
