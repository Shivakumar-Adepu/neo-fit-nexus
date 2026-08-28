import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { getBookings, type Booking } from "@/lib/flex-store";
import { onDispatch, useCloudSync } from "@/lib/dispatch";
import { useSession } from "@/lib/auth";
import { useSyncEngine } from "@/lib/sync";

import { haptic, HAPTIC } from "@/lib/haptics";
import { notifyPush } from "@/lib/push";

/**
 * Global booking notifier — keeps both sides of a doorstep booking in sync:
 *  • Trainer gets an alert the moment a trainee books ("someone booked you").
 *  • Trainee gets a confirmation the moment the trainer accepts.
 * Nothing is ever missed: the last seen state is diffed on every dispatch.
 */
export function BookingNotifier() {
  const { session } = useSession();
  const seen = useRef<Map<string, string> | null>(null);
  const role = session?.role ?? "trainee";

  // Keeps this device in step with the shared cloud board, so a booking made
  // on one phone reaches the trainer's phone within a few seconds.
  useCloudSync();
  // Retries anything queued while the device was offline.
  useSyncEngine();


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
