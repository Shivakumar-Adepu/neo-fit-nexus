import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  BellRing,
  Check,
  CheckCircle2,
  LogOut,
  MapPin,
  Navigation,
  Power,
  Radio,
  Star,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { Chip, EmptyState, FlexButton, GlassCard, Screen, Title } from "@/components/flex/ui";
import { WORKOUT_MAP } from "@/lib/flex-data";
import { inr, type Booking } from "@/lib/flex-store";
import { signOut, useSession } from "@/lib/auth";
import {
  fetchMyTrainerProfile,
  setTrainerAvailability,
  trainerPhoto,
  trainerSpeciality,
  type PublicTrainer,
} from "@/lib/trainers";
import {
  acceptCloudBooking,
  pushCloudTrainerLocation,
  updateCloudBookingStatus,
} from "@/lib/bookings-db";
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
      { title: "Trainer Dashboard — Genki" },
      {
        name: "description",
        content:
          "Live job feed for Genki trainers: accept doorstep bookings, control your availability and stream GPS location.",
      },
      { property: "og:title", content: "Trainer Dashboard — Genki" },
      { property: "og:description", content: "Manage availability, accept bookings and go live with GPS." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: TrainerDashboard,
});

function TrainerDashboard() {
  const navigate = useNavigate();
  const { ready, session } = useSession();
  const bookings = useDispatchBookings();
  const [trainer, setTrainer] = useState<PublicTrainer | null>(null);
  const [toggling, setToggling] = useState(false);

  const isRealTrainer = !!session?.accountId && session.role === "trainer";
  const isGuestTrainer = !!session?.demo && session.role === "trainer";

  useEffect(() => {
    if (!session?.accountId || session.role !== "trainer") return;
    void fetchMyTrainerProfile(session.accountId)
      .then(setTrainer)
      .catch(() => undefined);
  }, [session?.accountId, session?.role]);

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
        description: `${WORKOUT_MAP[b.workoutId]?.name ?? b.workoutId} · ${b.address.area} · ${inr(b.total)}`,
        icon: <BellRing className="size-4 text-crimson" />,
      });
    });
  }, [pending]);

  async function toggleAvailability() {
    if (!session?.accountId || !trainer || toggling) return;
    setToggling(true);
    try {
      const next = await setTrainerAvailability(session.accountId, !trainer.is_available);
      setTrainer(next);
      haptic(12);
      toast.success(
        next.is_available
          ? "You are now AVAILABLE — clients can see and book you."
          : "You are now OFFLINE — hidden from new bookings.",
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update availability.");
    } finally {
      setToggling(false);
    }
  }

  if (ready && !isRealTrainer && !isGuestTrainer) {
    return (
      <Screen className="flex flex-col items-center justify-center gap-4 text-center">
        <span className="grid size-16 place-items-center rounded-full bg-primary/15 text-crimson">
          <Radio className="size-7" />
        </span>
        <h1 className="font-display text-3xl uppercase">Trainer Sign-In Required</h1>
        <p className="max-w-xs text-sm text-muted-foreground">
          Join as a Genki trainer to appear live for clients and manage incoming doorstep bookings.
        </p>
        <div className="flex w-full max-w-xs flex-col gap-3">
          <Link to="/signup/$role" params={{ role: "trainer" }}>
            <FlexButton>Join as Trainer</FlexButton>
          </Link>
          <Link to="/login">
            <FlexButton variant="glass">Log in to Trainer Account</FlexButton>
          </Link>
        </div>
      </Screen>
    );
  }

  return (
    <Screen>
      <div className="flex items-start justify-between gap-2">
        <Title sub="Live requests from clients nearby. Control your availability below.">
          Trainer Dashboard
        </Title>
        <button
          type="button"
          onClick={() => {
            void signOut().then(() => navigate({ to: "/welcome" }));
          }}
          aria-label="Log out"
          className="tap grid size-10 shrink-0 place-items-center rounded-2xl glass"
        >
          <LogOut className="size-4" />
        </button>
      </div>

      {trainer && (
        <GlassCard glow={trainer.is_available} className="mb-5">
          <div className="flex items-center gap-3">
            <img
              src={trainerPhoto(trainer)}
              alt={trainer.name}
              className="size-14 shrink-0 rounded-2xl object-cover"
            />
            <div className="min-w-0 flex-1">
              <h2 className="truncate font-display text-lg uppercase">{trainer.name}</h2>
              <p className="truncate text-xs text-crimson">{trainerSpeciality(trainer)}</p>
              <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                <Star className="size-3 fill-crimson text-crimson" />{" "}
                {Number(trainer.rating).toFixed(1)} · {trainer.city} · ₹{trainer.fee}
              </p>
            </div>
            <button
              type="button"
              disabled={toggling}
              onClick={() => void toggleAvailability()}
              aria-pressed={trainer.is_available}
              className={`tap flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold uppercase ${
                trainer.is_available
                  ? "bg-success/20 text-success"
                  : "bg-white/10 text-muted-foreground"
              }`}
            >
              <Power className="size-3.5" />
              {trainer.is_available ? "Active" : "Offline"}
            </button>
          </div>
          <p className="mt-2 text-[11px] text-muted-foreground">
            {trainer.is_available
              ? "Your profile is LIVE — trainees can see and book you right now."
              : "Hidden from new bookings until you switch back to Active."}
          </p>
        </GlassCard>
      )}

      <div className="mb-5 flex items-center gap-2">
        <span className="relative flex size-2.5">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-success/70" />
          <span className="relative inline-flex size-2.5 rounded-full bg-success" />
        </span>
        <p className="text-xs tracking-widest text-muted-foreground uppercase">
          {pending.length} new request{pending.length === 1 ? "" : "s"}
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
          message="You'll get a live alert here the moment a client books a session."
        />
      )}

      <div className="space-y-4">
        <AnimatePresence initial={false}>
          {jobs.map((b) => (
            <JobCard
              key={b.id}
              booking={b}
              live={liveId === b.id}
              trainerUserId={session?.accountId ?? null}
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
  trainerUserId,
  onLive,
}: {
  booking: Booking;
  live: boolean;
  trainerUserId: string | null;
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
    const existing = readTrainerFeed(booking.id);
    let start = existing?.pos ?? offsetKm(dest, 2.2, 2.6);
    const startKm = haversineKm(start, dest);
    if (startKm < 0.25 || (existing?.source !== "gps" && startKm > 25)) {
      start = offsetKm(dest, 2.2, 2.6);
    }
    setPos(start);
    publishTrainerFeed({ bookingId: booking.id, pos: start, at: Date.now(), source: "simulated" });
    if (trainerUserId) void pushCloudTrainerLocation(booking.id, start, "simulated").catch(() => undefined);

    const timer = window.setInterval(() => {
      if (gpsRef.current) return;
      start = {
        lat: start.lat + (dest.lat - start.lat) * 0.08,
        lng: start.lng + (dest.lng - start.lng) * 0.08,
      };
      setPos(start);
      publishTrainerFeed({ bookingId: booking.id, pos: start, at: Date.now(), source: "simulated" });
      if (trainerUserId) void pushCloudTrainerLocation(booking.id, start, "simulated").catch(() => undefined);
    }, 3000);

    if ("geolocation" in navigator) {
      watchId = navigator.geolocation.watchPosition(
        (p) => {
          gpsRef.current = true;
          setGps(true);
          const next = { lat: p.coords.latitude, lng: p.coords.longitude };
          setPos(next);
          publishTrainerFeed({ bookingId: booking.id, pos: next, at: Date.now(), source: "gps" });
          if (trainerUserId) void pushCloudTrainerLocation(booking.id, next, "gps").catch(() => undefined);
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
  }, [live, booking.id, dest, trainerUserId]);

  const km = pos ? haversineKm(pos, dest) : null;
  const stage = stageOf(booking.status, live);

  useEffect(() => {
    if (km === null || !live) return;
    if (km < 0.08 && booking.status !== "Arrived") {
      setBookingStage(booking.id, "Arrived");
      if (trainerUserId) void updateCloudBookingStatus(booking.id, "Arrived").catch(() => undefined);
    } else if (km >= 0.08 && booking.status === "Accepted") {
      setBookingStage(booking.id, "EnRoute");
      if (trainerUserId) void updateCloudBookingStatus(booking.id, "EnRoute").catch(() => undefined);
    }
  }, [km, live, booking.id, booking.status, trainerUserId]);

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
              {WORKOUT_MAP[booking.workoutId]?.name ?? booking.workoutId}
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
          {booking.trainerName && <Chip>{booking.trainerName}</Chip>}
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
            onClick={async () => {
              haptic(18);
              acceptBooking(booking.id);
              if (trainerUserId) {
                try {
                  await acceptCloudBooking(booking.id, trainerUserId);
                } catch (err) {
                  toast.error(err instanceof Error ? err.message : "Could not sync accept.");
                  return;
                }
              }
              toast.success("Booking accepted · client notified");
            }}
          >
            <Check className="size-4" /> Accept Booking
          </FlexButton>
        ) : booking.status === "Arrived" ? (
          <FlexButton
            className="mt-4"
            onClick={async () => {
              haptic(18);
              setBookingStage(booking.id, "Completed");
              if (trainerUserId) {
                await updateCloudBookingStatus(booking.id, "Completed").catch(() => undefined);
              }
              toast.success("Session marked Completed!");
            }}
          >
            <CheckCircle2 className="size-4" /> Complete Session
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
              if (trainerUserId) {
                void updateCloudBookingStatus(booking.id, "EnRoute").catch(() => undefined);
              }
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
