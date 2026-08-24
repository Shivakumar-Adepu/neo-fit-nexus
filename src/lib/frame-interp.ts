/**
 * Adaptive frame interpolation for slow-motion demonstration clips.
 *
 * When a clip plays back below ~1x, the browser simply repeats source frames.
 * At 0.5x every frame is shown twice, which the eye reads as a stuttering,
 * "stuck" video rather than a slow, human movement.
 *
 * The stage compensates by cross-dissolving between the current source frame
 * and the *next* one (rendered by a second, seeked video layer). The blend
 * amount is driven by how far the playhead has travelled between the two
 * frames, so intermediate moments get an in-between image instead of a
 * duplicate — the same idea as blend-based frame interpolation in editors.
 *
 * It is adaptive in two ways:
 *  - it only turns on when the effective frame rate would drop below the
 *    smoothness threshold, and
 *  - it backs off automatically when the device can't keep up, so a weak phone
 *    never trades a stutter for dropped frames.
 */

/** Frame rate below which duplicated frames become visible as judder. */
export const SMOOTH_FPS_TARGET = 40;

/** Assumed source frame rate for the generated demo clips. */
export const SOURCE_FPS = 24;

/** Frame budget (ms) above which we consider the device overloaded. */
export const OVERLOAD_FRAME_MS = 26;

export type InterpolationPlan = {
  /** Whether blending should run at all. */
  enabled: boolean;
  /** Seconds between two source frames. */
  frameStep: number;
  /** Peak opacity of the look-ahead layer (0 → off, 1 → full cross-dissolve). */
  strength: number;
};

/**
 * Decide how much interpolation a given playback rate needs.
 * Slower playback → more duplicated frames → stronger blend.
 */
export function interpolationPlan(rate: number, sourceFps = SOURCE_FPS): InterpolationPlan {
  const safeRate = Math.min(4, Math.max(0.05, rate));
  const effectiveFps = sourceFps * safeRate;
  const frameStep = 1 / sourceFps;
  if (effectiveFps >= SMOOTH_FPS_TARGET) {
    return { enabled: false, frameStep, strength: 0 };
  }
  // 1 at a standstill, 0 at the smoothness target.
  const deficit = 1 - effectiveFps / SMOOTH_FPS_TARGET;
  return {
    enabled: true,
    frameStep,
    strength: Math.min(1, Math.max(0.35, deficit)),
  };
}

/** Smooth, symmetric ease so the dissolve has no visible hard edges. */
export function blendCurve(t: number): number {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
}
