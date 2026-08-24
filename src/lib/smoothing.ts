import { useCallback, useEffect, useState } from "react";

/**
 * User preference for how aggressively slow-motion demonstrations are smoothed
 * by adaptive frame interpolation.
 *
 * - "balanced": interpolate only when playback drops clearly below real-time.
 *   Cheapest on battery, still removes the worst of the judder.
 * - "ultra": interpolate earlier and blend harder, so even mild slow-downs and
 *   long held poses look like continuous motion. Costs more GPU time.
 */
export type SmoothingMode = "balanced" | "ultra";

export type SmoothingProfile = {
  /** Frame rate below which interpolation kicks in. */
  targetFps: number;
  /** Upper bound on the cross-dissolve strength. */
  maxStrength: number;
  label: string;
  hint: string;
};

export const SMOOTHING: Record<SmoothingMode, SmoothingProfile> = {
  balanced: {
    targetFps: 34,
    maxStrength: 0.7,
    label: "Balanced",
    hint: "Smooth slow motion, lighter on battery",
  },
  ultra: {
    targetFps: 48,
    maxStrength: 1,
    label: "Ultra",
    hint: "Maximum smoothness on holds and slow reps",
  },
};

const KEY = "flex.smoothing";
export const DEFAULT_SMOOTHING: SmoothingMode = "balanced";

function read(): SmoothingMode {
  if (typeof window === "undefined") return DEFAULT_SMOOTHING;
  const raw = window.localStorage.getItem(KEY);
  return raw === "ultra" || raw === "balanced" ? raw : DEFAULT_SMOOTHING;
}

/** Persisted smoothing preference, safe for SSR (starts at the default). */
export function useSmoothing() {
  const [mode, setMode] = useState<SmoothingMode>(DEFAULT_SMOOTHING);

  useEffect(() => {
    setMode(read());
  }, []);

  const update = useCallback((next: SmoothingMode) => {
    setMode(next);
    if (typeof window !== "undefined") window.localStorage.setItem(KEY, next);
  }, []);

  const toggle = useCallback(() => {
    update(read() === "ultra" ? "balanced" : "ultra");
  }, [update]);

  return { mode, setMode: update, toggle, profile: SMOOTHING[mode] };
}
