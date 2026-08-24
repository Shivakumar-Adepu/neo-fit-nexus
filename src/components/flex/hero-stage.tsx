import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { CLIP_LOOP_SECONDS, CLIP_TRANSITION_SECONDS } from "@/lib/clips";
import { OVERLOAD_FRAME_MS, SOURCE_FPS, blendCurve, interpolationPlan } from "@/lib/frame-interp";
import { DEFAULT_SMOOTHING, SMOOTHING, type SmoothingMode } from "@/lib/smoothing";

export type StageMode = "loading" | "video" | "fallback";

type Props = {
  /** Looping demonstration clip for the current exercise. */
  clip: string;
  /** Still frame used as poster + fallback while the clip buffers. */
  poster: string;
  /** Clip of the next exercise, warmed in the background for a seamless switch. */
  nextClip?: string;
  playing: boolean;
  reduced: boolean;
  alt: string;
  /**
   * Playback speed for the demonstration loop. Held poses and controlled reps
   * play back slower than 1 so the movement reads at a human tempo.
   */
  rate?: number;
  /**
   * How aggressively slow playback is smoothed by frame interpolation.
   * Comes from the user's Balanced / Ultra smoothing setting.
   */
  smoothing?: SmoothingMode;
  /**
   * Static movements park in the shape instead of looping straight back up.
   * `at` is the normalised loop position of the peak, `seconds` the dwell time.
   */
  hold?: { seconds: number; at: number } | null;
  /** Fires when the trainer enters / leaves a held pose. */
  onHoldChange?: (holding: boolean, remaining: number) => void;


  /** Skip the video entirely (health check already said the URL is dead). */
  forceFallback?: boolean;
  /** Bump to re-attempt the clip after a failure. */
  retryKey?: number;
  /** Reports whether the hero is animating from video or the poster fallback. */
  onModeChange?: (mode: StageMode) => void;
  /**
   * Fires every animation frame with the normalised position inside the current
   * repetition loop (0 → 1) so voice cues can be pinned to movement phases.
   * `live` is false while the clip is unavailable and the phase is simulated.
   */
  onLoopPhase?: (phase: number, live: boolean) => void;
};

/** Give a clip this long to produce a decodable frame before we fall back. */
const DECODE_TIMEOUT_MS = 7000;

/**
 * Double-buffered video stage. The hero is always on screen: the outgoing clip
 * only fades out once the incoming clip is already playing, so there is never a
 * blank frame, flicker or loading gap between exercises.
 *
 * If the clip can't be fetched or decoded, the stage degrades gracefully to the
 * exercise poster driven by reduced-motion animation cues, so the workout keeps
 * running instead of freezing on a black screen.
 */
export function HeroStage({
  clip,
  poster,
  nextClip,
  playing,
  reduced,
  alt,
  rate = 1,
  smoothing = DEFAULT_SMOOTHING,
  hold = null,
  onHoldChange,

  forceFallback,
  retryKey = 0,
  onModeChange,
  onLoopPhase,
}: Props) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const ghostRef = useRef<HTMLVideoElement | null>(null);
  const [interpOn, setInterpOn] = useState(true);
  const phaseCb = useRef(onLoopPhase);
  phaseCb.current = onLoopPhase;
  const modeCb = useRef(onModeChange);
  modeCb.current = onModeChange;
  const holdCb = useRef(onHoldChange);
  holdCb.current = onHoldChange;


  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  const useFallback = Boolean(forceFallback) || failed;
  const mode: StageMode = useFallback ? "fallback" : ready ? "video" : "loading";

  useEffect(() => {
    setReady(false);
    setFailed(false);
  }, [clip, retryKey]);

  // A stronger/weaker preference deserves a fresh attempt at interpolation
  // even if the device backed off under the previous setting.
  useEffect(() => {
    setInterpOn(true);
  }, [smoothing, clip, retryKey]);

  useEffect(() => {
    modeCb.current?.(mode);
  }, [mode]);

  // Nothing decodable after a grace period → degrade to poster cues.
  useEffect(() => {
    if (ready || useFallback) return;
    const t = window.setTimeout(() => setFailed(true), DECODE_TIMEOUT_MS);
    return () => window.clearTimeout(t);
  }, [ready, useFallback, clip, retryKey]);

  useEffect(() => {
    const v = videoRef.current;
    if (!v || useFallback) return;
    if (playing) void v.play().catch(() => undefined);
    else v.pause();
  }, [playing, clip, ready, useFallback]);

  // Human tempo: hold-style poses and controlled reps are slowed down so the
  // trainer never snaps out of a position faster than a real body could.
  // Floor at 0.5 — below that browsers show visibly repeated frames and the
  // demonstration reads as a stuttering, stuck video rather than slow motion.
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const safe = Math.min(4, Math.max(0.5, rate));
    v.playbackRate = safe;
    v.defaultPlaybackRate = safe;
  }, [rate, clip, ready, retryKey, useFallback]);

  // ---------------------------------------------------------------------
  // Adaptive frame interpolation.
  // At slow tempos the browser repeats source frames, which reads as a stuck
  // video. A second, seeked layer renders the *next* source frame and is
  // cross-dissolved over the current one in proportion to the sub-frame
  // position of the playhead, producing in-between images instead of
  // duplicates. It disables itself if the device starts dropping frames.
  // ---------------------------------------------------------------------
  useEffect(() => {
    if (useFallback || !ready || !playing || reduced || !interpOn) return;
    const v = videoRef.current;
    const g = ghostRef.current;
    if (!v || !g) return;

    let raf = 0;
    let seekedTo = -1;
    let slow = 0;
    let last = performance.now();
    g.muted = true;
    g.pause();

    const tick = () => {
      const now = performance.now();
      const dt = now - last;
      last = now;
      // Adaptive back-off: sustained long frames mean the blend costs more
      // than the judder it hides.
      if (dt > OVERLOAD_FRAME_MS) {
        slow += 1;
        if (slow > 24) {
          g.style.opacity = "0";
          setInterpOn(false);
          return;
        }
      } else if (slow > 0) {
        slow -= 1;
      }

      const plan = interpolationPlan(v.playbackRate || 1, SOURCE_FPS, SMOOTHING[smoothing]);
      if (!plan.enabled || v.paused || !(v.duration > 0)) {
        g.style.opacity = "0";
        raf = requestAnimationFrame(tick);
        return;
      }

      const t = v.currentTime;
      const index = Math.floor(t / plan.frameStep);
      const frac = t / plan.frameStep - index;
      const next = ((index + 1) * plan.frameStep) % v.duration;
      if (Math.abs(next - seekedTo) > plan.frameStep / 4) {
        seekedTo = next;
        try {
          g.currentTime = next;
        } catch {
          /* seek races are harmless */
        }
      }
      g.style.opacity = String(blendCurve(frac) * plan.strength);
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      if (g) g.style.opacity = "0";
    };
  }, [useFallback, ready, playing, reduced, interpOn, clip, retryKey, smoothing]);




  // Drive the coaching clock off the actual video playhead, one read per frame.
  // Static poses additionally park the playhead at the peak of the shape for
  // their dwell time, so the trainer never pops out of a hold instantly.
  useEffect(() => {
    if (!playing) {
      holdCb.current?.(false, 0);
      return;
    }
    let raf = 0;
    const start = performance.now();
    /** Normal tempo for this movement (matches the playbackRate effect). */
    const base = Math.min(4, Math.max(0.5, rate));
    /** Timestamp (ms) the current hold ends, or 0 when not holding. */
    let holdUntil = 0;
    /** False until the playhead has rewound past the anchor again. */
    let armed = true;

    const tick = () => {
      const now = performance.now();
      const v = useFallback ? null : videoRef.current;
      const live = Boolean(v && v.readyState >= 2 && v.duration > 0);

      if (live && v && hold && hold.seconds > 0) {
        const anchor = Math.min(0.95, Math.max(0, hold.at)) * v.duration;
        // A hold is a *breathing* pause, not a frozen frame: the clip keeps
        // creeping forward at a crawl so the body still subtly moves, then
        // eases back to the movement's normal tempo.
        const crawl = Math.max(0.08, base * 0.12);
        if (holdUntil) {
          if (now >= holdUntil) {
            holdUntil = 0;
            armed = false;
            holdCb.current?.(false, 0);
            v.playbackRate = base;
            void v.play().catch(() => undefined);
          } else {
            const left = holdUntil - now;
            // Ramp back up over the last 700ms so the exit is never abrupt.
            const ease = left < 700 ? crawl + (base - crawl) * (1 - left / 700) : crawl;
            if (Math.abs(v.playbackRate - ease) > 0.01) v.playbackRate = ease;
            if (v.paused) void v.play().catch(() => undefined);
            holdCb.current?.(true, Math.ceil(left / 1000));
            phaseCb.current?.(hold.at, true);
            raf = requestAnimationFrame(tick);
            return;
          }
        } else if (armed && v.currentTime >= anchor) {
          holdUntil = now + hold.seconds * 1000;
          v.playbackRate = crawl;
          holdCb.current?.(true, hold.seconds);
          phaseCb.current?.(hold.at, true);
          raf = requestAnimationFrame(tick);
          return;
        } else if (!armed && v.currentTime < anchor) {
          armed = true;
          if (Math.abs(v.playbackRate - base) > 0.01) v.playbackRate = base;
        }
      }

      const usable = live && v && !v.paused;
      const loop = usable && v ? v.duration : CLIP_LOOP_SECONDS / rate + (hold?.seconds ?? 0);
      const t = usable && v ? v.currentTime : (now - start) / 1000;
      phaseCb.current?.(((t % loop) + loop) % loop / loop, Boolean(usable));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      holdCb.current?.(false, 0);
    };
  }, [playing, clip, ready, useFallback, rate, hold]);



  const holdSeconds = hold?.seconds ?? 0;
  const fallbackLoop = CLIP_LOOP_SECONDS / rate + holdSeconds;

  return (
    <div className="absolute inset-0 overflow-hidden bg-black" aria-label={alt} role="img">
      {/* Poster underlay — guarantees the hero is visible from frame zero.
          In fallback mode it becomes the performer: a gentle rep-paced pulse
          keeps the movement legible without any video decoding. */}
      <motion.img
        src={poster}
        alt=""
        aria-hidden
        animate={
          useFallback && playing && !reduced
            ? { scale: [1, 1.045, 1], y: [0, -8, 0] }
            : { scale: 1, y: 0 }
        }
        transition={
          useFallback && playing && !reduced
            ? { duration: fallbackLoop / 2, repeat: Infinity, ease: "easeInOut" }
            : { duration: 0.3 }
        }
        className="absolute inset-0 size-full object-contain object-bottom"
      />

      {!useFallback && (
        <AnimatePresence mode="sync" initial={false}>
          <motion.video
            key={`${clip}-${retryKey}`}
            ref={videoRef}
            src={clip}
            poster={poster}
            muted
            loop
            playsInline
            autoPlay
            preload="auto"
            onCanPlay={() => setReady(true)}
            onError={() => setFailed(true)}
            onStalled={() => {
              if (!ready) setFailed(true);
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{
              duration: reduced ? 0.2 : CLIP_TRANSITION_SECONDS,
              ease: "easeInOut",
            }}
            className="absolute inset-0 size-full object-contain object-bottom"
          />
        </AnimatePresence>
      )}

      {/* Look-ahead layer for adaptive frame interpolation: holds the *next*
          source frame and is cross-dissolved over the live video so slow
          tempos read as continuous motion instead of repeated frames. */}
      {!useFallback && interpOn && !reduced && (
        <video
          key={`interp-${clip}-${retryKey}`}
          ref={ghostRef}
          src={clip}
          muted
          playsInline
          preload="auto"
          aria-hidden
          tabIndex={-1}
          style={{ opacity: 0 }}
          className="pointer-events-none absolute inset-0 size-full object-contain object-bottom transition-none"
        />
      )}



      {/* Reduced-motion animation cue: a rep-paced tempo bar so the user still
          has a rhythm to follow when the clip can't play. */}
      {useFallback && playing && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1 bg-white/10">
          <motion.div
            className="h-full bg-crimson"
            animate={{ width: ["0%", "100%"] }}
            transition={{ duration: fallbackLoop, repeat: Infinity, ease: "linear" }}
          />
        </div>
      )}

      {/* Silently warm the next exercise so switching never buffers */}
      {!useFallback && nextClip && (
        <video
          key={`pre-${nextClip}`}
          src={nextClip}
          muted
          playsInline
          preload="auto"
          aria-hidden
          tabIndex={-1}
          className="pointer-events-none absolute size-px opacity-0"
        />
      )}
    </div>
  );
}
