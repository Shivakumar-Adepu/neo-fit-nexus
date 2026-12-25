import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { getBookings, type Booking } from "@/lib/flex-store";
import { onDispatch } from "@/lib/dispatch";
import { useSession } from "@/lib/auth";
import { dbRowToBooking, fetchCloudBookings, type DbBookingRow } from "@/lib/bookings-db";
import { haptic, HAPTIC } from "@/lib/haptics";
import { notifyPush } from "@/lib/push";

/**
 * Global Realtime booking notifier:
 *  • Syncs `public.bookings` from Supabase (when signed in) via Realtime.
 *  • Alerts trainers immediately when a new booking arrives.
 *  • Alerts trainees immediately when a trainer accepts / starts / arrives.
 */
export function BookingNotifier() {
  const { session } = useSession();
  const seen = useRef<Map<string, string> | null>(null);
  const role = session?.role ?? "trainee";
  const userId = session?.accountId ?? null;

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;

    const syncCloud = async () => {
      try {
        const rows = await fetchCloudBookings();
        if (cancelled) return;
        const mapped = rows.map(dbRowToBooking);
        const local = getBookings();
        const byId = new Map(local.map((b) => [b.id, b] as const));
        for (const r of mapped) byId.set(r.id, r);
        const merged = [...byId.values()].sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        );
        window.localStorage.setItem("flex.bookings", JSON.stringify(merged));
        window.dispatchEvent(new Event("flex:update"));
      } catch {
        /* ignore offline errors */
      }
    };

    void syncCloud();

    const channel = supabase
      .channel(`bookings-live-${userId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "bookings" },
        (payload) => {
          const row = payload.new as DbBookingRow | undefined;
          if (!row?.id) return;
          void syncCloud();
        },
      )
      .subscribe();

    return () => {
      cancelled = true;
      void supabase.removeChannel(channel);
    };
  }, [userId]);

  useEffect(() => {
    const snapshot = (list: Booking[]) => new Map(list.map((b) => [b.id, b.status]));
    if (!seen.current) seen.current = snapshot(getBookings());

    const check = () => {
      const list = getBookings();
      const prev = seen.current!;
      for (const b of list) {
        const before = prev.get(b.id);
        if (before === b.status) continue;
        if (!before && b.status === "Pending" && role === "trainer") {
          haptic(HAPTIC.start);
          toast.info("New booking request", {
            description: `A trainee booked you — ${b.date} at ${b.time}. Accept it from your dashboard.`,
          });
          void notifyPush("New booking request", `${b.date} at ${b.time} — tap to accept.`, {
            url: "/trainer/dashboard",
          });
        }
        if (before && b.status === "EnRoute" && role !== "trainer") {
          haptic(HAPTIC.start);
          toast.info("Trainer is on the way", {
            description: "Track their live location and ETA on the map.",
          });
          void notifyPush("Trainer is on the way", "Track their live location and ETA.", {
            url: `/track/${b.id}`,
          });
        }
        if (before && b.status === "Arrived" && role !== "trainer") {
          haptic(HAPTIC.complete);
          toast.success("Your trainer has arrived", {
            description: "They're at your door — time to train.",
          });
          void notifyPush("Your trainer has arrived", "They're at your door — time to train.", {
            url: `/track/${b.id}`,
          });
        }
        if (before && b.status === "Accepted" && role !== "trainer") {
          haptic(HAPTIC.complete);
          toast.success("Trainer accepted your booking", {
            description: `Confirmed for ${b.date} at ${b.time}. You can track them live now.`,
          });
          void notifyPush("Booking accepted", `Confirmed for ${b.date} at ${b.time}.`, {
            url: `/track/${b.id}`,
          });
        }
      }
      seen.current = snapshot(list);
    };

    check();
    return onDispatch(check);
  }, [role]);

  return null;
}
