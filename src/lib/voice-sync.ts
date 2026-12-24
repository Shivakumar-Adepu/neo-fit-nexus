/**
 * Voice ↔ animation synchronisation.
 *
 * Every demonstration clip is a seamless loop of one repetition, so a cue can be
 * pinned to the exact instant of the movement it describes: the setup, the
 * eccentric (lowering) phase, the bottom/peak position or the drive back up.
 *
 * Anchors are normalised positions inside a single loop (0 = first frame,
 * 1 = last frame). A cue never fires early — it waits for its slot in the
 * exercise timeline, then for the animation to reach its movement phase.
 */

export type CuePlan = {
  /** Earliest moment (seconds into the exercise) the line may be spoken. */
  after: number;
  /** Normalised loop position the animation must reach for this line. */
  anchor: number;
};

const SETUP = 0.04;
const ECCENTRIC = 0.3;
const PEAK = 0.52;
const DRIVE = 0.76;

/** Per-exercise movement phases, ordered to match the coaching script lines. */
const ANCHORS: Record<string, number[]> = {
  // Blaze — HIIT
  "Ignition Warm-Up": [SETUP, 0.28, 0.55, 0.85],
  "Jumping Jacks": [SETUP, PEAK, 0.22, 0.72],
  "Mountain Climbers": [SETUP, 0.2, 0.45, 0.7],
  "Burpee Blast": [SETUP, ECCENTRIC, DRIVE, 0.92],
  "High Knees": [SETUP, 0.24, 0.48, 0.74],
  "Cool Burn Down": [SETUP, 0.35, 0.6, 0.88],

  // Titan — strength
  "Bodyweight Squat": [SETUP, ECCENTRIC, PEAK, DRIVE],
  "Burpee": [SETUP, ECCENTRIC, DRIVE, 0.92],
  "Dumbbell Front Raise": [SETUP, ECCENTRIC, PEAK, DRIVE],
  "Iron Warm-Up": [SETUP, 0.3, 0.58, 0.86],
  "Push-Up Ladder": [SETUP, ECCENTRIC, PEAK, DRIVE],
  "Bodyweight Squats": [SETUP, ECCENTRIC, PEAK, DRIVE],
  "Reverse Lunges": [SETUP, ECCENTRIC, PEAK, DRIVE],
  "Plank Hold": [SETUP, 0.25, 0.5, 0.8],
  "Steel Cooldown": [SETUP, 0.32, 0.6, 0.88],

  // Shadow — agility
  "Phantom Warm-Up": [SETUP, 0.26, 0.52, 0.8],
  "Lateral Skaters": [SETUP, 0.24, PEAK, 0.78],
  "Fast Feet Shuffle": [SETUP, 0.22, 0.46, 0.72],
  "Plank Shoulder Taps": [SETUP, 0.28, PEAK, 0.8],
  "Sprawl Drops": [SETUP, ECCENTRIC, DRIVE, 0.9],
  "Shadow Stretch": [SETUP, 0.34, 0.62, 0.9],

  // Aria — flow
  "Seated Breath": [SETUP, 0.3, 0.62, 0.9],
  "Cat / Cow Flow": [SETUP, ECCENTRIC, PEAK, 0.84],
  "Warrior Pose": [SETUP, 0.28, PEAK, 0.84],
  "Downward Dog": [SETUP, 0.3, 0.58, 0.86],
  "Deep Forward Fold": [SETUP, ECCENTRIC, 0.6, 0.88],
  "Savasana Reset": [SETUP, 0.32, 0.64, 0.92],

  // Nova — endurance
  "Guardian Warm-Up": [SETUP, 0.28, 0.56, 0.84],
  "Squat Pulses": [SETUP, ECCENTRIC, PEAK, DRIVE],
  "Glute Bridges": [SETUP, ECCENTRIC, PEAK, DRIVE],
  "Step-Through Lunges": [SETUP, ECCENTRIC, PEAK, DRIVE],
  "Wall Sit Hold": [SETUP, 0.26, 0.54, 0.82],
  "Guardian Cooldown": [SETUP, 0.32, 0.6, 0.88],

  // Nova — bed training
  "Abdominal Crunch": [SETUP, ECCENTRIC, PEAK, DRIVE],
  "Glute Bridge": [SETUP, ECCENTRIC, PEAK, DRIVE],
  "Lying Leg Raise": [SETUP, ECCENTRIC, PEAK, DRIVE],
  "Bed Activation": [SETUP, 0.28, 0.56, 0.84],
  "Bicycle Kicks": [SETUP, 0.25, PEAK, 0.78],
  "Stomach Crunches": [SETUP, ECCENTRIC, PEAK, DRIVE],
  "Bed Wall Press": [SETUP, 0.26, 0.54, 0.82],
  "Bed Cooldown": [SETUP, 0.32, 0.6, 0.88],

  // Aria — morning ritual
  "Sunrise Breath": [SETUP, 0.3, 0.62, 0.9],
  "Cat / Cow Wake-Up": [SETUP, ECCENTRIC, PEAK, 0.84],
  "Morning Fold": [SETUP, ECCENTRIC, 0.6, 0.88],
  "Warrior Rise": [SETUP, 0.28, PEAK, 0.84],
  "Ready Reset": [SETUP, 0.32, 0.64, 0.92],

  // Storm — rhythm
  "Beat Warm-Up": [SETUP, 0.25, 0.5, 0.75],
  "Step Touch Combo": [SETUP, 0.25, 0.5, 0.75],
  "Grapevine Groove": [SETUP, 0.25, 0.5, 0.75],
  "Jumping Jack Pulse": [SETUP, PEAK, 0.22, 0.72],
  "Hip Sway Drop": [SETUP, 0.25, 0.5, 0.75],
  "Storm Cooldown": [SETUP, 0.34, 0.62, 0.9],
};

/**
 * Build the cue timeline for one exercise: each script line gets a slot in the
 * exercise and a movement phase inside the looping animation.
 */
export function cuePlan(exerciseName: string, lines: number, seconds: number): CuePlan[] {
  const anchors = ANCHORS[exerciseName];
  const slot = seconds / lines;
  return Array.from({ length: lines }, (_, i) => ({
    // First line lands immediately; the rest spread across the exercise.
    after: i === 0 ? 0 : i * slot * 0.85,
    anchor: anchors?.[i] ?? (i + 0.5) / lines,
  }));
}

/**
 * True when the loop has just swept past the cue's movement phase.
 * `prev`/`now` are normalised loop positions from consecutive frames.
 */
export function crossedAnchor(prev: number, now: number, anchor: number): boolean {
  if (now < prev) return prev <= anchor || now >= anchor; // wrapped around the loop
  return prev <= anchor && now >= anchor;
}
