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

/* ------------------------------- MOVEMENT POOLS ---------------------------
 * Every workout type has a pool of authored movements (3–6 clips). Each trainer
 * avatar performs their OWN selection and ordering from that pool, so picking a
 * different avatar genuinely changes the session you see and hear — not just
 * the portrait.
 * ------------------------------------------------------------------------- */

const YOGA: HeroExercise[] = [
  { name: "Warrior Pose", cue: "Front knee stacked, gaze past the fingertips", pose: "warrior II", seconds: 30, img: POSE.ariaWarrior, clip: CLIP.ariaWarrior, loop: true, script: ["Wide stance. Arms out like mine.", "Bend the front knee over the ankle.", "Back leg strong, spine tall.", "Breathe. Hold with me."] },
  { name: "Downward Dog", cue: "Long spine, heels heavy", pose: "downward dog", seconds: 30, img: POSE.ariaDog, clip: CLIP.ariaDog, loop: true, script: ["Hips up and back.", "Press the floor away — long spine.", "Let the heels sink down.", "Beautiful. Keep breathing."] },
  { name: "Deep Forward Fold", cue: "Soft knees, release the neck", pose: "standing fold", seconds: 30, img: POSE.ariaFold, clip: CLIP.ariaFold, loop: true, script: ["Fold over the legs.", "Soft knees, heavy head.", "Release the neck completely.", "One more slow breath."] },
  { name: "Cat / Cow Flow", cue: "Move spine with breath", pose: "cat cow", seconds: 30, img: POSE.ariaCatCow, clip: CLIP.ariaCatCow, loop: true, script: ["Hands and knees, spine neutral.", "Inhale — chest opens.", "Exhale — round the back.", "Flow with your own breath."] },
  { name: "Seated Breath", cue: "Four in, six out", pose: "seated breath", seconds: 30, img: POSE.ariaBreath, clip: CLIP.ariaBreath, loop: true, script: ["Sit tall, shoulders soft.", "Breathe in for four.", "Out for six.", "Settle here with me."] },
  { name: "Savasana Reset", cue: "Total release, slow breathing", pose: "savasana", seconds: 30, img: POSE.ariaSavasana, clip: CLIP.ariaSavasana, loop: true, script: ["Lie back. Let the floor hold you.", "Soften the face and jaw.", "Nothing to do now.", "Stay. Just breathe."] },
];

const DANCE: HeroExercise[] = [
  { name: "Step Touch Combo", cue: "Ride the beat, hips loose", pose: "step touch", seconds: 30, img: POSE.stormStep, clip: CLIP.stormStep, loop: true, script: ["Step right, touch. Step left, touch.", "Find the beat with me.", "Let the arms swing free.", "That's it — keep the groove."] },
  { name: "Grapevine Groove", cue: "Cross behind, snap the arms", pose: "grapevine", seconds: 30, img: POSE.stormGrape, clip: CLIP.stormGrape, loop: true, script: ["Side, cross behind, side, tap.", "Snap the arms on the tap.", "Now back the other way.", "Looking great — stay on the beat."] },
  { name: "Hip Sway Drop", cue: "Loose hips, big smile", pose: "hip sway", seconds: 30, img: POSE.stormSway, clip: CLIP.stormSway, loop: true, script: ["Soften the knees and sway.", "Roll through the hips.", "Arms up — take up space.", "Last eight counts. Own it."] },
  { name: "Jumping Jack Pulse", cue: "Light landings, on the beat", pose: "jack pulse", seconds: 30, img: POSE.stormJack, clip: CLIP.stormJack, loop: true, script: ["Small jacks, light feet.", "Land soft, stay on the beat.", "Arms all the way up.", "Keep the pulse going."] },
  { name: "Beat Warm-Up", cue: "Wake the body into the rhythm", pose: "beat warm-up", seconds: 30, img: POSE.stormWarmup, clip: CLIP.stormWarmup, loop: true, script: ["Bounce gently with the beat.", "Roll the shoulders open.", "Let the hips join in.", "Warm and loose — good."] },
  { name: "Storm Cooldown", cue: "Slow the tempo, long breaths", pose: "cooldown sway", seconds: 30, img: POSE.stormCool, clip: CLIP.stormCool, loop: true, script: ["Bring the tempo down with me.", "Big reach overhead.", "Shake the arms out.", "Beautiful session."] },
];

const STRENGTH: HeroExercise[] = [
  { name: "Bodyweight Squat", cue: "Chest tall, knees track toes", pose: "bodyweight squat", seconds: 30, img: "/videos/bodyweight-squat.jpg", clip: "/videos/bodyweight-squat.mp4", loop: true, script: ["Feet shoulder width. Watch my knees.", "Sit back and down.", "Drive through the heels.", "Strong. Keep the spine long."], muscles: m("quads", "glutes", "core") },
  { name: "Burpee", cue: "Drop smooth, jump tall", pose: "burpee", seconds: 30, img: "/videos/burpee.jpg", clip: "/videos/burpee.mp4", loop: true, script: ["Hands down, kick back to a strong plank.", "Lower with control and brace your core.", "Jump feet back under your hips.", "Explode up and land soft. Again."], muscles: m("quads", "glutes", "core", "shoulders") },
  { name: "Dumbbell Front Raise", cue: "Controlled lift to shoulder height", pose: "dumbbell front raise", seconds: 30, img: "/videos/dumbbell-front-raise.jpg", clip: "/videos/dumbbell-front-raise.mp4", loop: true, script: ["Stand tall, dumbbells in front of your thighs.", "Lift smoothly to shoulder height.", "Pause with control — no swinging.", "Lower slowly back down. Again."], muscles: m("shoulders", "arms", "core") },
];

const BED: HeroExercise[] = [
  { name: "Abdominal Crunch", cue: "Curl the ribs down, chin off the chest", pose: "abdominal crunch", seconds: 25, img: "/videos/abdominal-crunch.jpg", clip: "/videos/abdominal-crunch.mp4", loop: true, script: ["Knees bent, feet planted on the bed.", "Curl the shoulders up smoothly.", "Keep your chin off the chest — don't pull the neck.", "Lower with control. Again."], muscles: m("core") },
  { name: "Glute Bridge", cue: "Drive through the heels", pose: "glute bridge", seconds: 25, img: "/videos/glute-bridge.jpg", clip: "/videos/glute-bridge.mp4", loop: true, script: ["Feet planted on the mattress.", "Drive the hips up like mine.", "Squeeze at the top for two.", "Lower slowly. Again."], muscles: m("glutes", "hamstrings", "core") },
  { name: "Lying Leg Raise", cue: "Lower legs with control, low back flat", pose: "lying leg raise", seconds: 25, img: "/videos/lying-leg-raise.jpg", clip: "/videos/lying-leg-raise.mp4", loop: true, script: ["Lie flat, legs straight and together.", "Press your lower back into the bed.", "Lift both legs smoothly up.", "Lower slowly without arching. Again."], muscles: m("core", "quads") },
];

const MORNING: HeroExercise[] = [
  { name: "Shoulder & Arm Tapping", cue: "Light, rhythmic taps to wake circulation", pose: "tapping the arms", seconds: 25, img: POSE.stormWarmup, clip: CLIP.stormWarmup, loop: true, script: ["Stand tall and tap the shoulders.", "Work down the arms — light taps.", "Wake the blood flow.", "Now back up to the shoulders."] },
  { name: "Leg & Hip Tapping", cue: "Tap down the legs, then back up", pose: "tapping the legs", seconds: 20, img: POSE.stormSway, clip: CLIP.stormSway, loop: true, script: ["Soft knees. Tap the hips.", "Move down the thighs and calves.", "Steady rhythm, easy breathing.", "Back up to the hips."] },
  { name: "Sunrise Breath", cue: "Four in, six out", pose: "seated breath", seconds: 25, img: POSE.ariaBreath, clip: CLIP.ariaBreath, loop: true, script: ["Stand or sit tall. Eyes soft.", "Breathe in for four.", "Out for six.", "Good morning. Ritual complete."] },
  { name: "Cat / Cow Wake-Up", cue: "Mobilise the spine", pose: "cat cow", seconds: 25, img: POSE.ariaCatCow, clip: CLIP.ariaCatCow, loop: true, script: ["Down to hands and knees.", "Inhale — open the chest.", "Exhale — round the spine.", "Three more slow rounds."] },
  { name: "Plank Shoulder Taps", cue: "Hips steady, tap light", pose: "shoulder tap", seconds: 25, img: POSE.shadowTap, clip: CLIP.shadowTap, loop: true, script: ["Strong plank, feet wide.", "Tap one shoulder, then the other.", "Don't let the hips rock.", "Steady and light."], muscles: m("core", "shoulders") },
  { name: "Morning Stretch Out", cue: "Full-body lengthening", pose: "standing stretch", seconds: 25, img: POSE.shadowStretch, clip: CLIP.shadowStretch, loop: true, script: ["Reach tall through the fingertips.", "Lean over to one side.", "Now the other side.", "Shake it out. Day started."] },
];


/* --------------------------------- TYPES ---------------------------------- */

export const ONLINE_TYPES: OnlineType[] = [
  { id: "bed", name: "Bed Workout", brief: "Low-impact core activation without leaving the bed.", durations: [], fixed: 10, music: "meditative", burn: 120, intensity: "Low", exercises: BED },
  { id: "morning-ritual", name: "Morning Ritual", brief: "Tapping circulation drills to wake the whole body.", durations: [], fixed: 10, music: "meditative", burn: 90, intensity: "Low", exercises: MORNING },
  { id: "yoga", name: "Yoga", brief: "Breathe, lengthen and reclaim your calm.", durations: [30, 50], music: "meditative", burn: 180, intensity: "Low", exercises: YOGA },
  { id: "dance", name: "Dance Workout", brief: "Choreographed cardio set to the beat.", durations: [30, 50], music: "upbeat", burn: 380, intensity: "High", exercises: DANCE },
  { id: "strength", name: "Strength Workout", brief: "Bodyweight squats, burpees and dumbbell front raises — full-body strength.", durations: [30, 50], music: "upbeat", burn: 360, intensity: "High", exercises: STRENGTH },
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

/* --------------------------- PER-AVATAR ROUTINES ---------------------------
 * Each avatar teaches every workout type — but with their own selection and
 * ordering of the pool, so the same workout looks and sounds different
 * depending on who you train with.
 * ------------------------------------------------------------------------- */

const ROUTINE: Record<string, Record<string, number[]>> = {
  kai: { bed: [0, 1, 2], "morning-ritual": [0, 4, 1], yoga: [0, 1, 2], dance: [0, 1, 3], strength: [0, 1, 2] },
  riya: { bed: [1, 0, 2], "morning-ritual": [1, 2, 5], yoga: [3, 4, 5], dance: [4, 2, 5], strength: [2, 1, 0] },
  arjun: { bed: [2, 1, 0], "morning-ritual": [2, 3, 0], yoga: [4, 3, 0], dance: [2, 0, 5], strength: [0, 2, 1] },
  mira: { bed: [0, 2, 1], "morning-ritual": [4, 5, 3], yoga: [1, 5, 2], dance: [1, 3, 2], strength: [1, 0, 2] },
};

/** The three movements a given avatar teaches for a workout type. */
export function exercisesFor(typeId: string, avatarId?: string): HeroExercise[] {
  const pool = TYPE_INDEX[typeId]?.exercises ?? YOGA;
  const picks = (avatarId && ROUTINE[avatarId]?.[typeId]) || [0, 1, 2];
  return picks.map((i) => pool[i % pool.length]!);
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

/** Repeat the avatar's routine in rounds until the chosen duration is filled. */
export function onlineMissionPlan(typeId: string, mins: number, avatarId?: string): HeroExercise[] {
  const set = exercisesFor(typeId, avatarId);
  const setSeconds = set.reduce((a, e) => a + e.seconds, 0);
  const rounds = Math.max(1, Math.round((mins * 60) / setSeconds));
  return Array.from({ length: rounds }, () => set).flat();

}
