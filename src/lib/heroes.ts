import blaze from "@/assets/hero-blaze.jpg";
import titan from "@/assets/hero-titan.jpg";
import shadow from "@/assets/hero-shadow.jpg";
import nova from "@/assets/hero-nova.jpg";
import aria from "@/assets/hero-aria.jpg";
import storm from "@/assets/hero-storm.jpg";

export type Hero = {
  id: string;
  name: string;
  title: string;
  element: string;
  img: string;
  specialty: string;
  personality: string;
  voice: string;
  power: number;
  accent: string;
  aura: string;
  intro: string[];
  motivation: string[];
};

export const HEROES: Hero[] = [
  {
    id: "blaze",
    name: "Blaze Sentinel",
    title: "Fire HIIT Specialist",
    element: "Inferno",
    img: blaze,
    specialty: "Cardio · Fat Burn · EMOM",
    personality: "Explosive, relentless hype",
    voice: "Deep · Commanding",
    power: 96,
    accent: "#ff2d3f",
    aura: "from-[#ff2d3f]/45 via-[#7a0012]/25 to-transparent",
    intro: [
      "I am Blaze Sentinel.",
      "Today's mission is to destroy your limits.",
      "Every rep burns brighter than the last.",
      "Stay with me. Let's begin.",
    ],
    motivation: [
      "Burn it down. One more rep.",
      "Heat rising — hold the fire.",
      "You've got this, Hero.",
      "Champions never quit.",
    ],
  },
  {
    id: "titan",
    name: "Titan Prime",
    title: "Strength Overlord",
    element: "Iron",
    img: titan,
    specialty: "Muscle Building · Gym · Core",
    personality: "Disciplined, unshakeable",
    voice: "Gravel · Powerful",
    power: 99,
    accent: "#e01030",
    aura: "from-[#e01030]/40 via-[#2a0008]/30 to-transparent",
    intro: [
      "Titan Prime, online.",
      "Steel is forged under pressure.",
      "We do not skip. We do not shrink.",
      "Mission: build unbreakable strength.",
    ],
    motivation: [
      "Brace the core. Own the weight.",
      "Power comes from discipline.",
      "Stronger than yesterday.",
      "Hold the line, Hero.",
    ],
  },
  {
    id: "shadow",
    name: "Shadow Phantom",
    title: "Agility Assassin",
    element: "Void",
    img: shadow,
    specialty: "Bodyweight · Mobility · Speed",
    personality: "Silent, surgical, fast",
    voice: "Whisper · Sharp",
    power: 91,
    accent: "#ff4d6d",
    aura: "from-[#ff4d6d]/35 via-[#12000a]/40 to-transparent",
    intro: [
      "Shadow Phantom. You won't see me miss.",
      "Speed is a weapon. Precision is the blade.",
      "Move clean. Move quiet.",
      "The mission starts now.",
    ],
    motivation: [
      "Light on the feet. Stay sharp.",
      "Never surrender.",
      "Flow through it, Hero.",
      "Faster. Cleaner. Again.",
    ],
  },
  {
    id: "nova",
    name: "Nova Guardian",
    title: "Endurance Protector",
    element: "Starlight",
    img: nova,
    specialty: "Functional · Full Body · Lower Body",
    personality: "Analytical, protective",
    voice: "Crisp · Energetic",
    power: 93,
    accent: "#ff3355",
    aura: "from-[#ff3355]/38 via-[#1a0010]/30 to-transparent",
    intro: [
      "Nova Guardian reporting in.",
      "Your body is the shield. We reinforce it today.",
      "Steady pace, perfect form.",
      "Mission engaged.",
    ],
    motivation: [
      "Breathe. Control. Repeat.",
      "Keep fighting, Hero.",
      "Form over speed — always.",
      "Endurance is earned.",
    ],
  },
  {
    id: "aria",
    name: "Zen Master Aria",
    title: "Flow & Recovery Sage",
    element: "Serenity",
    img: aria,
    specialty: "Yoga · Stretching · Recovery",
    personality: "Calm, grounding, patient",
    voice: "Soft · Warm",
    power: 78,
    accent: "#ff6b81",
    aura: "from-[#ff6b81]/32 via-[#180008]/35 to-transparent",
    intro: [
      "I am Zen Master Aria.",
      "Today we do not fight the body. We listen to it.",
      "Breathe in power. Release tension.",
      "Our journey begins.",
    ],
    motivation: [
      "Long exhale. Soften the jaw.",
      "Stillness is strength.",
      "You are exactly where you need to be.",
      "Let the breath lead.",
    ],
  },
  {
    id: "storm",
    name: "Storm Valkyrie",
    title: "Rhythm Warrior",
    element: "Lightning",
    img: storm,
    specialty: "Dance Fitness · Aerobic · Rhythm",
    personality: "Electric, joyful, wild",
    voice: "Bright · Thunderous",
    power: 88,
    accent: "#ff1e5a",
    aura: "from-[#ff1e5a]/40 via-[#20000f]/30 to-transparent",
    intro: [
      "Storm Valkyrie has landed.",
      "Feel the beat — that's your power source.",
      "We don't count reps. We ride the rhythm.",
      "Lightning up. Let's move.",
    ],
    motivation: [
      "Ride the beat, Hero!",
      "Bigger. Louder. Freer.",
      "You're a storm — act like it.",
      "Keep the current alive.",
    ],
  },
];

export const HERO_MAP = Object.fromEntries(HEROES.map((h) => [h.id, h])) as Record<string, Hero>;

export type HeroWorkout = {
  id: string;
  name: string;
  heroId: string;
  intensity: "Low" | "Medium" | "High" | "Extreme";
  burn: number;
  brief: string;
  exercises: { name: string; cue: string; pose: string; seconds: number }[];
};

const HIIT_SET = [
  { name: "Ignition Warm-Up", cue: "Roll shoulders, open the chest", pose: "arms overhead, flames trailing", seconds: 30 },
  { name: "Jumping Jacks", cue: "Explode wide, land soft", pose: "mid-air star jump", seconds: 40 },
  { name: "Mountain Climbers", cue: "Hips low, knees fast", pose: "sprinting plank", seconds: 40 },
  { name: "Burpee Blast", cue: "Chest to floor, jump tall", pose: "launching upward", seconds: 45 },
  { name: "High Knees", cue: "Drive the knees, pump the arms", pose: "sprint in place", seconds: 40 },
  { name: "Cool Burn Down", cue: "Long exhale, drop the heat", pose: "kneeling, flames fading", seconds: 35 },
];

const STRENGTH_SET = [
  { name: "Iron Warm-Up", cue: "Wake the shoulders and hips", pose: "rotating armored torso", seconds: 30 },
  { name: "Push-Up Ladder", cue: "Elbows 45°, ribs locked", pose: "bottom of a push-up", seconds: 45 },
  { name: "Bodyweight Squats", cue: "Chest tall, knees track toes", pose: "deep squat hold", seconds: 45 },
  { name: "Reverse Lunges", cue: "Slow down, drive the heel", pose: "deep lunge, fist clenched", seconds: 45 },
  { name: "Plank Hold", cue: "Squeeze glutes, breathe steady", pose: "rigid plank, core glowing", seconds: 45 },
  { name: "Steel Cooldown", cue: "Shake it out, breathe deep", pose: "standing, armor cooling", seconds: 30 },
];

const AGILITY_SET = [
  { name: "Phantom Warm-Up", cue: "Bounce on the balls of your feet", pose: "crouched, ready", seconds: 30 },
  { name: "Lateral Skaters", cue: "Push wide, land quiet", pose: "mid lateral leap", seconds: 40 },
  { name: "Fast Feet Shuffle", cue: "Stay low, stay silent", pose: "blurred footwork", seconds: 35 },
  { name: "Plank Shoulder Taps", cue: "Hips still, tap light", pose: "plank, one hand raised", seconds: 40 },
  { name: "Sprawl Drops", cue: "Down fast, up faster", pose: "sprawling to the floor", seconds: 40 },
  { name: "Shadow Stretch", cue: "Unwind the spine", pose: "seated fold, smoke settling", seconds: 35 },
];

const FLOW_SET = [
  { name: "Seated Breath", cue: "Four in, six out", pose: "lotus float, mandala glowing", seconds: 40 },
  { name: "Cat / Cow Flow", cue: "Move with the breath", pose: "arched on all fours", seconds: 40 },
  { name: "Warrior Pose", cue: "Front knee stacked, gaze forward", pose: "warrior II, robes flowing", seconds: 45 },
  { name: "Downward Dog", cue: "Long spine, heels heavy", pose: "downward dog, aura trailing", seconds: 40 },
  { name: "Deep Forward Fold", cue: "Release the neck", pose: "standing fold", seconds: 40 },
  { name: "Savasana Reset", cue: "Nothing to do. Just be.", pose: "floating, eyes closed", seconds: 45 },
];

const ENDURANCE_SET = [
  { name: "Guardian Warm-Up", cue: "Circle the arms, open the hips", pose: "shield raised", seconds: 30 },
  { name: "Squat Pulses", cue: "Stay low, keep tension", pose: "half-squat hold", seconds: 45 },
  { name: "Glute Bridges", cue: "Drive through the heels", pose: "bridge, core lit", seconds: 45 },
  { name: "Step-Through Lunges", cue: "Controlled, no wobble", pose: "mid step-through", seconds: 45 },
  { name: "Wall Sit Hold", cue: "Thighs parallel, breathe", pose: "wall sit, shield planted", seconds: 45 },
  { name: "Guardian Cooldown", cue: "Slow the heart rate", pose: "kneeling, shield down", seconds: 30 },
];

const RHYTHM_SET = [
  { name: "Beat Warm-Up", cue: "Bounce, roll, loosen up", pose: "arms up, sparks flying", seconds: 30 },
  { name: "Step Touch Combo", cue: "Find the beat", pose: "side step, wings flared", seconds: 40 },
  { name: "Grapevine Groove", cue: "Cross, step, hips loose", pose: "spinning grapevine", seconds: 40 },
  { name: "Jumping Jack Pulse", cue: "Big arms, big energy", pose: "airborne star jump", seconds: 40 },
  { name: "Hip Sway Drop", cue: "Sink into the rhythm", pose: "low body roll", seconds: 40 },
  { name: "Storm Cooldown", cue: "Sway it out, breathe", pose: "wings folding, calm", seconds: 35 },
];

function w(
  id: string,
  name: string,
  heroId: string,
  intensity: HeroWorkout["intensity"],
  burn: number,
  brief: string,
  exercises: HeroWorkout["exercises"],
): HeroWorkout {
  return { id, name, heroId, intensity, burn, brief, exercises };
}

export const HERO_WORKOUTS: HeroWorkout[] = [
  w("hiit", "HIIT", "blaze", "Extreme", 420, "Destroy your limits in short violent bursts.", HIIT_SET),
  w("strength", "Strength", "titan", "High", 360, "Forge raw strength under controlled pressure.", STRENGTH_SET),
  w("yoga", "Yoga", "aria", "Low", 180, "Breathe, lengthen, and reclaim your calm.", FLOW_SET),
  w("dance", "Dance", "storm", "High", 380, "Turn the beat into pure kinetic power.", RHYTHM_SET),
  w("body-strength", "Body Strength", "nova", "Medium", 320, "Bodyweight mastery, guardian precision.", ENDURANCE_SET),
  w("gym", "Gym Workout", "titan", "High", 400, "Heavy hypertrophy protocol with Titan.", STRENGTH_SET),
  w("emom", "EMOM", "blaze", "Extreme", 430, "Every minute on the minute — no hiding.", HIIT_SET),
  w("stretching", "Stretching", "aria", "Low", 140, "Open every hinge in the body.", FLOW_SET),
  w("bed", "Bed Workout", "nova", "Low", 160, "Low-impact activation without leaving bed.", ENDURANCE_SET),
  w("recovery", "Recovery", "aria", "Low", 130, "Repair mode. Slow, deliberate, healing.", FLOW_SET),
  w("mobility", "Mobility", "shadow", "Medium", 210, "Unlock joints with phantom precision.", AGILITY_SET),
  w("fat-burn", "Fat Burn", "blaze", "High", 410, "Sustained inferno cardio.", HIIT_SET),
  w("core", "Core", "titan", "High", 300, "Build the armored midsection.", STRENGTH_SET),
  w("upper-body", "Upper Body", "titan", "High", 330, "Chest, back, shoulders — all steel.", STRENGTH_SET),
  w("lower-body", "Lower Body", "nova", "High", 350, "Legs that never stop moving.", ENDURANCE_SET),
  w("full-body", "Full Body", "blaze", "Extreme", 440, "The complete hero protocol.", HIIT_SET),
];

export const WORKOUT_INDEX = Object.fromEntries(
  HERO_WORKOUTS.map((x) => [x.id, x]),
) as Record<string, HeroWorkout>;

export function heroForWorkout(workoutId: string): Hero {
  return HERO_MAP[WORKOUT_INDEX[workoutId]?.heroId ?? "blaze"];
}

export const RANKS = [
  { name: "Beginner", xp: 0 },
  { name: "Rookie Hero", xp: 200 },
  { name: "Warrior", xp: 600 },
  { name: "Elite", xp: 1400 },
  { name: "Champion", xp: 2600 },
  { name: "Legend", xp: 4500 },
  { name: "Ultimate Hero", xp: 7000 },
] as const;

export function rankFor(xp: number) {
  let idx = 0;
  RANKS.forEach((r, i) => {
    if (xp >= r.xp) idx = i;
  });
  const current = RANKS[idx];
  const next = RANKS[idx + 1];
  const progress = next
    ? ((xp - current.xp) / (next.xp - current.xp)) * 100
    : 100;
  return { current: current.name, next: next?.name ?? null, progress, toNext: next ? next.xp - xp : 0 };
}

export type BadgeDef = {
  id: string;
  name: string;
  hint: string;
  test: (s: { missions: number; streak: number; byHero: Record<string, number> }) => boolean;
};

export const BADGES: BadgeDef[] = [
  { id: "first", name: "First Workout", hint: "Complete 1 mission", test: (s) => s.missions >= 1 },
  { id: "streak7", name: "7-Day Streak", hint: "Train 7 days in a row", test: (s) => s.streak >= 7 },
  { id: "streak30", name: "30-Day Streak", hint: "Train 30 days in a row", test: (s) => s.streak >= 30 },
  { id: "hundred", name: "100 Workouts", hint: "Complete 100 missions", test: (s) => s.missions >= 100 },
  { id: "strength", name: "Strength Master", hint: "10 missions with Titan Prime", test: (s) => (s.byHero.titan ?? 0) >= 10 },
  { id: "yoga", name: "Yoga Master", hint: "10 missions with Zen Master Aria", test: (s) => (s.byHero.aria ?? 0) >= 10 },
  { id: "cardio", name: "Cardio Beast", hint: "10 missions with Blaze Sentinel", test: (s) => (s.byHero.blaze ?? 0) >= 10 },
  { id: "consistency", name: "Consistency King", hint: "Complete 25 missions", test: (s) => s.missions >= 25 },
];

export const HERO_DURATIONS = [10, 20, 30, 45];
