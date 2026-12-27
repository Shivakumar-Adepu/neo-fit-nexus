import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import { Suspense, lazy, useEffect, useMemo, useState } from "react";
import { ArrowLeft, Loader2, MapPin, Phone, Radio, Star, Timer } from "lucide-react";
import { Chip, FlexButton, GlassCard } from "@/components/flex/ui";
import { WORKOUT_MAP } from "@/lib/flex-data";
import { supabase } from "@/integrations/supabase/client";
import { dbRowToBooking, dbRowToFeed, fetchCloudBookingById, type DbBookingRow } from "@/lib/bookings-db";
import { trainerPhoto, trainerSpeciality, useActiveTrainers } from "@/lib/trainers";
import { inr, useHydrated, type Booking } from "@/lib/flex-store";
import { haptic } from "@/lib/haptics";
import { BookingTimeline, stageOf } from "@/components/flex/booking-timeline";
import { SyncBadge } from "@/components/flex/sync-badge";
import {
  DEFAULT_DEST,
  setBookingStage,
  bearing,
  etaMinutes,
  haversineKm,
  useLiveBooking,
  type LatLng,
} from "@/lib/dispatch";

const LiveMap = lazy(() => import("@/components/flex/live-map"));

export const Route = createFileRoute("/track/$bookingId")({
  head: () => ({
    meta: [
      { title: "Live Trainer Tracking — Genki" },
      {
        name: "description",
        content:
          "Watch your Genki trainer move toward your door in real time with live ETA, distance and one-tap calling.",
      },
      { property: "og:title", content: "Live Trainer Tracking — Genki" },
      { property: "og:description", content: "Rapido-style live tracking for doorstep training." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Track,
});

function Track() {
  const { bookingId } = Route.useParams();
  const navigate = useNavigate();
  const hydrated = useHydrated();
  const { booking: localBooking, feed: localFeed } = useLiveBooking(bookingId);
  const { trainers: liveTrainers } = useActiveTrainers();
  const [cloudBooking, setCloudBooking] = useState<Booking | null>(null);
  const [cloudFeed, setCloudFeed] = useState<ReturnType<typeof dbRowToFeed>>(null);
  const [prev, setPrev] = useState<LatLng | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    let cancelled = false;
    const apply = (row: DbBookingRow | null) => {
      if (cancelled || !row) return;
      setCloudBooking(dbRowToBooking(row));
      setCloudFeed(dbRowToFeed(row));
    };
    void fetchCloudBookingById(bookingId).then(apply).catch(() => undefined);

    const channel = supabase
      .channel(`track-booking-${bookingId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "bookings", filter: `id=eq.${bookingId}` },
        (payload) => apply(payload.new as DbBookingRow),
      )
      .subscribe();
    return () => {
      cancelled = true;
      void supabase.removeChannel(channel);
    };
  }, [bookingId]);

  const booking = cloudBooking ?? localBooking;
  const feed = cloudFeed ?? localFeed;

  const dest = booking?.dest ?? DEFAULT_DEST;
  const trainer = feed?.pos ?? null;

  useEffect(() => {
    if (!feed) return;
    setNowMs(Date.now());
    const t = window.setInterval(() => setNowMs(Date.now()), 15000);
    return () => window.clearInterval(t);
  }, [feed]);

  useEffect(() => {
    if (trainer) setPrev((p) => (p && p.lat === trainer.lat && p.lng === trainer.lng ? p : trainer));
  }, [trainer]);

  const km = trainer ? haversineKm(trainer, dest) : null;
  const heading = useMemo(
    () => (trainer && prev ? bearing(prev, trainer) : 0),
    [trainer, prev],
  );
  const moving = !!trainer && !!feed && nowMs - feed.at < 120000;
  const arrived =
    booking?.status === "Arrived" ||
    booking?.status === "Completed" ||
    (km !== null && km < 0.08);
  const stage = stageOf(booking?.status ?? "Pending", moving);

  // The map is the source of truth for arrival: once the trainer is at the
  // door the timeline completes on both devices automatically.
  useEffect(() => {
    if (!booking || km === null) return;
    if (km < 0.08 && booking.status !== "Arrived" && booking.status !== "Completed") {
      setBookingStage(booking.id, "Arrived");
    } else if (km >= 0.08 && booking.status === "Accepted" && moving) {
      setBookingStage(booking.id, "EnRoute");
    }
  }, [booking, km, moving]);

  if (!hydrated) {
    return (
      <main className="grid min-h-dvh place-items-center">
        <Loader2 className="size-6 animate-spin text-crimson" />
      </main>
    );
  }

  if (!booking) {
    return (
      <main className="grid min-h-dvh place-items-center px-6 text-center">
        <div>
          <h1 className="font-display text-2xl uppercase">Booking not found</h1>
          <FlexButton className="mt-5" onClick={() => navigate({ to: "/bookings" })}>
            Back to bookings
          </FlexButton>
        </div>
      </main>
    );
  }

  const t = liveTrainers.find((x) => x.id === (booking.trainerRecordId ?? booking.trainerId));
  const trainerName = t?.name ?? booking.trainerName ?? "Your trainer";
  const trainerPhone = t?.phone ?? booking.trainerPhone;
  const waiting = booking.status === "Pending";

  return (
    <main className="relative min-h-dvh">
      <div className="fixed inset-0">
        <Suspense
          fallback={
            <div className="grid size-full place-items-center bg-black">
              <Loader2 className="size-6 animate-spin text-crimson" />
            </div>
          }
        >
          <LiveMap
            dest={dest}
            trainer={trainer}
            heading={heading}
            trainerName={trainerName}
          />
        </Suspense>
        <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-background to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-72 bg-gradient-to-t from-background via-background/80 to-transparent" />
      </div>

      <header className="relative z-10 flex items-center gap-3 px-5 pt-6">
        <button
          onClick={() => navigate({ to: "/bookings" })}
          aria-label="Go back"
          className="tap grid size-11 shrink-0 place-items-center rounded-2xl glass-strong"
        >
          <ArrowLeft className="size-5" />
        </button>
        <div className="min-w-0">
          <p className="text-[10px] font-bold tracking-[0.2em] text-crimson uppercase">
            {WORKOUT_MAP[booking.workoutId]?.name} · {inr(booking.total)}
          </p>
          <h1 className="truncate font-display text-xl uppercase">Live tracking</h1>
        </div>
        <SyncBadge className="ml-auto shrink-0" />
      </header>

      <div className="relative z-10 mt-[45vh] px-5 pb-8">
        <AnimatePresence mode="wait">
          {waiting ? (
            <motion.div
              key="wait"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <GlassCard glow className="text-center">
                <div className="animate-glowpulse mx-auto mb-3 grid size-14 place-items-center rounded-full bg-primary/15 text-crimson">
                  <Radio className="size-6" />
                </div>
                <h2 className="font-display text-2xl uppercase">Finding your trainer</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Payment confirmed. Your request is broadcasting to certified trainers nearby.
                </p>
                <BookingTimeline
                  className="mt-6"
                  stage={stage}
                  eta="Waiting for a trainer to accept"
                />
                <FlexButton
                  variant="glass"
                  className="mt-5"
                  onClick={() => navigate({ to: "/trainer/dashboard" })}
                >
                  Open trainer dashboard
                </FlexButton>
              </GlassCard>
            </motion.div>
          ) : (
            <motion.div
              key="live"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: "spring", stiffness: 150, damping: 20 }}
            >
              <GlassCard glow>
                <BookingTimeline
                  className="mb-5"
                  stage={stage}
                  eta={
                    arrived
                      ? "Your trainer is at your door"
                      : km !== null
                        ? `About ${etaMinutes(km)} min away · ${km.toFixed(1)} km`
                        : "Trainer accepted · waiting for trip start"
                  }
                />
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[10px] tracking-[0.2em] text-muted-foreground uppercase">
                      {arrived ? "Arrived" : trainer ? "Arriving in" : "Trainer accepted"}
                    </p>
                    <p className="font-display text-4xl text-grad">
                      {arrived ? "At your door" : km !== null ? `${etaMinutes(km)} min` : "--"}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] tracking-[0.2em] text-muted-foreground uppercase">
                      Distance
                    </p>
                    <p className="font-display text-2xl">
                      {km !== null ? `${km.toFixed(1)} km` : "--"}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-3 border-t border-border pt-4">
                  <img
                    src={trainerPhoto(t)}
                    alt={trainerName}
                    loading="lazy"
                    width={512}
                    height={512}
                    className="size-14 shrink-0 rounded-2xl object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <h2 className="truncate font-display text-lg uppercase">
                      {trainerName}
                    </h2>
                    <p className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Star className="size-3.5 fill-crimson text-crimson" />{" "}
                      {t ? `${Number(t.rating).toFixed(1)} · ${trainerSpeciality(t)}` : "Verified Trainer"}
                    </p>
                    {trainerPhone && (
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        +91 {trainerPhone}
                      </p>
                    )}
                  </div>
                  {trainerPhone && (
                    <a
                      href={`tel:+91${trainerPhone}`}
                      onClick={() => haptic(16)}
                      aria-label={`Call ${trainerName}`}
                      className="tap grid size-12 shrink-0 place-items-center rounded-2xl grad-red text-primary-foreground"
                    >
                      <Phone className="size-5" />
                    </a>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <Chip tone="red">
                    <Timer className="mr-1 inline size-3" />
                    {feed?.source === "gps" ? "Live GPS" : trainer ? "Live route" : "Waiting for trip start"}
                  </Chip>
                  <Chip>
                    <MapPin className="mr-1 inline size-3" />
                    {booking.address.area}
                  </Chip>
                  <Chip>{booking.status === "EnRoute" ? "En Route" : booking.status}</Chip>
                </div>
              </GlassCard>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}
