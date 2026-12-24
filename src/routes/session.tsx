import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Accessibility,
  Award,
  Flame,
  
  Maximize2,
  Mic,
  MicOff,
  Minimize2,
  Music2,

  Pause,
  Play,
  RefreshCw,
  WifiOff,

  Sparkles,
  SkipBack,
  SkipForward,
  Trophy,
  Volume2,
  Waves,
  VolumeX,
  X,
} from "lucide-react";
import { Chip, FlexButton, ProgressBar } from "@/components/flex/ui";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { HeroStage, type StageMode } from "@/components/flex/hero-stage";
import { clipRate, holdProfile } from "@/lib/clip-tempo";
import { SMOOTHING, useSmoothing } from "@/lib/smoothing";

import { useClipHealth } from "@/hooks/use-clip-health";
import { MuscleOverlay } from "@/components/flex/muscle-overlay";

import { BADGES, rankFor, type HeroExercise } from "@/lib/heroes";
import {
  AVATAR_INDEX,
  AVATARS,
  ONLINE_TYPES,
  TYPE_INDEX,
  onlineMissionPlan,
  type Avatar,
  type OnlineType,
} from "@/lib/online-plan";
import { WorkoutMusic } from "@/lib/workout-music";
import { useVoiceCommands } from "@/hooks/use-voice-commands";
import { isMember } from "@/lib/membership";

import { completeMission, type HeroProgress } from "@/lib/flex-store";
import { HAPTIC, haptic } from "@/lib/haptics";
import { useReducedMotionPref } from "@/hooks/use-reduced-motion-pref";
import { cn } from "@/lib/utils";
import { crossedAnchor, cuePlan } from "@/lib/voice-sync";


export const Route = createFileRoute("/session")({
  head: () => ({
    meta: [
      { title: "Mission Live — Train With Your Superhero | Flex" },
      {
        name: "description",
        content:
          "Your AI superhero stays on screen and demonstrates every single exercise, with synced voice coaching, XP and mission badges.",
      },
      { property: "og:title", content: "Mission Live — Train With Your Superhero | Flex" },
      {
        property: "og:description",
        content: "A visual workout player: watch your hero perform every move, rep for rep.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Session,
});

type Phase = "intro" | "preview" | "live" | "complete";

const PREVIEW_SECONDS = 4;

function speak(
  text: string,
  enabled: boolean,
  interrupt = false,
  tone?: { pitch: number; rate: number },
) {
  if (!enabled) return;
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  if (interrupt) window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.rate = tone?.rate ?? 0.98;
  u.pitch = tone?.pitch ?? 1;
  window.speechSynthesis.speak(u);
}

function Session() {
  const navigate = useNavigate();
  const { reduced, setReduced } = useReducedMotionPref();
  const { mode: smoothing, toggle: toggleSmoothing } = useSmoothing();
  const [hero, setHero] = useState<Avatar>(AVATARS[0]);
  const [workout, setWorkout] = useState<OnlineType>(ONLINE_TYPES[0]);
  const [mins, setMins] = useState(10);
  const [phase, setPhase] = useState<Phase>("intro");
  const [line, setLine] = useState(0);
  const [index, setIndex] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [countdown, setCountdown] = useState(PREVIEW_SECONDS);
  const [playing, setPlaying] = useState(true);
  const [voice, setVoice] = useState(true);
  const [music, setMusic] = useState(true);
  const [listenOn, setListenOn] = useState(true);
  const [fullscreen, setFullscreen] = useState(false);
  const [scriptLine, setScriptLine] = useState(0);
  /** Focus mode: chrome fades away so only the workout is visible. */
  const [chrome, setChrome] = useState(true);
  const [confirmExit, setConfirmExit] = useState(false);
  const chromeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [result, setResult] = useState<{ progress: HeroProgress; newBadges: string[]; xp: number; kcal: number } | null>(
    null,
  );
  const spokenScript = useRef("");
  /** Next coaching line awaiting its movement phase. */
  const cueRef = useRef(0);
  /** Loop position on the previous animation frame. */
  const prevPhaseRef = useRef(0);
  const elapsedRef = useRef(0);
  const stageRef = useRef<HTMLElement | null>(null);
  const musicRef = useRef<WorkoutMusic | null>(null);

  const tone = useMemo(() => ({ pitch: hero.pitch, rate: hero.rate }), [hero.pitch, hero.rate]);

  // Each avatar teaches their own selection of the type's movement pool, so
  // switching trainer genuinely changes the session, then repeated in rounds.
  const exercises = useMemo(
    () => onlineMissionPlan(workout.id, mins, hero.id),
    [workout.id, mins, hero.id],
  );

  const exercise = exercises[index] ?? exercises[0];

  /** Automatic hold-pose detection for the current movement. */
  const hold = useMemo(
    () => holdProfile(exercise?.name ?? "", exercise?.pose),
    [exercise?.name, exercise?.pose],
  );
  const stageHold = useMemo(
    () => (hold ? { seconds: hold.seconds, at: hold.at } : null),
    [hold],
  );
  const [holdLeft, setHoldLeft] = useState(0);
  const onHoldChange = useCallback(
    (holding: boolean, remaining: number) => setHoldLeft(holding ? remaining : 0),
    [],
  );





  /** Runtime health probe for the current clip URL (404 / network detection). */
  const { health, detail, retry, attempt } = useClipHealth(exercise?.clip);
  const [stageMode, setStageMode] = useState<StageMode>("loading");
  const degraded = health === "unreachable" || stageMode === "fallback";
  const [dismissed, setDismissed] = useState(false);
  useEffect(() => setDismissed(false), [exercise?.clip, attempt]);


  const toggleFullscreen = useCallback(() => {
    haptic(HAPTIC.tap);
    const el = stageRef.current;
    if (!el) return;
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined);
    else void el.requestFullscreen?.().catch(() => undefined);
  }, []);

  useEffect(() => {
    const onChange = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  useEffect(() => {
    const raw = window.sessionStorage.getItem("flex.mission");
    if (!raw) {
      navigate({ to: "/online" });
      return;
    }
    // Membership is required before any online workout can start.
    if (!isMember()) {
      navigate({ to: "/membership" });
      return;
    }
    const s = JSON.parse(raw) as { typeId: string; avatarId: string; mins: number };
    const type = TYPE_INDEX[s.typeId] ?? ONLINE_TYPES[0];
    setWorkout(type);
    setHero(AVATAR_INDEX[s.avatarId] ?? AVATARS[0]);
    setMins(s.mins || type.fixed || 30);
  }, [navigate]);

  // Workout-specific background music (upbeat vs meditative).
  const sessionRunning = phase === "live" || phase === "preview";
  useEffect(() => {
    if (!sessionRunning) return;
    const m = new WorkoutMusic();
    musicRef.current = m;
    void m.start(workout.music);
    return () => {
      m.stop();
      musicRef.current = null;
    };
  }, [sessionRunning, workout.music]);

  useEffect(() => {
    musicRef.current?.setMuted(!music || !playing);
  }, [music, playing]);


  useEffect(() => () => window.speechSynthesis?.cancel(), []);


  // Cinematic intro, line by line
  useEffect(() => {
    if (phase !== "intro") return;
    speak(hero.intro[line], voice, false, tone);
    if (line >= hero.intro.length - 1) return;
    const t = setTimeout(() => setLine((l) => l + 1), 2400);
    return () => clearTimeout(t);
  }, [phase, line, hero, voice, tone]);

  // Holographic pose preview countdown before every exercise
  useEffect(() => {
    if (phase !== "preview" || confirmExit) return;
    if (countdown === PREVIEW_SECONDS) {
      speak(`Next up. ${exercise.name}. ${exercise.cue}.`, voice, true, tone);
    }
    if (countdown <= 0) {
      haptic(HAPTIC.start);
      setPhase("live");
      return;
    }
    const t = setTimeout(() => {
      haptic(HAPTIC.tap);
      setCountdown((c) => c - 1);
    }, 1000);
    return () => clearTimeout(t);
  }, [phase, countdown, exercise, voice, tone, confirmExit]);

  // Live clock
  useEffect(() => {
    if (phase !== "live" || !playing) return;
    const t = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(t);
  }, [phase, playing]);

  const totalSeconds = exercises.reduce((a: number, e: HeroExercise) => a + e.seconds, 0);
  const done =
    exercises.slice(0, index).reduce((a: number, e: HeroExercise) => a + e.seconds, 0) + elapsed;

  const kcal = Math.round((done / 60) * (workout.burn / 45));

  const finish = useCallback(() => {
    const xp = mins * 12 + 60;
    const burned = Math.max(kcal, Math.round((workout.burn * mins) / 45));
    const r = completeMission({ heroId: hero.id, xp, kcal: burned, minutes: mins });
    setResult({ ...r, xp, kcal: burned });
    setPlaying(false);
    setPhase("complete");
    haptic(HAPTIC.complete);
    speak("Workout complete. Great session — see you tomorrow.", voice, true, tone);
  }, [hero.id, kcal, mins, voice, workout.burn, tone]);

  const requestEnd = useCallback(() => {
    const pct = totalSeconds > 0 ? done / totalSeconds : 0;
    if (pct >= 0.8 || index + 1 >= exercises.length) {
      finish();
      return;
    }
    haptic(HAPTIC.tap);
    setPlaying(false);
    setConfirmExit(true);
  }, [done, exercises.length, finish, index, totalSeconds]);

  const goTo = useCallback(
    (next: number) => {
      haptic(HAPTIC.select);
      window.speechSynthesis?.cancel();
      setElapsed(0);
      setScriptLine(0);
      spokenScript.current = "";
      setCountdown(PREVIEW_SECONDS);
      setIndex(next);
      setPhase("preview");
    },
    [],
  );

  // Advance exercises
  useEffect(() => {
    if (phase !== "live" || confirmExit) return;
    if (elapsed < exercise.seconds) return;
    if (index + 1 >= exercises.length) {
      finish();
      return;
    }
    goTo(index + 1);
  }, [elapsed, exercise.seconds, exercises.length, finish, goTo, index, phase, confirmExit]);

  /* ---------------------------- VOICE COMMANDS ------------------------------ */
  // "Please stop now" / "Please start" / "Please repeat the last step" /
  // "Please move to the next step" — handled live while the session runs.
  const {
    listening,
    supported: micSupported,
    heard,
  } = useVoiceCommands(
    {
      stop: () => {
        setPlaying(false);
        window.speechSynthesis?.cancel();
        haptic(HAPTIC.tap);
      },
      start: () => {
        setPlaying(true);
        haptic(HAPTIC.start);
      },
      repeat: () => {
        setPlaying(true);
        goTo(Math.max(0, index - 1));
      },
      next: () => {
        setPlaying(true);
        goTo(Math.min(exercises.length - 1, index + 1));
      },
    },
    listenOn && (phase === "live" || phase === "preview"),
  );

  /** Any touch/mouse/key wakes the controls, then they fade again. */
  const wake = useCallback(() => {
    setChrome(true);
    if (chromeTimer.current) clearTimeout(chromeTimer.current);
    chromeTimer.current = setTimeout(() => setChrome(false), 3200);
  }, []);

  useEffect(() => {
    if (phase !== "live" || !playing) {
      if (chromeTimer.current) clearTimeout(chromeTimer.current);
      setChrome(true);
      return;
    }
    wake();
    return () => {
      if (chromeTimer.current) clearTimeout(chromeTimer.current);
    };
  }, [phase, playing, index, wake]);



  /* ------------------- VOICE ↔ ANIMATION SYNCHRONISATION -------------------- */
  // Each coaching line is pinned to a movement phase of the looping
  // demonstration (setup, lowering, peak, drive). A line waits for its slot in
  // the exercise, then speaks the instant the hero hits that exact phase.
  const plan = useMemo(
    () => cuePlan(exercise.name, exercise.script.length, exercise.seconds),
    [exercise],
  );

  useEffect(() => {
    elapsedRef.current = elapsed;
  }, [elapsed]);

  useEffect(() => {
    cueRef.current = 0;
    prevPhaseRef.current = 0;
    setScriptLine(0);
  }, [index, phase]);

  const handleLoopPhase = useCallback(
    (p: number, live: boolean) => {
      const prev = prevPhaseRef.current;
      prevPhaseRef.current = p;
      if (phase !== "live") return;

      const i = cueRef.current;
      if (i >= plan.length) return;

      const cue = plan[i];
      if (elapsedRef.current < cue.after) return;
      // Without a decodable clip the phase is simulated, so cues still land on
      // the same rhythm instead of going silent.
      if (!crossedAnchor(prev, p, cue.anchor)) return;

      cueRef.current = i + 1;
      spokenScript.current = `${index}:${i}`;
      setScriptLine(i);
      speak(exercise.script[i], voice, false, tone);
      if (live) haptic(HAPTIC.tap);
    },
    [exercise, index, phase, plan, voice, tone],
  );


  /* ---------------------------------- INTRO --------------------------------- */
  if (phase === "intro") {
    return (
      <main className="relative min-h-dvh overflow-hidden bg-black">
        <motion.img
          src={hero.img}
          alt={`${hero.name} cinematic entrance`}
          width={768}
          height={1024}
          initial={reduced ? { opacity: 0 } : { scale: 1.2, opacity: 0 }}
          animate={reduced ? { opacity: 1 } : { scale: 1, opacity: 1 }}
          transition={{ duration: reduced ? 0.3 : 1.6, ease: "easeOut" }}
          className="absolute inset-0 size-full object-cover object-top"
        />
        {!reduced && (
          <motion.div
            aria-hidden
            animate={{ opacity: [0.35, 0.75, 0.35] }}
            transition={{ duration: 2.4, repeat: Infinity }}
            className={cn("absolute inset-0 bg-gradient-to-t", hero.aura)}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/10 to-black" />

        <div className="relative flex min-h-dvh flex-col justify-end px-6 pb-10">
          <p className="text-[10px] font-bold tracking-[0.3em] text-crimson uppercase">
            Mission briefing · {workout.name} · {mins} min
          </p>
          <motion.h1
            initial={reduced ? false : { y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.7 }}
            className="font-display text-5xl leading-none uppercase"
          >
            {hero.name}
          </motion.h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {hero.title} · {hero.element}
          </p>

          <div className="glass-strong mt-5 min-h-28 rounded-3xl p-5">
            <AnimatePresence mode="wait">
              <motion.p
                key={line}
                initial={{ opacity: 0, y: reduced ? 0 : 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: reduced ? 0 : -12 }}
                className="font-display text-xl leading-snug uppercase"
              >
                “{hero.intro[line]}”
              </motion.p>
            </AnimatePresence>
            <div className="mt-4 flex gap-1.5">
              {hero.intro.map((_, i) => (
                <span
                  key={i}
                  className={cn("h-1 flex-1 rounded-full", i <= line ? "grad-red" : "bg-white/15")}
                />
              ))}
            </div>
          </div>

          <div className="mt-4 flex gap-2">
            <ToggleChip
              active={voice}
              onClick={() => {
                haptic(HAPTIC.tap);
                setVoice((v) => !v);
              }}
              icon={voice ? <Volume2 className="size-4" /> : <VolumeX className="size-4" />}
              label="Voice"
            />
            <ToggleChip
              active={reduced}
              onClick={() => {
                haptic(HAPTIC.tap);
                setReduced(!reduced);
              }}
              icon={<Accessibility className="size-4" />}
              label="Reduced motion"
            />
            <ToggleChip
              active={smoothing === "ultra"}
              onClick={() => {
                haptic(HAPTIC.tap);
                toggleSmoothing();
              }}
              icon={<Waves className="size-4" />}
              label={`Smoothing · ${SMOOTHING[smoothing].label}`}
            />
          </div>
          <p className="mt-2 text-[10px] tracking-widest text-muted-foreground uppercase">
            {SMOOTHING[smoothing].hint}
          </p>

          <FlexButton
            className={cn("mt-4", !reduced && "animate-glowpulse")}
            onClick={() => {
              haptic(HAPTIC.start);
              window.speechSynthesis?.cancel();
              setCountdown(PREVIEW_SECONDS);
              setPhase("preview");
            }}
          >
            <Play className="size-4" /> Mission Begins
          </FlexButton>
        </div>
      </main>
    );
  }

  /* -------------------------------- COMPLETE -------------------------------- */
  if (phase === "complete" && result) {
    const rank = rankFor(result.progress.xp);
    return (
      <main className="relative min-h-dvh overflow-hidden bg-black px-5 pt-8 pb-10">
        <img
          src={exercises[exercises.length - 1].img}
          alt={`${hero.name} cooling down`}
          width={768}
          height={1152}
          className="absolute inset-0 size-full object-cover object-top opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/85 to-black" />
        <div className="relative">
          <motion.div
            initial={reduced ? { opacity: 0 } : { scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={reduced ? { duration: 0.25 } : { type: "spring", stiffness: 180, damping: 14 }}
            className={cn(
              "mx-auto mb-4 grid size-24 place-items-center rounded-full grad-red",
              !reduced && "animate-glowpulse",
            )}
          >
            <Trophy className="size-10 text-primary-foreground" />
          </motion.div>
          <h1 className="text-center font-display text-4xl leading-none uppercase">Mission Complete</h1>
          <p className="mt-2 text-center text-sm text-muted-foreground">
            “Congratulations. You completed today's challenge. See you tomorrow, Hero.” — {hero.name}
          </p>

          <div className="mt-6 grid grid-cols-2 gap-3">
            <Stat icon={<Sparkles className="size-4" />} label="XP earned" value={`+${result.xp}`} />
            <Stat icon={<Flame className="size-4" />} label="Calories" value={`${result.kcal}`} />
            <Stat
              icon={<Award className="size-4" />}
              label="Streak"
              value={`${result.progress.streak} ${result.progress.streak === 1 ? "day" : "days"}`}
            />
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
            <FlexButton
              onClick={() => {
                haptic(HAPTIC.tap);
                navigate({ to: "/online" });
              }}
            >
              <Play className="size-4" /> New Mission
            </FlexButton>
            <FlexButton
              variant="glass"
              onClick={() => {
                haptic(HAPTIC.tap);
                navigate({ to: "/home" });
              }}
            >
              Back to base
            </FlexButton>
          </div>
        </div>
      </main>
    );
  }

  /* ------------------------- PREVIEW + LIVE (visual player) ------------------ */
  const isPreview = phase === "preview";

  return (
    <main
      ref={stageRef}
      onPointerDown={wake}
      onMouseMove={wake}
      onKeyDown={wake}
      className="relative min-h-dvh overflow-hidden bg-black"
    >
      {/* The hero fills the screen and physically performs the current movement */}
      <HeroStage
        clip={exercise.clip}
        poster={exercise.img}
        nextClip={exercises[index + 1]?.clip}
        playing={isPreview ? true : playing}
        reduced={reduced}
        alt={`${hero.name} demonstrating ${exercise.name} — ${exercise.pose}`}
        rate={clipRate(exercise.name, exercise.pose)}
        smoothing={smoothing}
        hold={stageHold}
        onHoldChange={onHoldChange}

        forceFallback={health === "unreachable"}
        retryKey={attempt}
        onModeChange={setStageMode}
        onLoopPhase={handleLoopPhase}
      />

      {/* Breathing "live demo" motion — only while chrome is up, so focus mode
          leaves the trainer completely unobstructed */}
      {!reduced && !isPreview && playing && chrome && (
        <motion.div
          aria-hidden
          animate={{ opacity: [0, 0.35, 0] }}
          transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
          className={cn("absolute inset-0 bg-gradient-to-t", hero.aura)}
        />
      )}
      <motion.div
        animate={{ opacity: chrome || isPreview ? 1 : 0.18 }}
        transition={{ duration: 0.4 }}
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/70 via-transparent to-black/90"
      />


      {/* Clip health: degraded-mode notice with an explicit retry */}
      <AnimatePresence>
        {degraded && !dismissed && (chrome || isPreview) && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="absolute inset-x-4 top-24 z-30"
          >
            <div className="glass-strong flex items-start gap-3 rounded-2xl border border-primary/40 p-4">
              <WifiOff className="mt-0.5 size-5 shrink-0 text-crimson" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold">Demo clip unavailable</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {detail ?? "The animation couldn't be decoded."} Showing {hero.name}'s pose
                  preview with tempo cues instead — coaching continues.
                </p>
                <div className="mt-3 flex gap-2">
                  <button
                    onClick={() => {
                      haptic(HAPTIC.tap);
                      retry();
                    }}
                    className="tap inline-flex items-center gap-1.5 rounded-xl bg-primary px-3 py-2 text-xs font-bold text-primary-foreground"
                  >
                    <RefreshCw className={cn("size-3.5", health === "checking" && "animate-spin")} />
                    Retry
                  </button>
                  <button
                    onClick={() => setDismissed(true)}
                    className="tap rounded-xl bg-white/10 px-3 py-2 text-xs font-bold text-muted-foreground"
                  >
                    Continue anyway
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>


      {/* Holographic scan cue before the exercise starts */}
      <AnimatePresence>
        {isPreview && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0"
          >
            <div className="absolute inset-0 bg-[repeating-linear-gradient(0deg,transparent_0px,transparent_3px,oklch(0.63_0.245_22/0.10)_4px)]" />
            {!reduced && (
              <motion.div
                aria-hidden
                initial={{ top: "0%" }}
                animate={{ top: ["0%", "100%"] }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                className="absolute right-0 left-0 h-24 bg-gradient-to-b from-transparent via-crimson/25 to-transparent"
              />
            )}
            <div className="absolute inset-x-6 top-1/2 -translate-y-1/2 text-center">
              <p className="text-[10px] font-bold tracking-[0.35em] text-crimson uppercase">
                Hero demonstration
              </p>
              <h2 className="mt-2 font-display text-5xl leading-none uppercase">{exercise.name}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{exercise.cue}</p>
              <motion.p
                key={countdown}
                initial={{ scale: reduced ? 1 : 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="mt-6 font-display text-7xl leading-none text-crimson tabular-nums"
              >
                {countdown}
              </motion.p>
              <FlexButton
                variant="glass"
                className="mt-6"
                onClick={() => {
                  haptic(HAPTIC.start);
                  setCountdown(0);
                }}
              >
                Skip preview
              </FlexButton>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.header
        animate={{ opacity: chrome ? 1 : 0, y: chrome ? 0 : -16 }}
        transition={{ duration: 0.28 }}
        style={{ pointerEvents: chrome ? "auto" : "none" }}
        className="relative z-20 flex items-start justify-between gap-2 px-4 pt-6"
      >
        <div className="min-w-0 pt-1 pr-1">
          <h1 className="font-display text-sm leading-tight uppercase sm:text-base">
            {isPreview ? "Get Ready" : workout.name}
          </h1>
          <p className="truncate text-[10px] font-bold tracking-[0.2em] text-crimson uppercase">
            {hero.name}
          </p>
        </div>
        <div className="flex shrink-0 gap-1">
          <IconBtn
            label={reduced ? "Enable animations" : "Reduce motion"}
            active={reduced}
            onClick={() => {
              haptic(HAPTIC.tap);
              setReduced(!reduced);
            }}
          >
            <Accessibility className="size-4 sm:size-5" />
          </IconBtn>
          <IconBtn
            label={music ? "Mute background music" : "Play background music"}
            active={music}
            onClick={() => {
              haptic(HAPTIC.tap);
              setMusic((v) => !v);
            }}
          >
            <Music2 className="size-4 sm:size-5" />
          </IconBtn>
          <IconBtn
            label={listenOn ? "Disable voice commands" : "Enable voice commands"}
            active={listenOn && listening}
            onClick={() => {
              haptic(HAPTIC.tap);
              setListenOn((v) => !v);
            }}
          >
            {listenOn ? <Mic className="size-4 sm:size-5" /> : <MicOff className="size-4 sm:size-5" />}
          </IconBtn>
          <IconBtn
            label={fullscreen ? "Exit fullscreen" : "Fullscreen"}
            active={fullscreen}
            onClick={toggleFullscreen}
          >
            {fullscreen ? <Minimize2 className="size-4 sm:size-5" /> : <Maximize2 className="size-4 sm:size-5" />}
          </IconBtn>
          <IconBtn label="End mission" onClick={requestEnd}>
            <X className="size-4 sm:size-5" />
          </IconBtn>
        </div>
      </motion.header>

      {/* Voice-command status — hidden entirely in focus mode */}
      <AnimatePresence>
        {chrome && (

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="pointer-events-none absolute inset-x-5 top-[4.6rem] z-20 flex justify-end"
          >
            <span
              className={cn(
                "glass rounded-full px-3 py-1.5 text-[10px] tracking-widest uppercase",
                listenOn && listening ? "text-crimson" : "text-muted-foreground",
              )}
            >
              {!micSupported
                ? "Voice off"
                : !listenOn
                  ? "Voice off"
                  : heard
                    ? `“${heard}”`
                    : "Stop · Start · Repeat · Next"}
            </span>
          </motion.div>
        )}
      </AnimatePresence>


      {/* Targeted muscle map for strength work — hidden in focus mode */}
      {!isPreview && chrome && exercise.muscles && exercise.muscles.length > 0 && (
        <MuscleOverlay muscles={exercise.muscles} reduced={reduced} />
      )}


      {!isPreview && (
        <motion.div
          animate={{ opacity: chrome ? 1 : 0 }}
          transition={{ duration: 0.28 }}
          className="pointer-events-none"
        >
          {/* Synced coaching subtitle */}
          <AnimatePresence mode="wait">
            <motion.div
              key={`${index}-${scriptLine}`}
              initial={{ opacity: 0, y: reduced ? 0 : -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="absolute top-32 right-5 left-5 text-center text-sm font-medium text-foreground/90 drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]"
            >
              “{exercise.script[scriptLine]}”
            </motion.div>
          </AnimatePresence>

          <div className="absolute right-5 bottom-32 left-5">
            <AnimatePresence mode="wait">
              <motion.div
                key={exercise.name}
                initial={{ opacity: 0, y: reduced ? 0 : 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: reduced ? 0 : -16 }}
                className="mb-3 flex items-end justify-between gap-4"
              >
                <div className="min-w-0">
                  <h2 className="font-display text-3xl leading-none uppercase">{exercise.name}</h2>
                  <p className="mt-1 truncate text-xs text-muted-foreground">{exercise.cue}</p>
                </div>
                <span className="font-display text-4xl leading-none tabular-nums text-crimson">
                  {Math.max(0, exercise.seconds - elapsed)}
                </span>
              </motion.div>
            </AnimatePresence>

            <ProgressBar value={(done / totalSeconds) * 100} />
            <p className="mt-2 text-[10px] tracking-widest text-muted-foreground uppercase">
              {index + 1}/{exercises.length} · {kcal} kcal
            </p>
          </div>
        </motion.div>
      )}

      <motion.div
        animate={{ opacity: chrome ? 1 : 0, y: chrome ? 0 : 24 }}
        transition={{ duration: 0.28 }}
        style={{ pointerEvents: chrome ? "auto" : "none" }}
        className="absolute right-5 bottom-6 left-5"
      >
        <div className="glass-strong flex items-center justify-between rounded-full p-3">
          <Ctrl label="Previous exercise" onClick={() => goTo(Math.max(0, index - 1))}>
            <SkipBack className="size-5" />
          </Ctrl>
          <Ctrl
            label="Toggle hero voice"
            pressed={voice}
            onClick={() => {
              window.speechSynthesis?.cancel();
              setVoice((v) => !v);
            }}
          >
            {voice ? <Volume2 className="size-5" /> : <VolumeX className="size-5" />}
          </Ctrl>
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => {
              haptic(HAPTIC.select);
              setPlaying((p) => !p);
            }}
            aria-label={playing ? "Pause mission" : "Resume mission"}
            className={cn(
              "grid size-16 place-items-center rounded-full grad-red",
              !reduced && playing && "animate-glowpulse",
            )}
          >
            {playing ? (
              <Pause className="size-7 text-primary-foreground" />
            ) : (
              <Play className="size-7 text-primary-foreground" />
            )}
          </motion.button>
          <Ctrl
            label="Next exercise"
            onClick={() => goTo(Math.min(exercises.length - 1, index + 1))}
          >
            <SkipForward className="size-5" />
          </Ctrl>
          <Ctrl label="Finish mission" onClick={requestEnd}>
            <Trophy className="size-5" />
          </Ctrl>
        </div>
      </motion.div>

      {/* Hold cue — the trainer is parked in the shape, count it down */}
      <AnimatePresence>
        {holdLeft > 0 && !isPreview && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.25 }}
            className="pointer-events-none absolute inset-x-0 bottom-28 z-10 flex justify-center"
          >
            <span className="glass neon-border flex items-center gap-2 rounded-full px-5 py-2 font-display text-sm tracking-[0.18em] uppercase">
              {hold?.label ?? "Hold"}
              <span className="tabular-nums text-crimson">{holdLeft}s</span>
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Minimal always-on HUD — visible only when the controls are hidden */}

      <motion.div
        animate={{ opacity: !isPreview && !chrome ? 1 : 0 }}
        transition={{ duration: 0.28 }}
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 px-6 pb-7"
      >
        <div className="flex items-end justify-between gap-4">
          <p className="font-display text-lg leading-none uppercase opacity-80">
            {exercise.name}
          </p>
          <p className="font-display text-4xl leading-none tabular-nums text-crimson">
            {Math.max(0, exercise.seconds - elapsed)}
          </p>
        </div>
        <div className="mt-3 h-[3px] w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="grad-red h-full rounded-full"
            style={{ width: `${(done / totalSeconds) * 100}%` }}
          />
        </div>
      </motion.div>
      <AlertDialog open={confirmExit} onOpenChange={setConfirmExit}>
        <AlertDialogContent className="max-w-[20rem] rounded-3xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display uppercase">
              End workout early?
            </AlertDialogTitle>
            <AlertDialogDescription>
              You&apos;re at {index + 1}/{exercises.length} exercises. Exiting now won&apos;t mark
              this mission complete or award full XP.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2">
            <AlertDialogCancel
              className="rounded-2xl"
              onClick={() => setPlaying(true)}
            >
              Keep going
            </AlertDialogCancel>
            <AlertDialogAction
              className="rounded-2xl"
              onClick={() => {
                window.speechSynthesis?.cancel();
                musicRef.current?.stop();
                navigate({ to: "/online" });
              }}
            >
              End session
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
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

function ToggleChip({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <motion.button
      whileTap={{ scale: 0.94 }}
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "tap flex flex-1 items-center justify-center gap-2 rounded-2xl px-3 text-xs font-semibold focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
        active ? "neon-border text-foreground" : "glass text-muted-foreground",
      )}
    >
      {icon} {label}
    </motion.button>
  );
}

function IconBtn({
  children,
  onClick,
  label,
  active,
}: {
  children: React.ReactNode;
  onClick: () => void;
  label: string;
  active?: boolean;
}) {
  return (
    <motion.button
      whileTap={{ scale: 0.88 }}
      onClick={onClick}
      aria-label={label}
      aria-pressed={active}
      className={cn(
        "tap grid size-9 place-items-center rounded-2xl glass-strong focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none sm:size-10",
        active && "neon-border",
      )}
    >
      {children}
    </motion.button>
  );
}

function Ctrl({
  children,
  onClick,
  label,
  className,
  pressed,
}: {
  children: React.ReactNode;
  onClick: () => void;
  label: string;
  className?: string;
  pressed?: boolean;
}) {
  return (
    <motion.button
      whileTap={{ scale: 0.88 }}
      onClick={() => {
        haptic(HAPTIC.tap);
        onClick();
      }}
      aria-label={label}
      aria-pressed={pressed}
      className={cn(
        "tap grid size-12 place-items-center rounded-full bg-white/8 text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
        className,
      )}
    >
      {children}
    </motion.button>
  );
}
