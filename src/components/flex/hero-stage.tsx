import { motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { CLIP_LOOP_SECONDS } from "@/lib/clips";
import { DEFAULT_SMOOTHING, type SmoothingMode } from "@/lib/smoothing";

export type StageMode = "loading" | "video" | "fallback";

type Props = {
  /** Looping demonstration clip for the current exercise. */
  clip: string;
  /** Still frame used as poster + fallback while the clip buffers. */
  poster: string;
  /** Clip of the next exercise, gently warmed with metadata preload. */
  nextClip?: string;
  playing: boolean;
  reduced: boolean;
  alt: string;
  /** Playback speed multiplier (defaults to smooth native 1.0x). */
  rate?: number;
  /** Kept for API compatibility. */
  smoothing?: SmoothingMode;
  /** Optional static pose hold profile. */
  hold?: { seconds: number; at: number } | null;
  /** Fires when the trainer enters / leaves a held pose. */
  onHoldChange?: (holding: boolean, remaining: number) => void;
  /** Skip the video entirely. */
  forceFallback?: boolean;
  /** Bump to re-attempt the clip after a failure. */
  retryKey?: number;
  /** Reports whether the hero is animating from video or the poster fallback. */
  onModeChange?: (mode: StageMode) => void;
  /** Fires every animation frame with normalised loop position (0 → 1). */
  onLoopPhase?: (phase: number, live: boolean) => void;
};

/** Give a clip plenty of time to decode on mobile networks before falling back. */
const DECODE_TIMEOUT_MS = 15000;

/**
 * Single-decoder looping video stage optimized for smooth mobile playback.
 *
 * Uses one native <video> element with guaranteed DOM muted/playsInline flags,
 * native 1.0x playback for crisp frame pacing, cache-safe readiness detection,
 * and automatic playback recovery on loop/tab-focus/exercise switches.
 */
export function HeroStage({
  clip,
  poster,
  nextClip,
  playing,
  reduced,
  alt,
  rate = 1,
  smoothing: _smoothing = DEFAULT_SMOOTHING,
  hold = null,
  onHoldChange,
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
  const holdCb = useRef(onHoldChange);
  holdCb.current = onHoldChange;

  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  const useFallback = Boolean(forceFallback) || failed;
  const mode: StageMode = useFallback ? "fallback" : ready ? "video" : "loading";

  const ensureMutedAndPlay = useCallback(
    (el: HTMLVideoElement | null, shouldPlay: boolean) => {
      if (!el) return;
      // Set DOM properties directly so mobile Chrome/Safari always allow autoplay.
      el.muted = true;
      el.defaultMuted = true;
      el.playsInline = true;
      el.loop = true;
      const safeRate = Math.min(2, Math.max(0.5, rate));
      if (Math.abs(el.playbackRate - safeRate) > 0.01) {
        el.playbackRate = safeRate;
      }
      if (shouldPlay) {
        const p = el.play();
        if (p && typeof p.catch === "function") {
          p.catch(() => {
            // Browser may delay autoplay until interaction; keep retrying cleanly on next event.
          });
        }
      } else {
        el.pause();
      }
    },
    [rate],
  );

  // Reset state cleanly on clip change or explicit retry, and detect already-cached clips.
  useEffect(() => {
    setFailed(false);
    const v = videoRef.current;
    if (v && v.currentSrc.endsWith(clip) && v.readyState >= 2) {
      setReady(true);
      ensureMutedAndPlay(v, playing);
    } else {
      setReady(false);
    }
  }, [clip, retryKey, ensureMutedAndPlay, playing]);

  useEffect(() => {
    modeCb.current?.(mode);
  }, [mode]);

  // Safety timeout: only fail if the video is genuinely stuck and not actively loading.
  useEffect(() => {
    if (ready || useFallback) return;
    const check = () => {
      const v = videoRef.current;
      if (v && v.readyState >= 2) {
        setReady(true);
        return;
      }
      setFailed(true);
    };
    const t = window.setTimeout(check, DECODE_TIMEOUT_MS);
    return () => window.clearTimeout(t);
  }, [ready, useFallback, clip, retryKey]);

  // Keep play/pause & mute state strictly in sync.
  useEffect(() => {
    const v = videoRef.current;
    if (!v || useFallback) return;
    ensureMutedAndPlay(v, playing);
  }, [playing, clip, ready, useFallback, retryKey, ensureMutedAndPlay]);

  // Recover playback automatically when returning to the tab.
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === "visible" && playing && !useFallback) {
        ensureMutedAndPlay(videoRef.current, true);
      }
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [playing, useFallback, ensureMutedAndPlay]);

  // Drive the coaching clock off the actual video playhead.
  useEffect(() => {
    if (!playing) {
      holdCb.current?.(false, 0);
      return;
    }
    let raf = 0;
    const start = performance.now();

    const tick = () => {
      const v = useFallback ? null : videoRef.current;
      const live = Boolean(v && v.readyState >= 2 && v.duration > 0 && !v.paused);
      const loop = live && v ? v.duration : CLIP_LOOP_SECONDS / rate + (hold?.seconds ?? 0);
      const t = live && v ? v.currentTime : (performance.now() - start) / 1000;
      phaseCb.current?.((((t % loop) + loop) % loop) / loop, live);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      holdCb.current?.(false, 0);
    };
  }, [playing, clip, useFallback, rate, hold]);

  const fallbackLoop = CLIP_LOOP_SECONDS / rate + (hold?.seconds ?? 0);

  return (
    <div className="absolute inset-0 overflow-hidden bg-black" aria-label={alt} role="img">
      {/* Poster underlay — visible from frame zero until the video decodes */}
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
        className="absolute inset-0 size-full object-contain object-center"
        style={{ opacity: ready && !useFallback ? 0 : 1, transition: "opacity 220ms ease" }}
      />

      {!useFallback && (
        <video
          key={`${clip}-${retryKey}`}
          ref={videoRef}
          src={clip}
          poster={poster}
          muted
          loop
          playsInline
          autoPlay
          preload="auto"
          onLoadedData={(e) => {
            setReady(true);
            ensureMutedAndPlay(e.currentTarget, playing);
          }}
          onCanPlay={(e) => {
            setReady(true);
            ensureMutedAndPlay(e.currentTarget, playing);
          }}
          onPlaying={() => {
            setReady(true);
            setFailed(false);
          }}
          onError={() => {
            setFailed(true);
          }}
          style={{
            opacity: ready ? 1 : 0,
            transition: reduced ? "opacity 120ms ease" : "opacity 250ms ease",
          }}
          className="absolute inset-0 size-full object-contain object-center"
        />
      )}

      {/* Tempo bar only in fallback mode */}
      {useFallback && playing && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1 bg-white/10">
          <motion.div
            className="h-full bg-crimson"
            animate={{ width: ["0%", "100%"] }}
            transition={{ duration: fallbackLoop, repeat: Infinity, ease: "linear" }}
          />
        </div>
      )}

      {/* Hint browser to cache next clip lightly without grabbing a full hardware decoder */}
      {!useFallback && nextClip && nextClip !== clip && (
        <video
          key={`pre-${nextClip}`}
          src={nextClip}
          muted
          playsInline
          preload="metadata"
          aria-hidden
          tabIndex={-1}
          className="pointer-events-none absolute size-px opacity-0"
        />
      )}
    </div>
  );
}
