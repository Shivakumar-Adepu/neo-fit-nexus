import { createFileRoute } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { BellRing, Check, MapPin, Navigation, Radio, Wallet } from "lucide-react";
import { toast } from "sonner";
import { Chip, EmptyState, FlexButton, GlassCard, Screen, Title } from "@/components/flex/ui";
import { TRAINER_MAP, WORKOUT_MAP } from "@/lib/flex-data";
import { inr, type Booking } from "@/lib/flex-store";
import { haptic } from "@/lib/haptics";
import { BookingTimeline, stageOf } from "@/components/flex/booking-timeline";
import { SyncBadge } from "@/components/flex/sync-badge";
import { PushToggle } from "@/components/flex/push-toggle";
import {
  DEFAULT_DEST,
  acceptBooking,
  setBookingStage,
  etaMinutes,
  haversineKm,
  offsetKm,
  publishTrainerFeed,
  readTrainerFeed,
  useDispatchBookings,
  type LatLng,
} from "@/lib/dispatch";

export const Route = createFileRoute("/trainer/dashboard")({
  head: () => ({
    meta: [
      { title: "Trainer Dashboard — Flex" },
      {
        name: "description",
        content:
          "Live job feed for Flex trainers: accept doorstep bookings and stream your location to the client.",
      },
      { property: "og:title", content: "Trainer Dashboard — Flex" },
      { property: "og:description", content: "Accept bookings and go live with GPS tracking." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: TrainerDashboard,
});

function TrainerDashboard() {
  const bookings = useDispatchBookings();
  const jobs = bookings.filter(
    (b) =>
      b.status === "Pending" ||
      b.status === "Accepted" ||
      b.status === "EnRoute" ||
      b.status === "Arrived",
  );
  const pending = jobs.filter((b) => b.status === "Pending");
  const seen = useRef<Set<string>>(new Set());
  const [liveId, setLiveId] = useState<string | null>(null);

  useEffect(() => {
    pending.forEach((b) => {
      if (seen.current.has(b.id)) return;
      seen.current.add(b.id);
      haptic([12, 40, 12]);
      toast("New booking request", {
        description: `${WORKOUT_MAP[b.workoutId]?.name} · ${b.address.area} · ${inr(b.total)}`,
        icon: <BellRing className="size-4 text-crimson" />,
      });
    });
  }, [pending]);

  return (
    <Screen>
      <Title sub="Live requests from clients nearby. Lock a job to start tracking.">
        Trainer Dashboard
      </Title>

      <div className="mb-5 flex items-center gap-2">
        <span className="relative flex size-2.5">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-success/70" />
          <span className="relative inline-flex size-2.5 rounded-full bg-success" />
        </span>
        <p className="text-xs tracking-widest text-muted-foreground uppercase">
          Online · {pending.length} new request{pending.length === 1 ? "" : "s"}
        </p>
        <SyncBadge className="ml-auto" />
      </div>

      <div className="mb-5">
        <PushToggle />
      </div>

      {jobs.length === 0 && (
        <EmptyState
          icon={<Radio className="size-7" />}
          title="No active jobs"
          message="You'll get a live alert here the moment a client completes a UPI payment."
        />
      )}

      <div className="space-y-4">
        <AnimatePresence initial={false}>
          {jobs.map((b) => (
            <JobCard
              key={b.id}
              booking={b}
              live={liveId === b.id}
              onLive={() => setLiveId(b.id)}
            />
          ))}
        </AnimatePresence>
      </div>
    </Screen>
  );
}

function JobCard({
  booking,
  live,
  onLive,
}: {
  booking: Booking;
  live: boolean;
  onLive: () => void;
}) {
  const destLat = booking.dest?.lat ?? DEFAULT_DEST.lat;
  const destLng = booking.dest?.lng ?? DEFAULT_DEST.lng;
  const dest: LatLng = useMemo(() => ({ lat: destLat, lng: destLng }), [destLat, destLng]);
  const [pos, setPos] = useState<LatLng | null>(() => readTrainerFeed(booking.id)?.pos ?? null);
  const [gps, setGps] = useState(false);
  const gpsRef = useRef(false);

  useEffect(() => {
    if (!live) return;
    let watchId: number | null = null;
    // Start 2.2 km north, 2.6 km east (~3.4 km away) so the simulated route
    // moves smoothly toward the client instead of spawning at the doorstep
    // or inheriting stale coordinates from a different city.
    const existing = readTrainerFeed(booking.id);
    let start = existing?.pos ?? offsetKm(dest, 2.2, 2.6);
    const startKm = haversineKm(start, dest);
    if (startKm < 0.25 || (existing?.source !== "gps" && startKm > 25)) {
      start = offsetKm(dest, 2.2, 2.6);
    }
    setPos(start);
    publishTrainerFeed({ bookingId: booking.id, pos: start, at: Date.now(), source: "simulated" });

    const timer = window.setInterval(() => {
      if (gpsRef.current) return;
      start = {
        lat: start.lat + (dest.lat - start.lat) * 0.08,
        lng: start.lng + (dest.lng - start.lng) * 0.08,
      };
      setPos(start);
      publishTrainerFeed({
        bookingId: booking.id,
        pos: start,
        at: Date.now(),
        source: "simulated",
      });
    }, 2000);

    if ("geolocation" in navigator) {
      watchId = navigator.geolocation.watchPosition(
        (p) => {
          gpsRef.current = true;
          setGps(true);
          const next = { lat: p.coords.latitude, lng: p.coords.longitude };
          setPos(next);
          publishTrainerFeed({ bookingId: booking.id, pos: next, at: Date.now(), source: "gps" });
        },
        () => {
          gpsRef.current = false;
          setGps(false);
        },
        { enableHighAccuracy: true, maximumAge: 2000, timeout: 10000 },
      );
    }
    return () => {
      window.clearInterval(timer);
      if (watchId !== null) navigator.geolocation.clearWatch(watchId);
    };
  }, [live, booking.id, dest]);

  const km = pos ? haversineKm(pos, dest) : null;
  const stage = stageOf(booking.status, live);

  // Auto-completes the timeline for both devices when the trainer reaches the door.
  useEffect(() => {
    if (km === null || !live) return;
    if (km < 0.08) {
      if (booking.status !== "Arrived") setBookingStage(booking.id, "Arrived");
    } else if (booking.status === "Accepted") {
      setBookingStage(booking.id, "EnRoute");
    }
  }, [km, live, booking.id, booking.status]);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
    >
      <GlassCard glow={booking.status === "Pending"}>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="truncate font-display text-xl uppercase">
              {WORKOUT_MAP[booking.workoutId]?.name}
            </h3>
            <p className="text-sm text-muted-foreground">
              {booking.date} · {booking.time} · {booking.participants} pax
            </p>
          </div>
          <p className="font-display text-2xl text-grad">{inr(booking.total)}</p>
        </div>

        <p className="mt-3 flex items-start gap-2 text-sm">
          <MapPin className="mt-0.5 size-4 shrink-0 text-crimson" />
          <span className="text-muted-foreground">
            {booking.address.flat}, {booking.address.area}, {booking.address.city}
          </span>
        </p>

        <BookingTimeline className="mt-5" stage={stage} />

        <div className="mt-4 flex flex-wrap gap-2">
          <Chip
            tone={
              booking.status === "Arrived" || booking.status === "Completed"
                ? "green"
                : booking.status === "Accepted" || booking.status === "EnRoute"
                  ? "red"
                  : undefined
            }
          >
            {booking.status === "Pending"
              ? "Awaiting Accept"
              : booking.status === "EnRoute"
                ? "En Route"
                : booking.status}
          </Chip>
          <Chip>{TRAINER_MAP[booking.trainerId]?.name ?? "Unassigned"}</Chip>
          {booking.paymentRef && (
            <Chip tone="green">
              <Wallet className="mr-1 inline size-3" /> UPI paid
            </Chip>
          )}
          {km !== null && (
            <Chip>
              {km.toFixed(1)} km · {etaMinutes(km)} min
            </Chip>
          )}
          {live && <Chip tone="red">{gps ? "GPS live" : "Simulated route"}</Chip>}
        </div>

        {booking.status === "Pending" ? (
          <FlexButton
            className="mt-4 animate-glowpulse"
            onClick={() => {
              haptic(18);
              acceptBooking(booking.id);
              toast.success("Booking accepted · client notified");
            }}
          >
            <Check className="size-4" /> Accept Booking
          </FlexButton>
        ) : live ? (
          <p className="mt-4 flex items-center justify-center gap-2 rounded-2xl bg-success/12 py-3 text-sm font-bold text-success">
            <Navigation className="size-4" /> Streaming your location
          </p>
        ) : (
          <FlexButton
            variant="glass"
            className="mt-4"
            onClick={() => {
              haptic(14);
              onLive();
              setBookingStage(booking.id, "EnRoute");
              toast.success("You're on the way · live tracking started");
            }}
          >
            <Navigation className="size-4" /> Start trip
          </FlexButton>
        )}
      </GlassCard>
    </motion.div>
  );
}
