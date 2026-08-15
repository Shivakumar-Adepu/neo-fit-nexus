import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  Crown,
  Flame,
  Music2,
  Play,
  Shield,
  Sparkles,
  Zap,
} from "lucide-react";
import { Chip, FlexButton, ProgressBar } from "@/components/flex/ui";
import { rankFor } from "@/lib/heroes";
import {
  AVATARS,
  ONLINE_TYPES,
  TYPE_INDEX,
  durationsForType,
  routineFor,
} from "@/lib/online-plan";
import { useMembership } from "@/lib/membership";
import { useHeroProgress } from "@/lib/flex-store";
import { HAPTIC, haptic } from "@/lib/haptics";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/online")({
  head: () => ({
    meta: [
      { title: "Online Training — AI Trainer Avatars | Flex" },
      {
        name: "description",
        content:
          "Pick a workout type, a duration and one of four AI trainer avatars. Bed, Morning Ritual, Yoga, Dance and Strength — unlimited with a Flex membership.",
      },
      { property: "og:title", content: "Online Training — AI Trainer Avatars | Flex" },
      {
        property: "og:description",
        content: "Five workout types, four trainer avatars, voice-controlled sessions.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Online,
});

const STEPS = ["Select Workout Type", "Select Duration", "Choose Trainer Avatar"];

function Online() {
  const navigate = useNavigate();
  const { progress } = useHeroProgress();
  const { active: member, membership } = useMembership();
  const [step, setStep] = useState(0);
  const [typeId, setTypeId] = useState("");
  const [avatarId, setAvatarId] = useState("");
  const [mins, setMins] = useState(0);

  const type = TYPE_INDEX[typeId];
  const avatar = AVATARS.find((a) => a.id === avatarId) ?? null;
  const rank = rankFor(progress.xp);
  const durations = typeId ? durationsForType(typeId) : [];
  const routine = typeId ? routineFor(typeId, avatar?.id) : [];
  const fixed = type?.fixed;
  const canNext = [!!typeId, mins > 0, !!avatar][step];

  function back() {
    haptic(HAPTIC.tap);
    if (step === 0) navigate({ to: "/home" });
    else setStep(step - 1);
  }

  function launch() {
    if (!member) {
      navigate({ to: "/membership" });
      return;
    }
    window.sessionStorage.setItem(
      "flex.mission",
      JSON.stringify({ typeId, avatarId: avatar!.id, mins }),
    );
    navigate({ to: "/session" });
  }

  return (
    <main className="flex min-h-dvh flex-col px-5 pt-6 pb-32">
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 -z-10 opacity-60"
        style={{
          backgroundImage:
            "radial-gradient(circle at 20% 0%, color-mix(in oklab, var(--crimson) 22%, transparent), transparent 55%), linear-gradient(color-mix(in oklab, var(--crimson) 6%, transparent) 1px, transparent 1px), linear-gradient(90deg, color-mix(in oklab, var(--crimson) 6%, transparent) 1px, transparent 1px)",
          backgroundSize: "auto, 44px 44px, 44px 44px",
        }}
      />

      <header className="mb-4 flex items-center gap-3">
        <button
          onClick={back}
          aria-label="Go back"
          className="tap grid size-11 shrink-0 place-items-center rounded-2xl glass focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <ArrowLeft className="size-5" />
        </button>
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-bold tracking-[0.25em] text-crimson uppercase">
            Online training · Step {step + 1}/3
          </p>
          <h1 className="truncate font-display text-xl uppercase">{STEPS[step]}</h1>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-[10px] tracking-[0.2em] text-muted-foreground uppercase">Rank</p>
          <p className="font-display text-sm uppercase text-crimson">{rank.current}</p>
        </div>
      </header>

      <div className="mb-4">
        <ProgressBar value={((step + 1) / 3) * 100} />
      </div>

      {/* Membership status — pricing is always shown before the first workout */}
      <button
        type="button"
        onClick={() => navigate({ to: "/membership" })}
        className={cn(
          "tap mb-5 flex items-center gap-3 rounded-3xl p-4 text-left",
          member ? "glass" : "neon-border bg-primary/10",
        )}
      >
        <Crown className="size-5 shrink-0 text-crimson" />
        <div className="min-w-0 flex-1">
          <p className="font-display text-sm uppercase">
            {member ? "Membership active" : "Membership required"}
          </p>
          <p className="truncate text-[11px] text-muted-foreground">
            {member
              ? `Unlimited workouts until ${new Date(membership!.expiresAt).toLocaleDateString()}`
              : "₹300 / month or ₹3,500 / year · unlimited workouts, no per-workout price"}
          </p>
        </div>
        <ArrowRight className="size-4 shrink-0 text-muted-foreground" />
      </button>

      <div className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 28 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -28 }}
            transition={{ duration: 0.26 }}
          >
            {/* ---------------- STEP 1 · workout type ---------------- */}
            {step === 0 && (
              <div className="space-y-3">
                {ONLINE_TYPES.map((t, i) => {
                  const active = typeId === t.id;
                  return (
                    <motion.button
                      key={t.id}
                      type="button"
                      initial={{ opacity: 0, y: 18 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: Math.min(i, 6) * 0.04 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => {
                        haptic(HAPTIC.select);
                        setTypeId(t.id);
                        setMins(t.fixed ?? 0);
                      }}
                      aria-pressed={active}
                      className={cn(
                        "tap block w-full overflow-hidden rounded-3xl p-4 text-left focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                        active ? "neon-border bg-primary/12" : "glass",
                      )}
                    >
                      <div className="flex items-start gap-3">
                        <img
                          src={t.exercises[0].img}
                          alt={`${t.name} demonstration`}
                          loading="lazy"
                          width={768}
                          height={1152}
                          className="size-20 shrink-0 rounded-2xl object-cover object-top"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="font-display text-lg leading-tight uppercase">{t.name}</p>
                          <p className="mt-0.5 text-[12px] text-muted-foreground">{t.brief}</p>
                          <div className="mt-2 flex flex-wrap items-center gap-2 text-[10px] tracking-widest uppercase">
                            <span className="rounded-full bg-white/10 px-2 py-0.5">
                              {t.fixed ? `${t.fixed} min fixed` : "30 or 50 min"}
                            </span>
                            <span className="flex items-center gap-1 text-muted-foreground">
                              <Music2 className="size-3 text-crimson" /> {t.music}
                            </span>
                          </div>
                        </div>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            )}

            {/* ---------------- STEP 2 · duration ---------------- */}
            {step === 1 && type && (
              <div className="space-y-3">
                {fixed && (
                  <div className="glass rounded-3xl p-4 text-sm text-muted-foreground">
                    <span className="font-display text-base uppercase text-foreground">
                      {type.name} is a fixed {fixed} minute session.
                    </span>{" "}
                    Short 20–25 second demonstration cycles keep it quick — no duration choice
                    needed.
                  </div>
                )}
                <div className="grid grid-cols-2 gap-3">
                  {durations.map((mLen) => {
                    const active = mins === mLen;
                    return (
                      <motion.button
                        key={mLen}
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        whileHover={{ y: -4 }}
                        onClick={() => {
                          haptic(HAPTIC.select);
                          setMins(mLen);
                        }}
                        aria-pressed={active}
                        className={cn(
                          "tap flex flex-col items-center justify-center gap-1 rounded-3xl py-8 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                          active ? "neon-border bg-primary/15" : "glass",
                        )}
                      >
                        <Clock className="size-5 text-crimson" />
                        <span className="font-display text-3xl">{mLen}</span>
                        <span className="text-[10px] tracking-widest text-muted-foreground uppercase">
                          minutes
                        </span>
                        <span className="mt-1 flex items-center gap-1 text-[11px] text-muted-foreground">
                          <Flame className="size-3 text-crimson" />
                          {Math.round((type.burn * mLen) / 45)} kcal ·{" "}
                          <Sparkles className="size-3 text-crimson" /> {mLen * 12} XP
                        </span>
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ---------------- STEP 3 · trainer avatar ---------------- */}
            {step === 2 && type && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  {AVATARS.map((a) => {
                    const active = avatarId === a.id;
                    return (
                      <motion.button
                        key={a.id}
                        type="button"
                        whileTap={{ scale: 0.97 }}
                        whileHover={{ y: -5 }}
                        onClick={() => {
                          haptic(HAPTIC.select);
                          setAvatarId(a.id);
                        }}
                        aria-pressed={active}
                        className={cn(
                          "tap relative overflow-hidden rounded-3xl p-3 text-left focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                          active ? "neon-border bg-primary/12" : "glass",
                        )}
                      >
                        <span
                          aria-hidden
                          className={cn("absolute inset-0 bg-gradient-to-br opacity-70", a.aura)}
                        />
                        <span className="relative block">
                          <img
                            src={a.img}
                            alt={a.name}
                            loading="lazy"
                            width={768}
                            height={1024}
                            className="mb-2 h-32 w-full rounded-2xl object-cover object-top"
                          />
                          <span className="block font-display text-base leading-tight uppercase">
                            {a.name}
                          </span>
                          <span className="mt-0.5 block text-[11px] text-muted-foreground">
                            {a.title} · {a.gender === "male" ? "Male" : "Female"}
                          </span>
                          <span className="mt-1 block text-[10px] leading-snug text-muted-foreground/80">
                            {routineFor(type.id, a.id)
                              .map((e) => e.name)
                              .join(" · ")}
                          </span>
                          <span className="mt-2 flex items-center gap-1 text-[10px] tracking-widest uppercase">
                            <Zap className="size-3 text-crimson" /> {a.power}
                          </span>

                        </span>
                      </motion.button>
                    );
                  })}
                </div>

                {avatar && (
                  <div className="glass rounded-3xl p-4">
                    <div className="flex flex-wrap gap-2">
                      <Chip tone="red">{type.name}</Chip>
                      <Chip>{mins} min</Chip>
                      <Chip>{avatar.voice}</Chip>
                    </div>
                    <p className="mt-3 text-sm text-muted-foreground">{avatar.personality}</p>
                  </div>
                )}

                <div>
                  <p className="mb-2 text-[10px] font-bold tracking-[0.25em] text-muted-foreground uppercase">
                    {avatar ? `${avatar.name}'s ${type.name} routine` : "Movements in this session"}
                  </p>
                  <div className="flex gap-2 overflow-x-auto pb-2">
                    {routine.map((ex) => (
                      <figure key={ex.name} className="w-28 shrink-0">
                        <div className="overflow-hidden rounded-2xl neon-border">
                          <img
                            src={ex.img}
                            alt={`Trainer performing ${ex.name}`}
                            loading="lazy"
                            width={768}
                            height={1152}
                            className="h-36 w-full object-cover object-center"
                          />
                        </div>
                        <figcaption className="mt-1 text-[10px] leading-tight text-muted-foreground">
                          {ex.name} · {ex.seconds}s
                        </figcaption>
                      </figure>
                    ))}
                  </div>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    Every trainer has their own routine — switch avatars to see a different set.
                  </p>
                </div>

              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="fixed inset-x-0 bottom-0 mx-auto w-full max-w-md px-5 pb-5">
        <div className="glass-strong rounded-3xl p-3">
          {step < 2 ? (
            <FlexButton
              disabled={!canNext}
              onClick={() => {
                haptic(HAPTIC.tap);
                setStep(step + 1);
              }}
            >
              {step === 0 ? "Select Duration" : "Choose Avatar"} <ArrowRight className="size-4" />
            </FlexButton>
          ) : (
            <FlexButton disabled={!canNext} className="animate-glowpulse" onClick={launch}>
              <Play className="size-4" /> {member ? "Start Workout" : "Get Membership"}
            </FlexButton>
          )}
          <p className="mt-2 flex items-center justify-center gap-1 text-[11px] text-muted-foreground">
            <Shield className="size-3 text-crimson" /> Voice-controlled AI training · original
            avatars
          </p>
        </div>
      </div>
    </main>
  );
}
