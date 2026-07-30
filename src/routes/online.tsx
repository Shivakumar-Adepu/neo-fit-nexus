import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { ArrowLeft, ArrowRight, Clock, Play, Quote, Volume2, Zap } from "lucide-react";
import { Chip, FlexButton, GlassCard, ProgressBar } from "@/components/flex/ui";
import { AVATARS, AVATAR_MAP, WORKOUTS } from "@/lib/flex-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/online")({
  head: () => ({
    meta: [
      { title: "AI Trainers — Flex Online Training" },
      {
        name: "description",
        content:
          "Train with Blaze, Nova, Titan or Aria — Flex AI coaches with voice guidance and unlimited workouts.",
      },
      { property: "og:title", content: "AI Trainers — Flex Online Training" },
      {
        property: "og:description",
        content: "Pick your AI coach and start a guided session instantly.",
      },
    ],
  }),
  component: Online,
});

const MINUTES = [10, 20, 30];

function Online() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [avatarId, setAvatarId] = useState("");
  const [workoutId, setWorkoutId] = useState("");
  const [mins, setMins] = useState(0);

  const avatar = AVATAR_MAP[avatarId];
  const workout = WORKOUTS.find((w) => w.id === workoutId);
  const canNext = [!!avatarId, !!workoutId, mins > 0, true][step];

  function back() {
    if (step === 0) navigate({ to: "/home" });
    else setStep(step - 1);
  }

  function start() {
    window.sessionStorage.setItem(
      "flex.session",
      JSON.stringify({ avatarId, workoutId, mins }),
    );
    navigate({ to: "/session" });
  }

  return (
    <main className="flex min-h-dvh flex-col px-5 pt-6 pb-28">
      <header className="mb-5 flex items-center gap-3">
        <button
          onClick={back}
          aria-label="Go back"
          className="tap grid size-11 shrink-0 place-items-center rounded-2xl glass focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <ArrowLeft className="size-5" />
        </button>
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-bold tracking-[0.2em] text-crimson uppercase">
            AI Studio
          </p>
          <h1 className="truncate font-display text-xl uppercase">
            {["Choose your coach", "Pick a workout", "Set duration", "Ready?"][step]}
          </h1>
        </div>
      </header>
      <div className="mb-5">
        <ProgressBar value={((step + 1) / 4) * 100} />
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
                {AVATARS.map((a, i) => {
                  const active = avatarId === a.id;
                  return (
                    <motion.button
                      key={a.id}
                      type="button"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.06 }}
                      whileHover={{ y: -6, rotateY: 8, rotateX: -4 }}
                      whileTap={{ scale: 0.97 }}
                      style={{ transformPerspective: 800 }}
                      onClick={() => setAvatarId(a.id)}
                      aria-pressed={active}
                      className={cn(
                        "tap overflow-hidden rounded-3xl text-left focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                        active ? "neon-border" : "glass",
                      )}
                    >
                      <img
                        src={a.img}
                        alt={a.name}
                        loading="lazy"
                        width={640}
                        height={640}
                        className="h-36 w-full object-cover"
                      />
                      <div className="p-3">
                        <p className="font-display text-lg uppercase">{a.name}</p>
                        <p className="text-[11px] text-muted-foreground">{a.speciality}</p>
                        <div className="mt-2">
                          <ProgressBar value={a.energy} />
                        </div>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            )}

            {step === 1 && (
              <div className="space-y-3">
                {WORKOUTS.map((w) => {
                  const active = workoutId === w.id;
                  return (
                    <motion.button
                      key={w.id}
                      type="button"
                      whileTap={{ scale: 0.98 }}
                      whileHover={{ y: -3 }}
                      onClick={() => setWorkoutId(w.id)}
                      aria-pressed={active}
                      className={cn(
                        "tap flex w-full items-center gap-4 rounded-3xl p-4 text-left focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                        active ? "neon-border bg-primary/15" : "glass",
                      )}
                    >
                      <span
                        className={cn(
                          "size-12 shrink-0 rounded-2xl bg-gradient-to-br",
                          w.grad,
                        )}
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block font-display text-lg uppercase">{w.name}</span>
                        <span className="block text-xs text-muted-foreground">{w.tag}</span>
                      </span>
                      <span className="shrink-0 text-xs text-muted-foreground">
                        ~{w.burn} kcal
                      </span>
                    </motion.button>
                  );
                })}
              </div>
            )}

            {step === 2 && (
              <div className="grid grid-cols-3 gap-3">
                {MINUTES.map((m) => {
                  const active = mins === m;
                  return (
                    <motion.button
                      key={m}
                      type="button"
                      whileTap={{ scale: 0.95 }}
                      whileHover={{ y: -4 }}
                      onClick={() => setMins(m)}
                      aria-pressed={active}
                      className={cn(
                        "tap flex flex-col items-center justify-center gap-1 rounded-3xl py-7 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                        active ? "neon-border bg-primary/15" : "glass",
                      )}
                    >
                      <Clock className="size-5 text-crimson" />
                      <span className="font-display text-2xl">{m}</span>
                      <span className="text-[10px] tracking-widest text-muted-foreground uppercase">
                        min
                      </span>
                    </motion.button>
                  );
                })}
              </div>
            )}

            {step === 3 && avatar && (
              <div className="space-y-4">
                <motion.div
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="glass relative overflow-hidden rounded-3xl"
                >
                  <img
                    src={avatar.img}
                    alt={avatar.name}
                    width={640}
                    height={640}
                    className="h-72 w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-card via-card/30 to-transparent" />
                  <div className="absolute right-4 bottom-4 left-4">
                    <h2 className="font-display text-3xl uppercase">{avatar.name}</h2>
                    <p className="text-sm text-muted-foreground">{avatar.personality}</p>
                  </div>
                </motion.div>

                <GlassCard>
                  <div className="flex flex-wrap gap-2">
                    <Chip tone="red">{workout?.name}</Chip>
                    <Chip>{mins} min</Chip>
                    <Chip>~{Math.round(((workout?.burn ?? 300) * mins) / 45)} kcal</Chip>
                    <Chip>{avatar.voice}</Chip>
                  </div>
                  <p className="mt-4 flex gap-2 text-sm text-muted-foreground italic">
                    <Quote className="size-4 shrink-0 text-crimson" />
                    {avatar.quote}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      if (typeof window !== "undefined" && "speechSynthesis" in window) {
                        const u = new SpeechSynthesisUtterance(
                          `I'm ${avatar.name}. ${avatar.quote}`,
                        );
                        window.speechSynthesis.speak(u);
                      }
                    }}
                    className="tap mt-4 inline-flex items-center gap-2 rounded-2xl bg-white/8 px-4 text-sm font-semibold focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                  >
                    <Volume2 className="size-4 text-crimson" /> Hear voice intro
                  </button>
                </GlassCard>

                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Zap className="size-4 text-crimson" /> Energy level {avatar.energy}%
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="fixed inset-x-0 bottom-0 mx-auto w-full max-w-md px-5 pb-5">
        <div className="glass-strong rounded-3xl p-3">
          {step < 3 ? (
            <FlexButton disabled={!canNext} onClick={() => setStep(step + 1)}>
              Continue <ArrowRight className="size-4" />
            </FlexButton>
          ) : (
            <FlexButton className="animate-glowpulse" onClick={start}>
              <Play className="size-4" /> Start Workout
            </FlexButton>
          )}
        </div>
      </div>
    </main>
  );
}
