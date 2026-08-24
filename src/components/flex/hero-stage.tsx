import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { CLIP_LOOP_SECONDS, CLIP_TRANSITION_SECONDS } from "@/lib/clips";

export type StageMode = "loading" | "video" | "fallback";

type Props = {
  /** Looping demonstration clip for the current exercise. */
  clip: string;
  /** Still frame used as poster + fallback while the clip buffers. */
  poster: string;
  /** Clip of the next exercise, warmed in the background for a seamless switch. */
  nextClip?: string;
  playing: boolean;
  /** Playback-rate multiplier so the demonstration runs at human speed. */
  rate?: number;
  reduced: boolean;
  alt: string;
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

/** Slowest point of the eased rep curve (at the loop seam). */
const EASE_FLOOR = 0.5;
/** Mean of the sine ease curve, so the average tempo still matches `rate`. */
const EASE_MEAN = EASE_FLOOR + (1 - EASE_FLOOR) * (2 / Math.PI);
/** How much of the loop (each side of the seam) gets the softening fade. */
const SEAM_WINDOW = 0.08;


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
  rate = 1,
  reduced,
  alt,
  forceFallback,
  retryKey = 0,
  onModeChange,
  onLoopPhase,
}: Props) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const phaseCb = useRef(onLoopPhase);
  phaseCb.current = onLoopPhase;
  const modeCb = useRef(onModeChange);
  modeCb.current = onModeChange;

  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  const useFallback = Boolean(forceFallback) || failed;
  const mode: StageMode = useFallback ? "fallback" : ready ? "video" : "loading";

  useEffect(() => {
    setReady(false);
    setFailed(false);
  }, [clip, retryKey]);

  useEffect(() => {
    modeCb.current?.(mode);
  }, [mode]);

  // Nothing decodable after a grace period → degrade to poster cues.
  useEffect(() => {
    if (ready || useFallback) return;
    const t = window.setTimeout(() => setFailed(true), DECODE_TIMEOUT_MS);
    return () => window.clearTimeout(t);
  }, [ready, useFallback, clip, retryKey]);

  // Keep the demonstration at a believable human tempo.
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.playbackRate = rate;
  }, [rate, clip, ready, useFallback]);

  useEffect(() => {
    const v = videoRef.current;
    if (!v || useFallback) return;
    if (playing) void v.play().catch(() => undefined);
    else v.pause();
  }, [playing, clip, ready, useFallback, rate]);

  // Drive the coaching clock off the actual video playhead, one read per frame.
  // The same frame also eases the playback rate: the clip decelerates as it
  // approaches the loop seam and accelerates back out of it, so the trainer
  // settles into and unwinds out of each pose instead of snapping upright.
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    const start = performance.now();
    const tick = () => {
      const v = useFallback ? null : videoRef.current;
      const usable = v && v.readyState >= 2 && !v.paused && v.duration > 0;
      const loop = usable ? v.duration : CLIP_LOOP_SECONDS;
      const t = usable ? v.currentTime : (performance.now() - start) / 1000;
      const phase = ((t % loop) + loop) % loop / loop;

      if (v && usable && !reduced) {
        // Sine ease-in-out across the loop: ~0.55x at the seam, ~1.2x mid-rep.
        const eased = EASE_FLOOR + (1 - EASE_FLOOR) * Math.sin(Math.PI * phase);
        const target = rate * (eased / EASE_MEAN);
        // Smooth the change itself so the rate never steps.
        const next = v.playbackRate + (target - v.playbackRate) * 0.12;
        if (Math.abs(next - v.playbackRate) > 0.002) {
          v.playbackRate = Math.min(4, Math.max(0.08, next));
        }
        // Soften the seam visually with a shallow fade through the wrap point.
        const edge = Math.min(phase, 1 - phase) / SEAM_WINDOW;
        v.style.opacity = String(0.82 + 0.18 * Math.min(1, edge));
      } else if (v) {
        v.style.opacity = "";
      }

      phaseCb.current?.(phase, Boolean(usable));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, clip, ready, useFallback, rate, reduced]);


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
            ? { duration: CLIP_LOOP_SECONDS / 2 / rate, repeat: Infinity, ease: "easeInOut" }
            : { duration: 0.3 }
        }
        className="absolute inset-0 size-full object-cover object-center"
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
            className="absolute inset-0 size-full object-cover object-center"
          />
        </AnimatePresence>
      )}

      {/* Reduced-motion animation cue: a rep-paced tempo bar so the user still
          has a rhythm to follow when the clip can't play. */}
      {useFallback && playing && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1 bg-white/10">
          <motion.div
            className="h-full bg-crimson"
            animate={{ width: ["0%", "100%"] }}
            transition={{ duration: CLIP_LOOP_SECONDS / rate, repeat: Infinity, ease: "linear" }}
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
