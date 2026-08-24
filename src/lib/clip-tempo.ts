/**
 * Playback tempo per movement.
 *
 * The demonstration clips are all rendered at the same generic speed, which
 * makes slow, controlled movements (a downward dog, a forward fold, a savasana
 * reset) look inhumanly quick — the trainer snaps up out of the pose faster
 * than a real body could. Each movement therefore declares how fast its loop
 * should actually be played back, so held poses breathe, strength reps have a
 * real eccentric, and only genuinely explosive work runs at full speed.
 *
 * Values are HTMLMediaElement.playbackRate multipliers.
 */

/** Keyword → playback rate, evaluated in order (most specific first). */
const RULES: Array<[RegExp, number]> = [
  // Long holds and restorative work — slow, but never so slow that the clip
  // starts to look like a stuttering slideshow instead of a moving body.
  [/savasana|seated breath|cooldown|cool.?down|stretch|forward fold|fold/i, 0.6],
  [/downward dog|warrior|wall sit|plank|hold/i, 0.65],

  // Breath-led flows and mobility.
  [/cat ?\/? ?cow|activation|mobility|warm.?up|ritual|tapping/i, 0.75],

  // Strength reps: slow enough to show a real lowering phase.
  [/push.?up|dip|squat(?! pulse)|lunge|bridge|crunch|bicycle|sit.?up|row|curl/i, 0.8],

  // Genuinely explosive movements stay at native speed.
  [/burpee|jumping jack|jack|high knee|mountain climber|fast feet|skater|sprawl|sprint/i, 1],

  // Rhythm work — a touch under full speed so the form stays readable.
  [/step touch|grapevine|hip sway|sway|groove|dance|pulse/i, 0.85],

];

/** How fast the demonstration loop for this movement should play. */
export function clipRate(name: string, pose?: string): number {
  const subject = `${name} ${pose ?? ""}`;
  for (const [pattern, rate] of RULES) if (pattern.test(subject)) return rate;
  return 0.85;
}

/* ------------------------------ Hold detection ----------------------------- */

/**
 * Static movements ("hold" poses) are demonstrated in the same short loop as
 * dynamic reps, so the trainer enters the shape and immediately stands back up.
 * A hold profile freezes the demonstration at the peak of the shape for a
 * realistic dwell time before the loop is allowed to continue.
 */
export type HoldProfile = {
  /** Seconds to stay frozen in the shape each loop. */
  seconds: number;
  /** Normalised loop position (0 → 1) where the pose is fully expressed. */
  at: number;
  /** Short label for the on-screen hold cue. */
  label: string;
};

/** Keyword → hold profile, evaluated in order (most specific first). */
const HOLD_RULES: Array<[RegExp, HoldProfile]> = [
  [/savasana|seated breath|meditat/i, { seconds: 12, at: 0.5, label: "Rest & breathe" }],
  [/downward dog|down dog/i, { seconds: 8, at: 0.55, label: "Hold the shape" }],
  [/warrior|triangle|tree pose|pigeon|child'?s pose|cobra|bridge hold/i, {
    seconds: 7,
    at: 0.55,
    label: "Hold the shape",
  }],
  [/wall sit|plank|hollow|superman|dead ?hang|isometric|\bhold\b/i, {
    seconds: 6,
    at: 0.6,
    label: "Hold — stay tight",
  }],
  [/forward fold|fold|stretch|cooldown|cool.?down/i, { seconds: 6, at: 0.55, label: "Breathe into it" }],
];

/**
 * Automatic hold-pose detection: returns how long this movement should stay
 * parked in position, or null for movements that should keep looping freely.
 */
export function holdProfile(name: string, pose?: string): HoldProfile | null {
  const subject = `${name} ${pose ?? ""}`;
  // Rhythmic work never holds, even when the name mentions a shape.
  if (/pulse|flow|repeat|reps?\b|jack|burpee|knee|climber|dance|groove|step touch/i.test(subject)) {
    return null;
  }
  for (const [pattern, profile] of HOLD_RULES) if (pattern.test(subject)) return profile;
  return null;
}
