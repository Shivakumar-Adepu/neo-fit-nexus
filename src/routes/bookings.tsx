import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { PushToggle } from "@/components/flex/push-toggle";
import { motion } from "motion/react";
import { CalendarClock, MapPin, Navigation, Repeat, Star } from "lucide-react";
import { BottomNav } from "@/components/flex/bottom-nav";
import {
  Chip,
  EmptyState,
  FlexButton,
  GlassCard,
  Screen,
  Skeleton,
  Title,
} from "@/components/flex/ui";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { WORKOUT_MAP, DURATIONS } from "@/lib/flex-data";
import { trainerPhoto, trainerSpeciality, useActiveTrainers } from "@/lib/trainers";
import { inr, useFlex, type Booking } from "@/lib/flex-store";

export const Route = createFileRoute("/bookings")({
  head: () => ({
    meta: [
      { title: "My Bookings — Genki" },
      {
        name: "description",
        content: "Track upcoming and completed doorstep training sessions on your Genki timeline.",
      },
      { property: "og:title", content: "My Bookings — Genki" },
      {
        property: "og:description",
        content: "Your Genki training timeline: trainers, dates, status and pricing.",
      },
    ],
  }),
  component: Bookings,
});

function Bookings() {
  const { hydrated, bookings } = useFlex();
  const { trainers: liveTrainers } = useActiveTrainers();
  const navigate = useNavigate();
  const [selected, setSelected] = useState<Booking | null>(null);
  const trackable = (s: Booking["status"]) =>
    s === "Pending" || s === "Accepted" || s === "EnRoute" || s === "Arrived";
  const findTrainer = (b: Booking) =>
    liveTrainers.find((t) => t.id === (b.trainerRecordId ?? b.trainerId));

  return (
    <>
      <Screen>
        <Title sub="Every session you've booked, in one timeline.">My Bookings</Title>

        <div className="mb-4 -mt-2">
          <PushToggle />
        </div>

        {!hydrated && (
          <div className="space-y-4">
            <Skeleton className="h-36 w-full" />
            <Skeleton className="h-36 w-full" />
          </div>
        )}

        {hydrated && bookings.length === 0 && (
          <EmptyState
            icon={<CalendarClock className="size-7" />}
            title="No sessions yet"
            message="Book a certified trainer to your doorstep and your timeline will fill up fast."
            action={
              <Link to="/doorstep" className="w-full">
                <FlexButton className="mt-2">Book your first session</FlexButton>
              </Link>
            }
          />
        )}

        {hydrated && bookings.length > 0 && (
          <div className="relative space-y-4 pl-6">
            <div className="absolute top-2 bottom-2 left-[7px] w-px bg-gradient-to-b from-primary via-primary/30 to-transparent" />
            {bookings.map((b, i) => {
              const trainer = findTrainer(b);
              const tName = trainer?.name ?? b.trainerName ?? "Assigned Trainer";
              const workout = WORKOUT_MAP[b.workoutId];
              const duration = DURATIONS.find((d) => d.id === b.durationId);
              return (
                <motion.div
                  key={b.id}
                  initial={{ opacity: 0, x: 18 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.06 }}
                  className="relative"
                >
                  <span className="animate-glowpulse absolute top-6 -left-6 size-3.5 rounded-full grad-red" />
                  <GlassCard whileHover={{ y: -4 }}>
                    <div className="flex items-start gap-3">
                      <img
                        src={trainerPhoto(trainer)}
                        alt={tName}
                        loading="lazy"
                        width={512}
                        height={512}
                        className="size-14 shrink-0 rounded-2xl object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="truncate font-display text-lg uppercase">
                            {workout?.name}
                          </h3>
                          <Chip
                            tone={
                              b.status === "Completed" || b.status === "Arrived"
                                ? "green"
                                : "red"
                            }
                          >
                            {b.status === "EnRoute" ? "En Route" : b.status}
                          </Chip>
                        </div>
                        <p className="truncate text-sm text-muted-foreground">
                          {tName} · {duration?.label}
                        </p>
                        <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                          <CalendarClock className="size-3.5 shrink-0" />
                          {b.date} · {b.time}
                        </p>
                        <p className="mt-1 flex items-center gap-1 truncate text-xs text-muted-foreground">
                          <MapPin className="size-3.5 shrink-0" />
                          {b.address.area}, {b.address.city}
                        </p>
                      </div>
                    </div>
                    <div className="mt-4 flex items-center justify-between gap-3">
                      <p className="font-display text-xl">{inr(b.total)}</p>
                      <div className="flex gap-2">
                        <FlexButton
                          size="md"
                          variant="glass"
                          className="w-auto px-4"
                          onClick={() => setSelected(b)}
                        >
                          Details
                        </FlexButton>
                        {trackable(b.status) ? (
                          <FlexButton
                            size="md"
                            className="w-auto px-4"
                            onClick={() =>
                              navigate({
                                to: "/track/$bookingId",
                                params: { bookingId: b.id },
                              })
                            }
                          >
                            <Navigation className="size-4" /> Track
                          </FlexButton>
                        ) : (
                          <FlexButton
                            size="md"
                            className="w-auto px-4"
                            onClick={() => navigate({ to: "/doorstep" })}
                          >
                            <Repeat className="size-4" /> Again
                          </FlexButton>
                        )}
                      </div>
                    </div>
                    <p className="mt-3 flex items-center gap-1 text-xs text-muted-foreground">
                      <Star className="size-3.5 fill-crimson text-crimson" />
                      {trainer ? `${Number(trainer.rating).toFixed(1)} · ${trainerSpeciality(trainer)}` : "Verified Trainer"}
                    </p>
                  </GlassCard>
                </motion.div>
              );
            })}
          </div>
        )}
      </Screen>
      <Dialog open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-w-[22rem] rounded-3xl">
          {selected && (() => {
            const tr = findTrainer(selected);
            const wk = WORKOUT_MAP[selected.workoutId];
            const dur = DURATIONS.find((d) => d.id === selected.durationId);
            const landmark = selected.address.landmark?.replace(/^near\s+/i, "").trim();
            return (
              <>
                <DialogHeader>
                  <DialogTitle className="font-display text-2xl uppercase">
                    {wk?.name ?? selected.workoutId}
                  </DialogTitle>
                  <DialogDescription>
                    {tr?.name ?? selected.trainerName ?? "Assigned Trainer"} · {dur?.label ?? selected.durationId}
                  </DialogDescription>
                </DialogHeader>
                <div className="divide-y divide-border/60 text-sm">
                  <div className="flex justify-between py-2">
                    <span className="text-muted-foreground">Status</span>
                    <span className="font-semibold">
                      {selected.status === "EnRoute" ? "En Route" : selected.status}
                    </span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-muted-foreground">When</span>
                    <span className="font-semibold">
                      {selected.date} · {selected.time}
                    </span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-muted-foreground">Participants</span>
                    <span className="font-semibold">
                      {selected.participants} {selected.participants === 1 ? "person" : "people"}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4 py-2">
                    <span className="text-muted-foreground">Address</span>
                    <span className="text-right font-semibold">
                      {[selected.address.flat, selected.address.area, selected.address.city]
                        .filter(Boolean)
                        .join(", ")}
                      {landmark ? ` (Near ${landmark})` : ""}
                    </span>
                  </div>
                  {selected.paymentRef && (
                    <div className="flex justify-between py-2">
                      <span className="text-muted-foreground">Payment Ref</span>
                      <span className="font-semibold">{selected.paymentRef}</span>
                    </div>
                  )}
                  <div className="flex justify-between py-2">
                    <span className="text-muted-foreground">Total</span>
                    <span className="font-display text-lg text-grad">{inr(selected.total)}</span>
                  </div>
                </div>
                <div className="mt-2 flex gap-2">
                  <FlexButton
                    size="md"
                    variant="glass"
                    onClick={() => {
                      const id = selected.id;
                      setSelected(null);
                      navigate({ to: "/receipt/$bookingId", params: { bookingId: id } });
                    }}
                  >
                    Receipt
                  </FlexButton>
                  {trackable(selected.status) && (
                    <FlexButton
                      size="md"
                      onClick={() => {
                        const id = selected.id;
                        setSelected(null);
                        navigate({ to: "/track/$bookingId", params: { bookingId: id } });
                      }}
                    >
                      <Navigation className="size-4" /> Track
                    </FlexButton>
                  )}
                </div>
              </>
            );
          })()}
        </DialogContent>
      </Dialog>

      <BottomNav />
    </>
  );
}
