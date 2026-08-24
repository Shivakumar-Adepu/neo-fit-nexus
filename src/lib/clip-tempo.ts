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
  // Long holds and restorative work — should look almost still.
  [/savasana|seated breath|cooldown|cool.?down|stretch|forward fold|fold/i, 0.45],
  [/downward dog|warrior|wall sit|plank|hold/i, 0.5],

  // Breath-led flows and mobility.
  [/cat ?\/? ?cow|activation|mobility|warm.?up|ritual|tapping/i, 0.65],

  // Strength reps: slow enough to show a real lowering phase.
  [/push.?up|dip|squat(?! pulse)|lunge|bridge|crunch|bicycle|sit.?up|row|curl/i, 0.7],

  // Genuinely explosive movements stay at native speed.
  [/burpee|jumping jack|jack|high knee|mountain climber|fast feet|skater|sprawl|sprint/i, 1],

  // Rhythm work — a touch under full speed so the form stays readable.
  [/step touch|grapevine|hip sway|sway|groove|dance|pulse/i, 0.85],

];

/** How fast the demonstration loop for this movement should play. */
export function clipRate(name: string, pose?: string): number {
  const subject = `${name} ${pose ?? ""}`;
  for (const [pattern, rate] of RULES) if (pattern.test(subject)) return rate;
  return 0.8;
}
