import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Award,
  Flame,
  Heart,
  Pause,
  Play,
  Sparkles,
  SkipBack,
  SkipForward,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { Chip, FlexButton, ProgressBar } from "@/components/flex/ui";
import {
  BADGES,
  HERO_MAP,
  HERO_WORKOUTS,
  WORKOUT_INDEX,
  rankFor,
  type Hero,
  type HeroWorkout,
} from "@/lib/heroes";
import { completeMission, getHeroProgress, type HeroProgress } from "@/lib/flex-store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/session")({
  head: () => ({
    meta: [
      { title: "Mission Live — AI Superhero Session | Flex" },
      {
        name: "description",
        content:
          "Cinematic hero-guided workout: mission briefing, voice motivation, XP rewards and mission badges.",
      },
      { property: "og:title", content: "Mission Live — AI Superhero Session | Flex" },
      {
        property: "og:description",
        content: "Your AI superhero coaches every rep of the mission in real time.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Session,
});

type Phase = "intro" | "live" | "complete";

function speak(text: string, enabled: boolean) {
  if (!enabled) return;
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  window.speechSynthesis.speak(new SpeechSynthesisUtterance(text));
}

function Session() {
  const navigate = useNavigate();
  const [hero, setHero] = useState<Hero>(HERO_MAP.blaze);
  const [workout, setWorkout] = useState<HeroWorkout>(HERO_WORKOUTS[0]);
  const [mins, setMins] = useState(20);
  const [phase, setPhase] = useState<Phase>("intro");
  const [line, setLine] = useState(0);
  const [index, setIndex] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [voice, setVoice] = useState(true);
  const [cheer, setCheer] = useState("");
  const [result, setResult] = useState<{ progress: HeroProgress; newBadges: string[]; xp: number; kcal: number } | null>(
    null,
  );
  const spoken = useRef(-1);

  const exercises = workout.exercises;
  const exercise = exercises[index];

  useEffect(() => {
    const raw = window.sessionStorage.getItem("flex.mission");
    if (!raw) {
      navigate({ to: "/online" });
      return;
    }
    const s = JSON.parse(raw) as { workoutId: string; heroId: string; mins: number };
    setWorkout(WORKOUT_INDEX[s.workoutId] ?? HERO_WORKOUTS[0]);
    setHero(HERO_MAP[s.heroId] ?? HERO_MAP.blaze);
    setMins(s.mins || 20);
  }, [navigate]);

  // Cinematic intro line-by-line
  useEffect(() => {
    if (phase !== "intro") return;
    speak(hero.intro[line], voice);
    if (line >= hero.intro.length - 1) return;
    const t = setTimeout(() => setLine((l) => l + 1), 2400);
    return () => clearTimeout(t);
  }, [phase, line, hero, voice]);

  useEffect(() => {
    if (phase !== "live" || !playing) return;
    const t = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(t);
  }, [phase, playing]);

  const totalSeconds = exercises.reduce((a, e) => a + e.seconds, 0);
  const done = exercises.slice(0, index).reduce((a, e) => a + e.seconds, 0) + elapsed;
  const kcal = Math.round((done / 60) * (workout.burn / 45));

  const finish = useCallback(() => {
    const xp = mins * 12 + 60;
    const burned = Math.max(kcal, Math.round((workout.burn * mins) / 45));
    const r = completeMission({ heroId: hero.id, xp, kcal: burned, minutes: mins });
    setResult({ ...r, xp, kcal: burned });
    setPlaying(false);
    setPhase("complete");
    speak(`Mission complete. Congratulations. See you tomorrow, Hero.`, voice);
  }, [hero.id, kcal, mins, voice, workout.burn]);

  useEffect(() => {
    if (phase !== "live") return;
    if (elapsed < exercise.seconds) return;
    setElapsed(0);
    if (index + 1 >= exercises.length) {
      finish();
      return;
    }
    setIndex((i) => i + 1);
  }, [elapsed, exercise.seconds, exercises.length, finish, index, phase]);

  // Hero voice cue per exercise + motivation
  useEffect(() => {
    if (phase !== "live" || spoken.current === index) return;
    spoken.current = index;
    const cue = hero.motivation[index % hero.motivation.length];
    setCheer(cue);
    speak(`${exercise.name}. ${exercise.cue}. ${cue}`, voice);
  }, [index, phase, voice, exercise, hero]);

  if (phase === "intro") {
    return (
      <main className="relative min-h-dvh overflow-hidden bg-black">
        <motion.img
          src={hero.img}
          alt={`${hero.name} cinematic entrance`}
          width={768}
          height={1024}
          initial={{ scale: 1.2, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.6, ease: "easeOut" }}
          className="absolute inset-0 size-full object-cover object-top"
        />
        <motion.div
          aria-hidden
          animate={{ opacity: [0.35, 0.75, 0.35] }}
          transition={{ duration: 2.4, repeat: Infinity }}
          className={cn("absolute inset-0 bg-gradient-to-t", hero.aura)}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/10 to-black" />

        <div className="relative flex min-h-dvh flex-col justify-end px-6 pb-10">
          <motion.p
            initial={{ letterSpacing: "0.6em", opacity: 0 }}
            animate={{ letterSpacing: "0.3em", opacity: 1 }}
            transition={{ duration: 1.2 }}
            className="text-[10px] font-bold text-crimson uppercase"
          >
            Mission briefing · {workout.name} · {mins} min
          </motion.p>
          <motion.h1
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.7 }}
            className="font-display text-5xl leading-none uppercase"
          >
            {hero.name}
          </motion.h1>
          <p className="mt-1 text-sm text-muted-foreground">{hero.title} · {hero.element}</p>

          <div className="glass-strong mt-5 min-h-28 rounded-3xl p-5">
            <AnimatePresence mode="wait">
              <motion.p
                key={line}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                className="font-display text-xl leading-snug uppercase"
              >
                “{hero.intro[line]}”
              </motion.p>
            </AnimatePresence>
            <div className="mt-4 flex gap-1.5">
              {hero.intro.map((_, i) => (
                <span
                  key={i}
                  className={cn(
                    "h-1 flex-1 rounded-full",
                    i <= line ? "grad-red" : "bg-white/15",
                  )}
                />
              ))}
            </div>
          </div>

          <div className="mt-5 flex gap-3">
            <FlexButton
              variant="glass"
              className="w-auto flex-1"
              onClick={() => setVoice((v) => !v)}
            >
              {voice ? <Volume2 className="size-4" /> : <VolumeX className="size-4" />} Voice
            </FlexButton>
            <FlexButton
              className="animate-glowpulse flex-[2]"
              onClick={() => {
                window.speechSynthesis?.cancel();
                setPhase("live");
              }}
            >
              <Play className="size-4" /> Mission Begins
            </FlexButton>
          </div>
        </div>
      </main>
    );
  }

  if (phase === "complete" && result) {
    const rank = rankFor(result.progress.xp);
    return (
      <main className="relative min-h-dvh overflow-hidden bg-black px-5 pt-8 pb-10">
        <img
          src={hero.img}
          alt={hero.name}
          width={768}
          height={1024}
          className="absolute inset-0 size-full object-cover object-top opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/85 to-black" />
        <div className="relative">
          <motion.div
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 180, damping: 14 }}
            className="mx-auto mb-4 grid size-24 place-items-center rounded-full grad-red animate-glowpulse"
          >
            <Trophy className="size-10 text-primary-foreground" />
          </motion.div>
          <h1 className="text-center font-display text-4xl leading-none uppercase">
            Mission Complete
          </h1>
          <p className="mt-2 text-center text-sm text-muted-foreground">
            “Congratulations. You completed today's challenge. See you tomorrow, Hero.” — {hero.name}
          </p>

          <div className="mt-6 grid grid-cols-2 gap-3">
            <Stat icon={<Sparkles className="size-4" />} label="XP earned" value={`+${result.xp}`} />
            <Stat icon={<Flame className="size-4" />} label="Calories" value={`${result.kcal}`} />
            <Stat icon={<Award className="size-4" />} label="Streak" value={`${result.progress.streak} days`} />
            <Stat icon={<Trophy className="size-4" />} label="Missions" value={`${result.progress.missions}`} />
          </div>

          <div className="glass mt-4 rounded-3xl p-5">
            <div className="mb-2 flex items-center justify-between">
              <p className="font-display text-lg uppercase">{rank.current}</p>
              <p className="text-xs text-muted-foreground">
                {rank.next ? `${rank.toNext} XP → ${rank.next}` : "Max rank"}
              </p>
            </div>
            <ProgressBar value={rank.progress} />
          </div>

          {result.newBadges.length > 0 && (
            <div className="glass mt-4 rounded-3xl p-5">
              <p className="mb-3 text-[10px] font-bold tracking-[0.25em] text-crimson uppercase">
                Badges unlocked
              </p>
              <div className="flex flex-wrap gap-2">
                {result.newBadges.map((id) => (
                  <Chip key={id} tone="red">
                    {BADGES.find((b) => b.id === id)?.name}
                  </Chip>
                ))}
              </div>
            </div>
          )}

          <div className="mt-6 space-y-3">
            <FlexButton onClick={() => navigate({ to: "/online" })}>
              <Play className="size-4" /> New Mission
            </FlexButton>
            <FlexButton variant="glass" onClick={() => navigate({ to: "/home" })}>
              Back to base
            </FlexButton>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="relative min-h-dvh overflow-hidden bg-black">
      <AnimatePresence mode="popLayout">
        <motion.img
          key={index}
          src={hero.img}
          alt={`${hero.name} performing ${exercise.name} — ${exercise.pose}`}
          width={768}
          height={1024}
          initial={{ opacity: 0, scale: 1.1 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 1.02 }}
          transition={{ duration: 0.9, ease: "easeInOut" }}
          className="absolute inset-0 size-full object-cover object-top"
        />
      </AnimatePresence>
      <motion.div
        aria-hidden
        animate={{ opacity: playing ? [0.2, 0.5, 0.2] : 0.2 }}
        transition={{ duration: 2, repeat: Infinity }}
        className={cn("absolute inset-0 bg-gradient-to-t", hero.aura)}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/75 via-transparent to-black/95" />

      <header className="relative flex items-start justify-between px-5 pt-6">
        <div>
          <p className="text-[10px] font-bold tracking-[0.25em] text-crimson uppercase">
            {workout.name} · {hero.name}
          </p>
          <h1 className="mt-1 font-display text-2xl uppercase">Mission Live</h1>
        </div>
        <button
          onClick={finish}
          aria-label="End mission"
          className="tap grid size-11 place-items-center rounded-2xl glass-strong"
        >
          <X className="size-5" />
        </button>
      </header>

      <AnimatePresence>
        {cheer && (
          <motion.div
            key={cheer + index}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0 }}
            className="glass-strong absolute top-24 left-5 max-w-[70%] rounded-2xl px-4 py-2 text-sm"
          >
            <span className="text-crimson">{hero.name}:</span> “{cheer}”
          </motion.div>
        )}
      </AnimatePresence>

      <div className="absolute right-5 bottom-44 left-5">
        <AnimatePresence mode="wait">
          <motion.div
            key={exercise.name}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className="mb-4"
          >
            <h2 className="font-display text-4xl leading-none uppercase">{exercise.name}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{exercise.cue}</p>
            <p className="mt-1 text-[11px] tracking-widest text-crimson uppercase">
              Hero pose · {exercise.pose}
            </p>
          </motion.div>
        </AnimatePresence>

        <div className="mb-3 flex items-center gap-4 text-sm">
          <span className="font-display text-3xl tabular-nums">
            {Math.max(0, exercise.seconds - elapsed)}s
          </span>
          <span className="flex items-center gap-1 text-muted-foreground">
            <Flame className="size-4 text-crimson" /> {kcal} kcal
          </span>
          <motion.span
            animate={{ scale: [1, 1.25, 1] }}
            transition={{ duration: 0.9, repeat: Infinity }}
            className="flex items-center gap-1 text-muted-foreground"
          >
            <Heart className="size-4 fill-crimson text-crimson" /> 138
          </motion.span>
        </div>
        <ProgressBar value={(done / totalSeconds) * 100} />
        <p className="mt-2 text-[11px] tracking-widest text-muted-foreground uppercase">
          Exercise {index + 1} of {exercises.length} · {getHeroProgress().streak}-day streak
        </p>
      </div>

      <div className="absolute right-5 bottom-6 left-5">
        <div className="glass-strong flex items-center justify-between rounded-full p-3">
          <Ctrl
            label="Previous exercise"
            onClick={() => {
              setElapsed(0);
              spoken.current = -1;
              setIndex((i) => Math.max(0, i - 1));
            }}
          >
            <SkipBack className="size-5" />
          </Ctrl>
          <Ctrl label="Toggle hero voice" onClick={() => setVoice((v) => !v)}>
            {voice ? <Volume2 className="size-5" /> : <VolumeX className="size-5" />}
          </Ctrl>
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? "Pause" : "Play"}
            className="animate-glowpulse grid size-16 place-items-center rounded-full grad-red"
          >
            {playing ? (
              <Pause className="size-7 text-primary-foreground" />
            ) : (
              <Play className="size-7 text-primary-foreground" />
            )}
          </motion.button>
          <Ctrl
            label="Next exercise"
            onClick={() => {
              setElapsed(0);
              spoken.current = -1;
              setIndex((i) => Math.min(exercises.length - 1, i + 1));
            }}
          >
            <SkipForward className="size-5" />
          </Ctrl>
          <Ctrl label="Finish mission" onClick={finish}>
            <Trophy className="size-5" />
          </Ctrl>
        </div>
      </div>
    </main>
  );
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="glass rounded-3xl p-4">
      <span className="flex items-center gap-1.5 text-[10px] tracking-[0.2em] text-crimson uppercase">
        {icon} {label}
      </span>
      <p className="mt-1 font-display text-2xl uppercase">{value}</p>
    </div>
  );
}

function Ctrl({
  children,
  onClick,
  label,
  className,
}: {
  children: React.ReactNode;
  onClick: () => void;
  label: string;
  className?: string;
}) {
  return (
    <motion.button
      whileTap={{ scale: 0.88 }}
      onClick={onClick}
      aria-label={label}
      className={cn(
        "tap grid size-12 place-items-center rounded-full bg-white/8 text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
        className,
      )}
    >
      {children}
    </motion.button>
  );
}
