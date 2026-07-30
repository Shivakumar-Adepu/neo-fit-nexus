import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { CLIP_LOOP_SECONDS, CLIP_TRANSITION_SECONDS } from "@/lib/clips";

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
   * Fires every animation frame with the normalised position inside the current
   * repetition loop (0 → 1) so voice cues can be pinned to movement phases.
   * `live` is false while the clip is unavailable and the phase is simulated.
   */
  onLoopPhase?: (phase: number, live: boolean) => void;
};

/**
 * Double-buffered video stage. The hero is always on screen: the outgoing clip
 * only fades out once the incoming clip is already playing, so there is never a
 * blank frame, flicker or loading gap between exercises.
 */
export function HeroStage({
  clip,
  poster,
  nextClip,
  playing,
  reduced,
  alt,
  onLoopPhase,
}: Props) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const phaseCb = useRef(onLoopPhase);
  phaseCb.current = onLoopPhase;
  const [ready, setReady] = useState(false);

  useEffect(() => setReady(false), [clip]);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (playing) void v.play().catch(() => undefined);
    else v.pause();
  }, [playing, clip, ready]);

  // Drive the coaching clock off the actual video playhead, one read per frame.
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    const start = performance.now();
    const tick = () => {
      const v = videoRef.current;
      const usable = v && v.readyState >= 2 && !v.paused && v.duration > 0;
      const loop = usable ? v.duration : CLIP_LOOP_SECONDS;
      const t = usable ? v.currentTime : (performance.now() - start) / 1000;
      phaseCb.current?.(((t % loop) + loop) % loop / loop, Boolean(usable));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, clip, ready]);


  return (
    <div className="absolute inset-0 overflow-hidden bg-black" aria-label={alt} role="img">
      {/* Poster underlay — guarantees the hero is visible from frame zero */}
      <img
        src={poster}
        alt=""
        aria-hidden
        className="absolute inset-0 size-full object-contain object-bottom"
      />

      <AnimatePresence mode="sync" initial={false}>
        <motion.video
          key={clip}
          ref={videoRef}
          src={clip}
          poster={poster}
          muted
          loop
          playsInline
          autoPlay
          preload="auto"
          onCanPlay={() => setReady(true)}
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

      {/* Silently warm the next exercise so switching never buffers */}
      {nextClip && (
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
