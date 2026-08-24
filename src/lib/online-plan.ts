/**
 * ONLINE TRAINING (investor-pitch MVP).
 *
 * Movement sets are authored ONCE per workout type and then performed by any of
 * the four trainer avatars — the avatar is the coach identity (portrait, voice,
 * tone) layered on the shared movement set.
 */
import { POSE } from "@/lib/poses";
import { CLIP } from "@/lib/clips";
import type { HeroExercise, MuscleGroup } from "@/lib/heroes";

import kai from "@/assets/avatars/kai.jpg";
import riya from "@/assets/avatars/riya.jpg";
import arjun from "@/assets/avatars/arjun.jpg";
import mira from "@/assets/avatars/mira.jpg";

export type MusicStyle = "upbeat" | "meditative";

export type OnlineType = {
  id: string;
  name: string;
  brief: string;
  /** Empty ⇒ fixed duration, no picker. */
  durations: number[];
  fixed?: number;
  music: MusicStyle;
  burn: number;
  intensity: "Low" | "Medium" | "High";
  exercises: HeroExercise[];
};

export type Avatar = {
  id: string;
  name: string;
  title: string;
  gender: "male" | "female";
  element: string;
  img: string;
  specialty: string;
  personality: string;
  voice: string;
  /** Speech-synthesis pitch/rate so each avatar sounds different. */
  pitch: number;
  rate: number;
  power: number;
  accent: string;
  aura: string;
  intro: string[];
  motivation: string[];
};

const m = (...x: MuscleGroup[]) => x;

/* ------------------------------- MOVEMENT LIBRARY -------------------------- */

type Move = HeroExercise;

const MOVES = {
  /* --- yoga --- */
  warrior: { name: "Warrior II", cue: "Front knee stacked, gaze past the fingertips", pose: "warrior II", seconds: 30, img: POSE.ariaWarrior, clip: CLIP.ariaWarrior, loop: true, script: ["Wide stance. Arms out like mine.", "Bend the front knee over the ankle.", "Back leg strong, spine tall.", "Breathe. Hold with me."] },
  dog: { name: "Downward Dog", cue: "Long spine, heels heavy", pose: "downward dog", seconds: 30, img: POSE.ariaDog, clip: CLIP.ariaDog, loop: true, script: ["Hips up and back.", "Press the floor away — long spine.", "Let the heels sink down.", "Beautiful. Keep breathing."] },
  fold: { name: "Deep Forward Fold", cue: "Soft knees, release the neck", pose: "standing fold", seconds: 30, img: POSE.ariaFold, clip: CLIP.ariaFold, loop: true, script: ["Fold over the legs.", "Soft knees, heavy head.", "Release the neck completely.", "One more slow breath."] },
  catCow: { name: "Cat–Cow Flow", cue: "Move with the breath, spine wave", pose: "cat cow", seconds: 30, img: POSE.ariaCatCow, clip: CLIP.ariaCatCow, loop: true, script: ["On all fours, wrists under shoulders.", "Inhale — chest opens.", "Exhale — round the spine.", "Keep the wave going."] },
  savasana: { name: "Savasana Reset", cue: "Total release, slow breath", pose: "savasana", seconds: 30, img: POSE.ariaSavasana, clip: CLIP.ariaSavasana, loop: true, script: ["Lie back and let go.", "Palms up, jaw soft.", "Nothing to do but breathe.", "Stay here with me."] },
  breath: { name: "Seated Breath", cue: "Four in, six out", pose: "seated breath", seconds: 25, img: POSE.ariaBreath, clip: CLIP.ariaBreath, loop: true, script: ["Sit tall. Eyes soft.", "Breathe in for four.", "Out for six.", "Settle into the rhythm."] },
  stretch: { name: "Long Body Stretch", cue: "Lengthen, don't strain", pose: "standing stretch", seconds: 25, img: POSE.shadowStretch, clip: CLIP.shadowStretch, loop: true, script: ["Reach tall through the fingertips.", "Lean gently to one side.", "Now the other side.", "Breathe into the ribs."] },

  /* --- dance --- */
  step: { name: "Step Touch Groove", cue: "Ride the beat, hips loose", pose: "step touch", seconds: 30, img: POSE.stormStep, clip: CLIP.stormStep, loop: true, script: ["Step right, touch. Step left, touch.", "Find the beat with me.", "Let the arms swing free.", "That's it — keep the groove."] },
  grapevine: { name: "Grapevine Combo", cue: "Cross behind, snap the arms", pose: "grapevine", seconds: 30, img: POSE.stormGrape, clip: CLIP.stormGrape, loop: true, script: ["Side, cross behind, side, tap.", "Snap the arms on the tap.", "Now back the other way.", "Looking great — stay on the beat."] },
  sway: { name: "Hip Sway", cue: "Loose hips, big smile", pose: "hip sway", seconds: 30, img: POSE.stormSway, clip: CLIP.stormSway, loop: true, script: ["Soften the knees and sway.", "Roll through the hips.", "Arms up — take up space.", "Own the count."] },
  jackPulse: { name: "Jack Pulse", cue: "Light feet, arms overhead", pose: "jack pulse", seconds: 30, img: POSE.stormJack, clip: CLIP.stormJack, loop: true, script: ["Out, in — light on the feet.", "Arms all the way overhead.", "Stay on the beat with me.", "Keep it bouncing."], muscles: m("quads", "shoulders") },
  beatWarmup: { name: "Beat Warm-Up", cue: "Loosen shoulders and knees", pose: "beat warm-up", seconds: 25, img: POSE.stormWarmup, clip: CLIP.stormWarmup, loop: true, script: ["Roll the shoulders back.", "Soft bounce in the knees.", "Let the body wake up.", "Find the tempo."] },
  danceCool: { name: "Groove Cool-Down", cue: "Slow it down, long breath", pose: "cool down", seconds: 25, img: POSE.stormCool, clip: CLIP.stormCool, loop: true, script: ["Slow the movement down.", "Breathe deeper now.", "Shake the arms out.", "Beautiful work."] },

  /* --- strength --- */
  pike: { name: "Pike Push-Ups", cue: "Hips high, crown to the floor", pose: "pike push-up", seconds: 30, img: POSE.titanPushup, clip: CLIP.titanPushup, loop: true, script: ["Hips up into a pike like mine.", "Lower the crown toward the floor.", "Elbows track back, not flared.", "Press up strong. Again."], muscles: m("shoulders", "arms", "core") },
  dips: { name: "Tricep Dips", cue: "Elbows straight back, chest tall", pose: "bench dip", seconds: 30, img: POSE.titanPlank, clip: CLIP.titanPlank, loop: true, script: ["Hands behind you, fingers forward.", "Bend the elbows straight back.", "Keep the chest tall — no shrugging.", "Press through the palms. Good."], muscles: m("arms", "shoulders", "chest") },
  squat: { name: "Bodyweight Squats", cue: "Chest tall, knees track toes", pose: "deep squat", seconds: 30, img: POSE.titanSquat, clip: CLIP.titanSquat, loop: true, script: ["Feet shoulder width. Watch my knees.", "Sit back and down.", "Drive through the heels.", "Strong. Keep the spine long."], muscles: m("quads", "glutes", "core") },
  lunge: { name: "Reverse Lunges", cue: "Step back, knee under hip", pose: "reverse lunge", seconds: 30, img: POSE.titanLunge, clip: CLIP.titanLunge, loop: true, script: ["Step back and drop the knee.", "Front shin stays vertical.", "Drive back to standing.", "Alternate with me."], muscles: m("quads", "glutes", "hamstrings") },
  squatPulse: { name: "Squat Pulses", cue: "Stay low, small pulses", pose: "squat pulse", seconds: 30, img: POSE.novaPulse, clip: CLIP.novaPulse, loop: true, script: ["Sit into the squat and stay low.", "Small pulses — don't stand up.", "Weight in the heels.", "Burn it out with me."], muscles: m("quads", "glutes") },
  wallSit: { name: "Wall Sit Hold", cue: "Thighs parallel, breathe", pose: "wall sit", seconds: 30, img: POSE.novaWall, clip: CLIP.novaWall, loop: true, script: ["Back flat to the wall.", "Slide down to ninety degrees.", "Hands off the thighs.", "Breathe. Hold with me."], muscles: m("quads", "glutes", "core") },
  stepLunge: { name: "Step-Through Lunges", cue: "Long stride, tall chest", pose: "step-through lunge", seconds: 30, img: POSE.novaLunge, clip: CLIP.novaLunge, loop: true, script: ["Step through long.", "Both knees to ninety.", "Chest stays tall.", "Switch sides smoothly."], muscles: m("quads", "glutes", "core") },
  shoulderTap: { name: "Plank Shoulder Taps", cue: "Hips still, tap light", pose: "shoulder tap", seconds: 30, img: POSE.shadowTap, clip: CLIP.shadowTap, loop: true, script: ["Strong plank, wide feet.", "Tap one shoulder, then the other.", "Don't let the hips rock.", "Slow and steady."], muscles: m("core", "shoulders", "arms") },
  sprawl: { name: "Sprawls", cue: "Down fast, up faster", pose: "sprawl", seconds: 30, img: POSE.shadowSprawl, clip: CLIP.shadowSprawl, loop: true, script: ["Hands down, feet back.", "Chest close to the floor.", "Snap the feet in.", "Explode up. Again."], muscles: m("core", "quads", "shoulders") },
  climbers: { name: "Mountain Climbers", cue: "Drive the knees, hips low", pose: "mountain climber", seconds: 30, img: POSE.blazeClimbers, clip: CLIP.blazeClimbers, loop: true, script: ["Plank position, shoulders over wrists.", "Drive one knee in, then the other.", "Keep the hips low.", "Faster now — stay with me."], muscles: m("core", "quads", "shoulders") },
  highKnees: { name: "High Knees", cue: "Tall posture, quick feet", pose: "high knees", seconds: 30, img: POSE.blazeKnees, clip: CLIP.blazeKnees, loop: true, script: ["Run tall on the spot.", "Knees to hip height.", "Pump the arms.", "Quick feet — go."], muscles: m("quads", "core") },
  skater: { name: "Lateral Skaters", cue: "Bound side to side, land soft", pose: "lateral skater", seconds: 30, img: POSE.shadowSkater, clip: CLIP.shadowSkater, loop: true, script: ["Bound to the side and land soft.", "Sweep the trailing leg behind.", "Stay low through the hips.", "Keep the rhythm."], muscles: m("glutes", "quads") },

  /* --- bed / core --- */
  crunch: { name: "Ab Crunches", cue: "Curl the ribs down, chin off the chest", pose: "crunch on the mattress", seconds: 25, img: POSE.novaCrunch, clip: CLIP.novaCrunch, loop: true, script: ["Knees bent, feet on the bed.", "Curl the shoulders up.", "Don't pull on the neck.", "Lower with control. Again."], muscles: m("core") },
  bicycle: { name: "Bicycle Kicks", cue: "Elbow to opposite knee, slow", pose: "bicycle crunch", seconds: 25, img: POSE.novaBicycle, clip: CLIP.novaBicycle, loop: true, script: ["Lie back, hands light behind the head.", "Knee in, opposite elbow across.", "Extend the other leg long.", "Slow and controlled. Keep cycling."], muscles: m("core", "quads") },
  bridge: { name: "Glute Bridges", cue: "Drive through the heels", pose: "bridge on the bed", seconds: 25, img: POSE.novaBridge, clip: CLIP.novaBridge, loop: true, script: ["Feet planted on the mattress.", "Drive the hips up like mine.", "Squeeze at the top for two.", "Lower slowly. Again."], muscles: m("glutes", "hamstrings", "core") },
  bedWarmup: { name: "Wake-Up Mobiliser", cue: "Easy joint circles in bed", pose: "bed mobiliser", seconds: 25, img: POSE.novaWarmup, clip: CLIP.novaWarmup, loop: true, script: ["Circle the ankles and wrists.", "Hug one knee, then the other.", "Roll the shoulders back.", "Nice and easy."] },
  bedCool: { name: "Lying Wind-Down", cue: "Long exhale, soft body", pose: "lying wind-down", seconds: 25, img: POSE.novaCool, clip: CLIP.novaCool, loop: true, script: ["Stretch long through the body.", "Let everything soften.", "Long slow exhale.", "That's the set."] },

  /* --- morning tapping --- */
  tapArms: { name: "Shoulder & Arm Tapping", cue: "Light, rhythmic taps to wake circulation", pose: "tapping the arms", seconds: 25, img: POSE.stormWarmup, clip: CLIP.stormWarmup, loop: true, script: ["Stand tall and tap the shoulders.", "Work down the arms — light taps.", "Wake the blood flow.", "Now back up to the shoulders."] },
  tapLegs: { name: "Leg & Hip Tapping", cue: "Tap down the legs, then back up", pose: "tapping the legs", seconds: 20, img: POSE.stormSway, clip: CLIP.stormSway, loop: true, script: ["Soft knees. Tap the hips.", "Move down the thighs and calves.", "Steady rhythm, easy breathing.", "Back up to the hips."] },
  sunriseBreath: { name: "Sunrise Breath", cue: "Four in, six out", pose: "seated breath", seconds: 25, img: POSE.ariaBreath, clip: CLIP.ariaBreath, loop: true, script: ["Stand or sit tall. Eyes soft.", "Breathe in for four.", "Out for six.", "Good morning."] },
  marchWake: { name: "Wake-Up March", cue: "March tall, swing the arms", pose: "marching", seconds: 25, img: POSE.blazeWarmup, clip: CLIP.blazeWarmup, loop: true, script: ["March on the spot with me.", "Lift the knees, swing the arms.", "Breathe in through the nose.", "Feel the body switch on."] },
  jacksLight: { name: "Easy Jumping Jacks", cue: "Small, light, rhythmic", pose: "jumping jack", seconds: 25, img: POSE.blazeJacks, clip: CLIP.blazeJacks, loop: true, script: ["Small jacks — keep them light.", "Arms to the ceiling.", "Steady breathing.", "Almost there."], muscles: m("quads", "shoulders") },
} satisfies Record<string, Move>;

type MoveId = keyof typeof MOVES;

/**
 * Every avatar performs EVERY workout type, but with their own routine —
 * choosing a different trainer changes the movements you actually see.
 */
const ROUTINES: Record<string, Record<string, MoveId[]>> = {
  yoga: {
    kai: ["warrior", "dog", "catCow"],
    riya: ["dog", "fold", "savasana"],
    arjun: ["breath", "catCow", "warrior"],
    mira: ["fold", "stretch", "savasana"],
  },
  dance: {
    kai: ["jackPulse", "step", "danceCool"],
    riya: ["step", "grapevine", "sway"],
    arjun: ["beatWarmup", "sway", "danceCool"],
    mira: ["grapevine", "jackPulse", "sway"],
  },
  strength: {
    kai: ["pike", "dips", "squat"],
    riya: ["squatPulse", "wallSit", "stepLunge"],
    arjun: ["lunge", "shoulderTap", "dips"],
    mira: ["sprawl", "climbers", "squat"],
  },
  bed: {
    kai: ["crunch", "bicycle", "shoulderTap"],
    riya: ["crunch", "bridge", "bicycle"],
    arjun: ["bedWarmup", "bridge", "bedCool"],
    mira: ["bicycle", "bridge", "crunch"],
  },
  "morning-ritual": {
    kai: ["tapArms", "marchWake", "jacksLight"],
    riya: ["tapArms", "tapLegs", "jacksLight"],
    arjun: ["tapArms", "tapLegs", "sunriseBreath"],
    mira: ["marchWake", "tapLegs", "sunriseBreath"],
  },
};

const build = (ids: MoveId[]): Move[] => ids.map((id) => MOVES[id]);

/** Routine actually performed by a given avatar for a given workout type. */
export function routineFor(typeId: string, avatarId?: string): Move[] {
  const perAvatar = ROUTINES[typeId] ?? ROUTINES['yoga'];
  const ids = (avatarId && perAvatar[avatarId]) || Object.values(perAvatar)[0];
  return build(ids);
}

const YOGA = routineFor("yoga");
const DANCE = routineFor("dance");
const STRENGTH = routineFor("strength");
const BED = routineFor("bed");
const MORNING = routineFor("morning-ritual");


/* --------------------------------- TYPES ---------------------------------- */

export const ONLINE_TYPES: OnlineType[] = [
  { id: "bed", name: "Bed Workout", brief: "Low-impact core activation without leaving the bed.", durations: [], fixed: 10, music: "meditative", burn: 120, intensity: "Low", exercises: BED },
  { id: "morning-ritual", name: "Morning Ritual", brief: "Tapping circulation drills to wake the whole body.", durations: [], fixed: 10, music: "meditative", burn: 90, intensity: "Low", exercises: MORNING },
  { id: "yoga", name: "Yoga", brief: "Breathe, lengthen and reclaim your calm.", durations: [30, 50], music: "meditative", burn: 180, intensity: "Low", exercises: YOGA },
  { id: "dance", name: "Dance Workout", brief: "Choreographed cardio set to the beat.", durations: [30, 50], music: "upbeat", burn: 380, intensity: "High", exercises: DANCE },
  { id: "strength", name: "Strength Workout", brief: "Pike push-ups, dips and squats — pure bodyweight steel.", durations: [30, 50], music: "upbeat", burn: 360, intensity: "High", exercises: STRENGTH },
];

export const TYPE_INDEX = Object.fromEntries(ONLINE_TYPES.map((t) => [t.id, t])) as Record<
  string,
  OnlineType
>;

export function durationsForType(id: string): number[] {
  const t = TYPE_INDEX[id];
  if (!t) return [30, 50];
  return t.fixed ? [t.fixed] : t.durations;
}

/* -------------------------------- AVATARS --------------------------------- */

export const AVATARS: Avatar[] = [
  {
    id: "kai",
    name: "Kai Vector",
    title: "Kinetic Trainer",
    gender: "male",
    element: "Velocity",
    img: kai,
    specialty: "Strength · Dance · Conditioning",
    personality: "Direct, energising, precise",
    voice: "Deep · Steady",
    pitch: 0.8,
    rate: 1,
    power: 94,
    accent: "#ff2d3f",
    aura: "from-[#ff2d3f]/40 via-[#12000a]/30 to-transparent",
    intro: ["Kai Vector here.", "No armour, no hiding — you can see every rep I make.", "Copy my form, not just my pace.", "Let's move."],
    motivation: ["Control it. Own the rep.", "Form first, speed second.", "Stronger than yesterday.", "Stay with me."],
  },
  {
    id: "riya",
    name: "Riya Pulse",
    title: "Conditioning Coach",
    gender: "female",
    element: "Pulse",
    img: riya,
    specialty: "Strength · Bed · Core",
    personality: "Warm, sharp, motivating",
    voice: "Bright · Crisp",
    pitch: 1.25,
    rate: 1.02,
    power: 92,
    accent: "#ff3355",
    aura: "from-[#ff3355]/38 via-[#1a0010]/30 to-transparent",
    intro: ["I'm Riya Pulse.", "Watch my body, match my rhythm.", "Every movement is 25 to 30 seconds — you can do that.", "Let's begin."],
    motivation: ["Breathe. Control. Repeat.", "That's the rhythm — hold it.", "You've got more in you.", "Beautiful work."],
  },
  {
    id: "arjun",
    name: "Arjun Flow",
    title: "Breath & Mobility Guide",
    gender: "male",
    element: "Stillness",
    img: arjun,
    specialty: "Yoga · Morning Ritual · Recovery",
    personality: "Calm, grounding, patient",
    voice: "Soft · Warm",
    pitch: 0.92,
    rate: 0.92,
    power: 84,
    accent: "#ff6b81",
    aura: "from-[#ff6b81]/32 via-[#180008]/35 to-transparent",
    intro: ["I am Arjun Flow.", "We don't fight the body — we listen to it.", "Follow the shape, follow the breath.", "Let's start together."],
    motivation: ["Long exhale. Soften the jaw.", "Stillness is strength.", "Exactly where you need to be.", "Let the breath lead."],
  },
  {
    id: "mira",
    name: "Mira Nova",
    title: "Rhythm Coach",
    gender: "female",
    element: "Rhythm",
    img: mira,
    specialty: "Dance · Cardio · Mobility",
    personality: "Electric, joyful, playful",
    voice: "Bright · Lively",
    pitch: 1.35,
    rate: 1.06,
    power: 90,
    accent: "#ff1e5a",
    aura: "from-[#ff1e5a]/40 via-[#20000f]/30 to-transparent",
    intro: ["Mira Nova, ready when you are.", "The beat does half the work — I'll do the rest.", "Big movements, loose shoulders.", "Here we go."],
    motivation: ["Ride the beat!", "Bigger. Freer.", "You're moving beautifully.", "Keep that energy alive."],
  },
];

export const AVATAR_INDEX = Object.fromEntries(AVATARS.map((a) => [a.id, a])) as Record<
  string,
  Avatar
>;

/** Repeat the type's movement set in rounds until the chosen duration is filled. */
export function onlineMissionPlan(
  typeId: string,
  mins: number,
  avatarId?: string,
): HeroExercise[] {
  const set = routineFor(typeId, avatarId);
  const setSeconds = set.reduce((a, e) => a + e.seconds, 0);
  const rounds = Math.max(1, Math.round((mins * 60) / setSeconds));
  return Array.from({ length: rounds }, () => set).flat();
}

/* ------------------------------ MOVEMENT TEMPO ----------------------------- */

/**
 * The generated clips loop faster than a human actually moves — holds and
 * yoga transitions in particular looked like the trainer was springing up.
 * Each movement gets a playback-rate multiplier so the demonstration runs at a
 * believable human tempo.
 */
const TEMPO: Record<string, number> = {
  // held shapes / breath-led — very slow
  "Warrior II": 0.45,
  "Downward Dog": 0.45,
  "Deep Forward Fold": 0.45,
  Savasana: 0.4,
  "Savasana Reset": 0.4,
  "Seated Breath": 0.4,
  "Sunrise Breath": 0.4,
  "Wall Sit Hold": 0.45,
  "Long Body Stretch": 0.5,
  "Cat–Cow Flow": 0.55,
  "Lying Wind-Down": 0.45,
  "Wake-Up Mobiliser": 0.6,
  // controlled strength — slow and deliberate
  "Pike Push-Ups": 0.6,
  "Tricep Dips": 0.6,
  "Bodyweight Squats": 0.6,
  "Reverse Lunges": 0.6,
  "Step-Through Lunges": 0.6,
  "Glute Bridges": 0.6,
  "Ab Crunches": 0.6,
  "Bicycle Kicks": 0.65,
  "Plank Shoulder Taps": 0.65,
  "Squat Pulses": 0.7,
  // rhythmic / cardio — closer to real time
  "Groove Cool-Down": 0.6,
  "Beat Warm-Up": 0.7,
  "Hip Sway": 0.7,
  "Step Touch Groove": 0.8,
  "Grapevine Combo": 0.8,
  "Jack Pulse": 0.85,
  "Easy Jumping Jacks": 0.85,
  "Wake-Up March": 0.7,
  "Shoulder & Arm Tapping": 0.7,
  "Leg & Hip Tapping": 0.7,
  Sprawls: 0.8,
  "Mountain Climbers": 0.85,
  "High Knees": 0.85,
  "Lateral Skaters": 0.8,
};

/** Playback rate for an exercise clip so the trainer moves at human speed. */
export function tempoFor(name: string): number {
  return TEMPO[name] ?? 0.65;
}
