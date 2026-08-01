import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { ArrowLeft, ArrowRight, Clock, Flame, Play, Shield, Sparkles, Zap } from "lucide-react";
import { Chip, FlexButton, ProgressBar } from "@/components/flex/ui";
import {
  durationsFor,
  exercisesFor,
  FIXED_DURATION,
  HERO_WORKOUTS,
  heroForWorkout,
  HEROES,
  rankFor,
} from "@/lib/heroes";

import { useHeroProgress } from "@/lib/flex-store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/online")({
  head: () => ({
    meta: [
      { title: "Hero Mode — AI Superhero Training | Flex" },
      {
        name: "description",
        content:
          "Train with AI superheroes — Blaze Sentinel, Titan Prime, Shadow Phantom and more. Pick a mission, earn XP and rank up.",
      },
      { property: "og:title", content: "Hero Mode — AI Superhero Training | Flex" },
      {
        property: "og:description",
        content: "Cinematic AI superhero workouts with XP, ranks and mission badges.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Online,
});

const STEPS = ["Select Workout Type", "Set Duration", "Choose Superhero Trainer"];

function Online() {
  const navigate = useNavigate();
  const { progress } = useHeroProgress();
  const [step, setStep] = useState(0);
  const [workoutId, setWorkoutId] = useState("");
  const [heroId, setHeroId] = useState("");
  const [mins, setMins] = useState(0);

  const workout = HERO_WORKOUTS.find((x) => x.id === workoutId);
  const hero = heroId ? HEROES.find((h) => h.id === heroId)! : workout ? heroForWorkout(workout.id) : null;
  const rank = rankFor(progress.xp);
  const durations = durationsFor(workoutId);
  const locked = workoutId ? FIXED_DURATION[workoutId] : undefined;
  const canNext = [!!workoutId, mins > 0, !!hero][step];

  function back() {
    if (step === 0) navigate({ to: "/home" });
    else setStep(step - 1);
  }

  function launch() {
    window.sessionStorage.setItem(
      "flex.mission",
      JSON.stringify({ workoutId, heroId: hero!.id, mins }),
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
            Hero Mode · Step {step + 1}/3
          </p>
          <h1 className="truncate font-display text-xl uppercase">{STEPS[step]}</h1>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-[10px] tracking-[0.2em] text-muted-foreground uppercase">Rank</p>
          <p className="font-display text-sm uppercase text-crimson">{rank.current}</p>
        </div>
      </header>

      <div className="mb-5">
        <ProgressBar value={((step + 1) / 3) * 100} />
      </div>

      <div className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 28 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -28 }}
            transition={{ duration: 0.26 }}
          >
            {step === 0 && (
              <div className="grid grid-cols-2 gap-3">
                {HERO_WORKOUTS.map((x, i) => {
                  const h = heroForWorkout(x.id);
                  const active = workoutId === x.id;
                  return (
                    <motion.button
                      key={x.id}
                      type="button"
                      initial={{ opacity: 0, y: 18 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: Math.min(i, 8) * 0.035 }}
                      whileTap={{ scale: 0.97 }}
                      whileHover={{ y: -5 }}
                      onClick={() => {
                        setWorkoutId(x.id);
                        setHeroId(h.id);
                        setMins(FIXED_DURATION[x.id] ?? 0);
                      }}
                      aria-pressed={active}
                      className={cn(
                        "tap relative overflow-hidden rounded-3xl p-3 text-left focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                        active ? "neon-border bg-primary/12" : "glass",
                      )}
                    >
                      <span
                        aria-hidden
                        className={cn("absolute inset-0 bg-gradient-to-br opacity-70", h.aura)}
                      />
                      <span className="relative block">
                        <img
                          src={h.img}
                          alt={h.name}
                          loading="lazy"
                          width={768}
                          height={1024}
                          className="mb-2 h-24 w-full rounded-2xl object-cover object-top"
                        />
                        <span className="block font-display text-base leading-tight uppercase">
                          {x.name}
                        </span>
                        <span className="mt-0.5 block text-[11px] text-muted-foreground">
                          {h.name}
                        </span>
                        <span className="mt-2 flex items-center gap-2 text-[10px] tracking-widest uppercase">
                          <span className="rounded-full bg-white/10 px-2 py-0.5">{x.intensity}</span>
                          <span className="text-muted-foreground">~{x.burn}kcal</span>
                        </span>
                      </span>
                    </motion.button>
                  );
                })}
              </div>
            )}

            {step === 2 && hero && (
              <div className="space-y-4">
                <motion.div
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="relative overflow-hidden rounded-[2rem] neon-border"
                >
                  <img
                    src={hero.img}
                    alt={hero.name}
                    width={768}
                    height={1024}
                    className="h-80 w-full object-cover object-top"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-card via-card/20 to-transparent" />
                  <motion.div
                    aria-hidden
                    animate={{ opacity: [0.25, 0.6, 0.25] }}
                    transition={{ duration: 2.6, repeat: Infinity }}
                    className={cn("absolute inset-0 bg-gradient-to-t", hero.aura)}
                  />
                  <div className="absolute right-4 bottom-4 left-4">
                    <p className="text-[10px] font-bold tracking-[0.3em] text-crimson uppercase">
                      {hero.element} · {hero.title}
                    </p>
                    <h2 className="font-display text-3xl leading-none uppercase">{hero.name}</h2>
                    <p className="mt-1 text-sm text-muted-foreground">{hero.personality}</p>
                    <div className="mt-3 flex items-center gap-2">
                      <Zap className="size-4 text-crimson" />
                      <div className="flex-1">
                        <ProgressBar value={hero.power} />
                      </div>
                      <span className="font-display text-sm">{hero.power}</span>
                    </div>
                  </div>
                </motion.div>

                <div className="glass rounded-3xl p-4">
                  <div className="flex flex-wrap gap-2">
                    <Chip tone="red">{workout?.name}</Chip>
                    <Chip>{hero.specialty}</Chip>
                    <Chip>{hero.voice}</Chip>
                  </div>
                  <p className="mt-3 text-sm text-muted-foreground">{workout?.brief}</p>
                </div>

                <div>
                  <p className="mb-2 text-[10px] font-bold tracking-[0.25em] text-muted-foreground uppercase">
                    {hero.name} demonstrates every move · 30s each
                  </p>
                  <div className="flex gap-2 overflow-x-auto pb-2">
                    {exercisesFor(workoutId, hero.id).map((ex) => (
                      <figure key={ex.name} className="w-28 shrink-0">
                        <div className="overflow-hidden rounded-2xl neon-border">
                          <img
                            src={ex.img}
                            alt={`${hero.name} performing ${ex.name}`}
                            loading="lazy"
                            width={768}
                            height={1152}
                            className="h-36 w-full object-cover object-center"
                          />
                        </div>
                        <figcaption className="mt-1 text-[10px] leading-tight text-muted-foreground">
                          {ex.name}
                        </figcaption>
                      </figure>
                    ))}
                  </div>
                </div>



                <div>
                  <p className="mb-2 text-[10px] font-bold tracking-[0.25em] text-muted-foreground uppercase">
                    Swap hero
                  </p>
                  <div className="flex gap-2 overflow-x-auto pb-2">
                    {HEROES.map((h) => (
                      <button
                        key={h.id}
                        type="button"
                        onClick={() => setHeroId(h.id)}
                        aria-pressed={hero.id === h.id}
                        className={cn(
                          "tap shrink-0 overflow-hidden rounded-2xl",
                          hero.id === h.id ? "neon-border" : "glass opacity-70",
                        )}
                      >
                        <img
                          src={h.img}
                          alt={h.name}
                          loading="lazy"
                          width={768}
                          height={1024}
                          className="size-16 object-cover object-top"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {step === 1 && (
              <div className="space-y-3">
                {locked && (
                  <div className="glass rounded-3xl p-4 text-sm text-muted-foreground">
                    <span className="font-display text-base uppercase text-foreground">
                      Morning Ritual is a fixed 10 minute session.
                    </span>{" "}
                    Short 25–30 second demonstration cycles keep the routine quick — the 25 and 50
                    minute options are disabled for this mode.
                  </div>
                )}
              <div className="grid grid-cols-2 gap-3">
                {durations.map((m) => {
                  const active = mins === m;
                  return (
                    <motion.button
                      key={m}
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      whileHover={{ y: -4 }}
                      onClick={() => setMins(m)}
                      aria-pressed={active}
                      className={cn(
                        "tap flex flex-col items-center justify-center gap-1 rounded-3xl py-8 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                        active ? "neon-border bg-primary/15" : "glass",
                      )}
                    >
                      <Clock className="size-5 text-crimson" />
                      <span className="font-display text-3xl">{m}</span>
                      <span className="text-[10px] tracking-widest text-muted-foreground uppercase">
                        minutes
                      </span>
                      <span className="mt-1 flex items-center gap-1 text-[11px] text-muted-foreground">
                        <Flame className="size-3 text-crimson" />
                        {Math.round(((workout?.burn ?? 300) * m) / 45)} kcal ·{" "}
                        <Sparkles className="size-3 text-crimson" /> {m * 12} XP
                      </span>
                    </motion.button>
                  );
                })}
              </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="fixed inset-x-0 bottom-0 mx-auto w-full max-w-md px-5 pb-5">
        <div className="glass-strong rounded-3xl p-3">
          {step < 2 ? (
            <FlexButton disabled={!canNext} onClick={() => setStep(step + 1)}>
              {step === 0 ? "Choose Duration" : "Assign Hero"} <ArrowRight className="size-4" />
            </FlexButton>
          ) : (
            <FlexButton disabled={!canNext} className="animate-glowpulse" onClick={launch}>
              <Play className="size-4" /> Begin Mission
            </FlexButton>
          )}
          <p className="mt-2 flex items-center justify-center gap-1 text-[11px] text-muted-foreground">
            <Shield className="size-3 text-crimson" /> AI superhero coaching · original characters
          </p>
        </div>
      </div>
    </main>
  );
}
