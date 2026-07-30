import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import {
  Flame,
  Heart,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { ProgressBar } from "@/components/flex/ui";
import { AVATARS, AVATAR_MAP, EXERCISES, WORKOUT_MAP } from "@/lib/flex-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/session")({
  head: () => ({
    meta: [
      { title: "Live AI Session — Flex" },
      {
        name: "description",
        content: "Full-screen AI guided workout player with voice cues, timer and calorie tracking.",
      },
      { property: "og:title", content: "Live AI Session — Flex" },
      { property: "og:description", content: "Your Flex AI coach guides every rep in real time." },
    ],
  }),
  component: Session,
});

function Session() {
  const navigate = useNavigate();
  const [avatar, setAvatar] = useState(AVATARS[0]);
  const [workoutName, setWorkoutName] = useState("Full Body");
  const [index, setIndex] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [voice, setVoice] = useState(true);
  const spoken = useRef(-1);

  const exercise = EXERCISES[index];

  useEffect(() => {
    const raw = window.sessionStorage.getItem("flex.session");
    if (!raw) {
      navigate({ to: "/online" });
      return;
    }
    const s = JSON.parse(raw) as { avatarId: string; workoutId: string; mins: number };
    setAvatar(AVATAR_MAP[s.avatarId] ?? AVATARS[0]);
    setWorkoutName(WORKOUT_MAP[s.workoutId]?.name ?? "Full Body");
  }, [navigate]);

  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(t);
  }, [playing]);

  useEffect(() => {
    if (elapsed >= exercise.seconds) {
      setElapsed(0);
      setIndex((i) => {
        if (i + 1 >= EXERCISES.length) {
          toast.success("Session complete. Great work!");
          setPlaying(false);
          return i;
        }
        return i + 1;
      });
    }
  }, [elapsed, exercise.seconds]);

  useEffect(() => {
    if (!voice || spoken.current === index) return;
    spoken.current = index;
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.speak(
        new SpeechSynthesisUtterance(`${exercise.name}. ${exercise.cue}`),
      );
    }
  }, [index, voice, exercise]);

  const totalSeconds = EXERCISES.reduce((a, e) => a + e.seconds, 0);
  const done = EXERCISES.slice(0, index).reduce((a, e) => a + e.seconds, 0) + elapsed;
  const kcal = Math.round((done / 60) * 8);

  return (
    <main className="relative min-h-dvh overflow-hidden bg-black">
      <AnimatePresence mode="popLayout">
        <motion.img
          key={index}
          src={avatar.img}
          alt={`${avatar.name} demonstrating ${exercise.name}`}
          initial={{ opacity: 0, scale: 1.08 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 1.02 }}
          transition={{ duration: 0.9, ease: "easeInOut" }}
          className="absolute inset-0 size-full object-cover"
        />
      </AnimatePresence>
      <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-transparent to-black/90" />

      <header className="relative flex items-start justify-between px-5 pt-6">
        <div>
          <p className="text-[10px] font-bold tracking-[0.25em] text-crimson uppercase">
            {workoutName} · {avatar.name}
          </p>
          <h1 className="mt-1 font-display text-2xl uppercase">Live Session</h1>
        </div>
        <button
          onClick={() => navigate({ to: "/home" })}
          aria-label="End session"
          className="tap grid size-11 place-items-center rounded-2xl glass-strong"
        >
          <X className="size-5" />
        </button>
      </header>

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
          Exercise {index + 1} of {EXERCISES.length}
        </p>
      </div>

      <div className="absolute right-5 bottom-6 left-5">
        <div className="glass-strong flex items-center justify-between rounded-full p-3">
          <Ctrl
            label="Previous exercise"
            onClick={() => {
              setElapsed(0);
              setIndex((i) => Math.max(0, i - 1));
            }}
          >
            <SkipBack className="size-5" />
          </Ctrl>
          <Ctrl label="Toggle voice" onClick={() => setVoice((v) => !v)}>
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
              setIndex((i) => Math.min(EXERCISES.length - 1, i + 1));
            }}
          >
            <SkipForward className="size-5" />
          </Ctrl>
          <Ctrl label="Finish session" onClick={() => navigate({ to: "/home" })}>
            <X className="size-5" />
          </Ctrl>
        </div>
      </div>
    </main>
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
