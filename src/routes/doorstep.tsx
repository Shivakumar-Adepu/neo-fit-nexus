import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  Clock,
  CreditCard,
  Locate,
  MapPin,
  Minus,
  Phone,
  Plus,
  Star,
  Users,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { getPosition, resolveAddress } from "@/lib/geocode";
import { AddressSearch } from "@/components/flex/address-search";
import {
  Chip,
  Field,
  FlexButton,
  FlexInput,
  GlassCard,
  ProgressBar,
} from "@/components/flex/ui";
import {
  DURATIONS,
  TIME_SLOTS,
  UNAVAILABLE,
  WORKOUTS,
} from "@/lib/flex-data";
import { trainerPhoto, trainerSpeciality, useActiveTrainers } from "@/lib/trainers";
import { inr, useFlex } from "@/lib/flex-store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/doorstep")({
  head: () => ({
    meta: [
      { title: "Book a Doorstep Trainer — Genki" },
      {
        name: "description",
        content:
          "Pick your workout, duration, trainer and time slot. Certified Genki trainers come to your home.",
      },
      { property: "og:title", content: "Book a Doorstep Trainer — Genki" },
      {
        property: "og:description",
        content: "An eight-step booking flow for certified trainers at your door.",
      },
    ],
  }),
  component: Doorstep,
});

const STEPS = [
  "Booking Mode",
  "Workout Type",
  "Duration",
  "Participants",
  "Trainer",
  "Schedule",
  "Address",
  "Review",
];

export type Draft = {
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
};

function nextDays(count: number) {
  return Array.from({ length: count }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return d;
  });
}

function Doorstep() {
  const navigate = useNavigate();
  const { user } = useFlex();
  const [step, setStep] = useState(0);
  const [mode, setMode] = useState<"now" | "schedule" | null>(null);
  const [workoutId, setWorkoutId] = useState("");
  const [durationId, setDurationId] = useState("");
  const [participants, setParticipants] = useState(1);
  const [trainerId, setTrainerId] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [address, setAddress] = useState({ flat: "", area: "", city: "", landmark: "" });

  useEffect(() => {
    const pre = window.sessionStorage.getItem("flex.preselectedTrainer");
    if (pre) {
      setTrainerId(pre);
      window.sessionStorage.removeItem("flex.preselectedTrainer");
    }
  }, []);

  const duration = DURATIONS.find((d) => d.id === durationId);
  const base = duration?.price ?? 0;
  const extra = base ? Math.round(base * 0.4) * (participants - 1) : 0;
  const fee = base ? 49 : 0;
  const total = base + extra + fee;

  const { trainers: liveTrainers, loading: trainersLoading } = useActiveTrainers();

  const trainers = useMemo(
    () =>
      user?.gender === "female"
        ? liveTrainers
        : liveTrainers.filter((t) => t.gender !== "female"),
    [liveTrainers, user?.gender],
  );
  const selectedTrainer = useMemo(
    () => trainers.find((t) => t.id === trainerId) ?? liveTrainers.find((t) => t.id === trainerId) ?? null,
    [trainers, liveTrainers, trainerId],
  );

  const canNext = [
    !!mode,
    !!workoutId,
    !!durationId,
    participants >= 1,
    !!trainerId,
    mode === "now" ? true : !!date && !!time,
    address.flat.trim() && address.area.trim() && address.city.trim(),
    true,
  ][step];

  function go(dir: 1 | -1) {
    if (dir === 1 && !canNext) {
      toast.error("Pick an option to continue.");
      return;
    }
    if (step === 0 && dir === 1) {
      // keep going
    }
    const nextStep = step + dir;
    if (nextStep < 0) {
      navigate({ to: "/home" });
      return;
    }
    setStep(nextStep);
  }

  function pay() {
    const draft: Draft = {
      mode: mode!,
      workoutId,
      durationId,
      participants,
      trainerId,
      trainerRecordId: selectedTrainer?.id ?? null,
      trainerUserId: selectedTrainer?.user_id ?? null,
      trainerName: selectedTrainer?.name ?? "Trainer",
      trainerPhone: selectedTrainer?.phone ?? undefined,
      date: mode === "now" ? "Today" : date,
      time: mode === "now" ? "ASAP" : time,
      address,
      total,
    };
    window.sessionStorage.setItem("flex.draft", JSON.stringify(draft));
    navigate({ to: "/payment" });
  }

  async function useCurrentLocation() {
    if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
      toast.error("Location isn't available on this device.");
      return;
    }
    toast.loading("Finding you...", { id: "geo" });
    let pos: GeolocationPosition;
    try {
      pos = await getPosition();
    } catch (e) {
      const err = e as GeolocationPositionError;
      toast.error(
        err?.code === 1
          ? "Location permission denied. Allow it in your browser settings, or enter the address manually."
          : "Couldn't get a GPS fix. Move near a window or enter the address manually.",
        { id: "geo" },
      );
      return;
    }
    const { latitude: lat, longitude: lng } = pos.coords;
    const found = await resolveAddress(lat, lng);
    setAddress((a) => ({
      flat: found.flat || a.flat,
      area: found.area || a.area,
      city: found.city || a.city,
      landmark: found.landmark || a.landmark,
    }));
    toast.success(found.display ? `Located: ${found.display}` : "Location detected", { id: "geo" });
  }



  return (
    <main className="flex min-h-dvh flex-col px-5 pt-6 pb-28">
      <header className="mb-5">
        <div className="flex items-center gap-3">
          <button
            onClick={() => go(-1)}
            aria-label="Go back"
            className="tap grid size-11 shrink-0 place-items-center rounded-2xl glass focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            <ArrowLeft className="size-5" />
          </button>
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-bold tracking-[0.2em] text-crimson uppercase">
              Step {step + 1} of 8
            </p>
            <h1 className="truncate font-display text-xl uppercase">{STEPS[step]}</h1>
          </div>
        </div>
        <div className="mt-4">
          <ProgressBar value={((step + 1) / 8) * 100} />
        </div>
      </header>

      <div className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
          >
            {step === 0 && (
              <div className="space-y-4">
                {[
                  {
                    id: "now" as const,
                    title: "Right Now",
                    desc: "Nearest available trainer heads over immediately.",
                    icon: <Zap className="size-6" />,
                  },
                  {
                    id: "schedule" as const,
                    title: "Schedule It",
                    desc: "Pick a date and time that suits you.",
                    icon: <CalendarDays className="size-6" />,
                  },
                ].map((o) => (
                  <SelectCard
                    key={o.id}
                    active={mode === o.id}
                    onClick={() => setMode(o.id)}
                    title={o.title}
                    desc={o.desc}
                    icon={o.icon}
                  />
                ))}
              </div>
            )}

            {step === 1 && (
              <div className="grid grid-cols-2 gap-3">
                {WORKOUTS.map((w, i) => {
                  const active = workoutId === w.id;
                  return (
                    <motion.button
                      key={w.id}
                      type="button"
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 }}
                      whileTap={{ scale: 0.97 }}
                      whileHover={{ y: -4 }}
                      onClick={() => setWorkoutId(w.id)}
                      aria-pressed={active}
                      className={cn(
                        "tap relative overflow-hidden rounded-3xl p-4 text-left focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                        active ? "neon-border bg-primary/15" : "glass",
                      )}
                    >
                      <div
                        className={cn(
                          "relative mb-6 h-20 overflow-hidden rounded-2xl bg-gradient-to-br",
                          w.grad,
                        )}
                      >
                        <img
                          src={w.img}
                          alt={w.name}
                          loading="lazy"
                          className={cn(
                            "absolute inset-0 h-full w-full object-cover object-top transition-transform duration-500",
                            active ? "scale-105" : "opacity-80",
                          )}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                      </div>
                      <p className="font-display text-lg leading-tight uppercase">{w.name}</p>
                      <p className="mt-1 text-xs text-muted-foreground">{w.tag}</p>
                      {active && (
                        <motion.span
                          layoutId="workout-check"
                          className="absolute top-3 right-3 grid size-7 place-items-center rounded-full grad-red"
                        >
                          <Check className="size-4 text-primary-foreground" />
                        </motion.span>
                      )}
                    </motion.button>
                  );
                })}
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                {DURATIONS.map((d) => (
                  <SelectCard
                    key={d.id}
                    active={durationId === d.id}
                    onClick={() => setDurationId(d.id)}
                    title={d.label}
                    desc={d.note}
                    icon={<Clock className="size-6" />}
                    right={<span className="font-display text-2xl">{inr(d.price)}</span>}
                  />
                ))}
              </div>
            )}

            {step === 3 && (
              <GlassCard className="text-center">
                <div className="mx-auto mb-4 grid size-14 place-items-center rounded-2xl bg-primary/15 text-crimson">
                  <Users className="size-6" />
                </div>
                <p className="text-sm text-muted-foreground">
                  How many people are training?
                </p>
                <div className="mt-6 flex items-center justify-center gap-6">
                  <StepBtn
                    label="Remove participant"
                    onClick={() => setParticipants((p) => Math.max(1, p - 1))}
                  >
                    <Minus className="size-5" />
                  </StepBtn>
                  <motion.span
                    key={participants}
                    initial={{ scale: 0.6, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="font-display text-5xl tabular-nums"
                  >
                    {participants}
                  </motion.span>
                  <StepBtn
                    label="Add participant"
                    onClick={() => setParticipants((p) => Math.min(6, p + 1))}
                  >
                    <Plus className="size-5" />
                  </StepBtn>
                </div>
                <p className="mt-6 text-xs text-muted-foreground">Live estimate</p>
                <p className="font-display text-3xl text-grad">{inr(total)}</p>
                {participants > 1 && (
                  <p className="mt-2 text-xs text-muted-foreground">
                    +40% per extra participant
                  </p>
                )}
              </GlassCard>
            )}

            {step === 4 && (
              <div className="space-y-4">
                {user?.gender === "female" && trainers.some((t) => t.gender === "female") && (
                  <p className="text-xs text-crimson">
                    Female trainers are enabled for your profile.
                  </p>
                )}
                {trainersLoading && (
                  <GlassCard className="py-10 text-center text-sm text-muted-foreground">
                    Loading live active trainers...
                  </GlassCard>
                )}
                {!trainersLoading && trainers.length === 0 && (
                  <GlassCard className="py-10 text-center">
                    <p className="font-display text-xl uppercase">No active trainers right now</p>
                    <p className="mt-2 text-sm text-muted-foreground">
                      Only real trainers who join and turn on availability appear here. Check back
                      shortly or sign up as a trainer.
                    </p>
                  </GlassCard>
                )}
                {!trainersLoading &&
                  trainers.map((t, i) => {
                    const active = trainerId === t.id;
                    const speciality = trainerSpeciality(t);
                    return (
                      <motion.div
                        key={t.id}
                        initial={{ opacity: 0, y: 18 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.06 }}
                      >
                        <GlassCard
                          glow={active}
                          whileHover={{ y: -4 }}
                          className={cn(active && "bg-primary/10")}
                        >
                          <div className="flex gap-3">
                            <img
                              src={trainerPhoto(t)}
                              alt={t.name}
                              loading="lazy"
                              width={512}
                              height={512}
                              className="size-20 shrink-0 rounded-2xl object-cover"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <h3 className="truncate font-display text-lg uppercase">
                                  {t.name}
                                </h3>
                                <span className="flex shrink-0 items-center gap-1 text-sm">
                                  <Star className="size-3.5 fill-crimson text-crimson" />
                                  {Number(t.rating).toFixed(1)}
                                </span>
                              </div>
                              <p className="text-xs text-crimson">{speciality}</p>
                              <p className="mt-1 text-xs text-muted-foreground">
                                {t.bio || "Verified doorstep trainer."}
                              </p>
                              <div className="mt-2 flex flex-wrap gap-2">
                                <Chip tone="green">Available</Chip>
                                <Chip>{t.experience} exp</Chip>
                                <Chip>{t.city}</Chip>
                                {t.phone && (
                                  <a
                                    href={`tel:+91${t.phone}`}
                                    onClick={(e) => e.stopPropagation()}
                                    className="inline-flex items-center gap-1 rounded-full bg-primary/15 px-2.5 py-0.5 text-[11px] font-semibold text-crimson"
                                  >
                                    <Phone className="size-3" /> {t.phone}
                                  </a>
                                )}
                              </div>
                            </div>
                          </div>
                          <FlexButton
                            size="md"
                            variant={active ? "primary" : "glass"}
                            className="mt-4"
                            onClick={() => setTrainerId(t.id)}
                          >
                            {active ? (
                              <>
                                <Check className="size-4" /> Selected
                              </>
                            ) : (
                              "Choose Trainer"
                            )}
                          </FlexButton>
                        </GlassCard>
                      </motion.div>
                    );
                  })}
              </div>
            )}

            {step === 5 &&
              (mode === "now" ? (
                <GlassCard className="text-center">
                  <div className="animate-glowpulse mx-auto mb-4 grid size-16 place-items-center rounded-full bg-primary/15 text-crimson">
                    <Zap className="size-7" />
                  </div>
                  <h3 className="font-display text-2xl uppercase">Right now it is</h3>
                  <p className="mt-2 text-sm text-muted-foreground">
                    We&apos;ll dispatch your trainer as soon as payment is confirmed. No
                    scheduling needed.
                  </p>
                </GlassCard>
              ) : (
                <div className="space-y-5">
                  <div>
                    <p className="mb-3 text-xs font-bold tracking-[0.15em] text-muted-foreground uppercase">
                      Pick a date
                    </p>
                    <div className="flex gap-2 overflow-x-auto pb-2">
                      {nextDays(10).map((d) => {
                        const label = d.toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                        });
                        const active = date === label;
                        return (
                          <motion.button
                            key={label}
                            type="button"
                            whileTap={{ scale: 0.94 }}
                            onClick={() => setDate(label)}
                            aria-pressed={active}
                            className={cn(
                              "tap flex w-16 shrink-0 flex-col items-center justify-center rounded-2xl px-2 py-3 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                              active ? "neon-border bg-primary/20" : "glass",
                            )}
                          >
                            <span className="text-[10px] tracking-widest text-muted-foreground uppercase">
                              {d.toLocaleDateString("en-IN", { weekday: "short" })}
                            </span>
                            <span className="font-display text-xl">{d.getDate()}</span>
                          </motion.button>
                        );
                      })}
                    </div>
                  </div>

                  {Object.entries(TIME_SLOTS).map(([part, slots]) => (
                    <div key={part}>
                      <p className="mb-2 text-xs font-bold tracking-[0.15em] text-muted-foreground uppercase">
                        {part}
                      </p>
                      <div className="grid grid-cols-4 gap-2">
                        {slots.map((s) => {
                          const off = UNAVAILABLE.includes(s);
                          const active = time === s;
                          return (
                            <motion.button
                              key={s}
                              type="button"
                              disabled={off}
                              whileTap={{ scale: off ? 1 : 0.94 }}
                              onClick={() => setTime(s)}
                              aria-pressed={active}
                              className={cn(
                                "tap rounded-xl text-sm font-semibold focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                                off && "cursor-not-allowed bg-white/[0.03] text-muted-foreground/40 line-through",
                                !off && active && "neon-border bg-primary/20",
                                !off && !active && "glass",
                              )}
                            >
                              {s}
                            </motion.button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              ))}

            {step === 6 && (
              <div className="space-y-4">
                <AddressSearch
                  onPick={(s) =>
                    setAddress((a) => ({
                      flat: s.flat || a.flat,
                      area: s.area || a.area,
                      city: s.city || a.city,
                      landmark: s.landmark || a.landmark,
                    }))
                  }
                />
                <GlassCard className="space-y-4">
                  <Field label="Flat / House no.">

                    <FlexInput
                      value={address.flat}
                      onChange={(e) => setAddress({ ...address, flat: e.target.value })}
                      placeholder="B-402, Orion Heights"
                      className="h-13 py-3"
                    />
                  </Field>
                  <Field label="Area">
                    <FlexInput
                      value={address.area}
                      onChange={(e) => setAddress({ ...address, area: e.target.value })}
                      placeholder="Indiranagar"
                      className="h-13 py-3"
                    />
                  </Field>
                  <Field label="City">
                    <FlexInput
                      value={address.city}
                      onChange={(e) => setAddress({ ...address, city: e.target.value })}
                      placeholder="Bengaluru"
                      className="h-13 py-3"
                    />
                  </Field>
                  <Field label="Landmark" hint="Optional, helps trainers find you faster.">
                    <FlexInput
                      value={address.landmark}
                      onChange={(e) => setAddress({ ...address, landmark: e.target.value })}
                      placeholder="Near Metro Station"
                      className="h-13 py-3"
                    />
                  </Field>
                </GlassCard>

                <FlexButton variant="glass" onClick={useCurrentLocation}>
                  <Locate className="size-4" /> Use Current Location
                </FlexButton>

                <GlassCard className="flex items-center gap-3 p-4">
                  <span className="animate-glowpulse grid size-11 shrink-0 place-items-center rounded-2xl bg-primary/15 text-crimson">
                    <MapPin className="size-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold">
                      {address.flat || "Your address preview"}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {[address.area, address.city, address.landmark]
                        .filter(Boolean)
                        .join(" · ") || "Fill the form to see a preview"}
                    </p>
                  </div>
                </GlassCard>
              </div>
            )}

            {step === 7 && (
              <div className="space-y-4">
                <GlassCard glow>
                  <h3 className="mb-4 font-display text-xl uppercase">Your session</h3>
                  <SummaryRow
                    label="Trainer"
                    value={selectedTrainer?.name ?? "—"}
                  />
                  <SummaryRow
                    label="Workout"
                    value={WORKOUTS.find((w) => w.id === workoutId)?.name ?? "—"}
                  />
                  <SummaryRow label="Duration" value={duration?.label ?? "—"} />
                  <SummaryRow label="Participants" value={String(participants)} />
                  <SummaryRow
                    label="When"
                    value={mode === "now" ? "Right now" : `${date} · ${time}`}
                  />
                  <SummaryRow
                    label="Address"
                    value={`${address.flat}, ${address.area}, ${address.city}`}
                  />
                </GlassCard>

                <GlassCard>
                  <h3 className="mb-4 font-display text-xl uppercase">Price breakdown</h3>
                  {[
                    { l: "Session fee", v: base },
                    { l: `Extra participants (${participants - 1})`, v: extra },
                    { l: "Platform fee", v: fee },
                  ].map((row, i) => (
                    <motion.div
                      key={row.l}
                      initial={{ opacity: 0, x: 14 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.08 }}
                      className="flex justify-between py-1.5 text-sm text-muted-foreground"
                    >
                      <span>{row.l}</span>
                      <span>{inr(row.v)}</span>
                    </motion.div>
                  ))}
                  <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
                    <span className="text-sm font-bold uppercase">Total</span>
                    <motion.span
                      key={total}
                      initial={{ scale: 0.85, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="font-display text-3xl text-grad"
                    >
                      {inr(total)}
                    </motion.span>
                  </div>
                </GlassCard>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="fixed inset-x-0 bottom-0 mx-auto w-full max-w-md px-5 pb-5">
        <div className="glass-strong flex gap-3 rounded-3xl p-3">
          <FlexButton variant="glass" className="w-28" onClick={() => go(-1)}>
            <ArrowLeft className="size-4" /> Back
          </FlexButton>
          {step < 7 ? (
            <FlexButton onClick={() => go(1)} disabled={!canNext}>
              Continue <ArrowRight className="size-4" />
            </FlexButton>
          ) : (
            <FlexButton onClick={pay} className="animate-glowpulse">
              <CreditCard className="size-4" /> Pay Securely
            </FlexButton>
          )}
        </div>
      </div>
    </main>
  );
}

function SelectCard({
  active,
  onClick,
  title,
  desc,
  icon,
  right,
}: {
  active: boolean;
  onClick: () => void;
  title: string;
  desc: string;
  icon: React.ReactNode;
  right?: React.ReactNode;
}) {
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.98 }}
      whileHover={{ y: -4 }}
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "tap flex w-full items-center gap-4 rounded-3xl p-5 text-left focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
        active ? "neon-border bg-primary/15" : "glass",
      )}
    >
      <motion.span
        animate={active ? { scale: [1, 1.12, 1] } : {}}
        transition={{ duration: 1.6, repeat: active ? Infinity : 0 }}
        className={cn(
          "grid size-12 shrink-0 place-items-center rounded-2xl",
          active ? "grad-red text-primary-foreground" : "bg-white/8 text-crimson",
        )}
      >
        {icon}
      </motion.span>
      <span className="min-w-0 flex-1">
        <span className="block font-display text-xl uppercase">{title}</span>
        <span className="block text-xs text-muted-foreground">{desc}</span>
      </span>
      {right}
    </motion.button>
  );
}

function StepBtn({
  children,
  onClick,
  label,
}: {
  children: React.ReactNode;
  onClick: () => void;
  label: string;
}) {
  return (
    <motion.button
      type="button"
      aria-label={label}
      whileTap={{ scale: 0.88 }}
      onClick={onClick}
      className="tap grid size-14 place-items-center rounded-2xl glass focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
    >
      {children}
    </motion.button>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-border/60 py-2.5 last:border-0">
      <span className="text-xs tracking-widest text-muted-foreground uppercase">{label}</span>
      <span className="max-w-[60%] text-right text-sm font-semibold">{value}</span>
    </div>
  );
}
