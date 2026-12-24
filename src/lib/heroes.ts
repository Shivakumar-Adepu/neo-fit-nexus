import blaze from "@/assets/hero-blaze.jpg";
import titan from "@/assets/hero-titan.jpg";
import shadow from "@/assets/hero-shadow.jpg";
import nova from "@/assets/hero-nova.jpg";
import aria from "@/assets/hero-aria.jpg";
import storm from "@/assets/hero-storm.jpg";
import { POSE } from "@/lib/poses";
import { CLIP } from "@/lib/clips";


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

export type MuscleGroup =
  | "chest"
  | "shoulders"
  | "arms"
  | "core"
  | "back"
  | "glutes"
  | "quads"
  | "hamstrings"
  | "calves";

export type HeroExercise = {
  name: string;
  cue: string;
  pose: string;
  seconds: number;
  /** Poster/still frame — also the fallback if video cannot play. */
  img: string;
  /** Seamless 5s looping video of the hero performing this exact movement. */
  clip: string;
  /** Clip repeats until the exercise timer ends. */
  loop: boolean;
  /** Short coaching lines spoken in sequence while the movement is demonstrated. */
  script: string[];
  /** Primary muscle groups lit up by the anatomical overlay (strength work). */
  muscles?: MuscleGroup[];
};

export type HeroWorkout = {
  id: string;
  name: string;
  heroId: string;
  intensity: "Low" | "Medium" | "High" | "Extreme";
  burn: number;
  brief: string;
  exercises: HeroExercise[];
};

const HIIT_SET: HeroExercise[] = [
  { name: "Ignition Warm-Up", cue: "Roll shoulders, open the chest", pose: "arms overhead, flames trailing", seconds: 30, img: POSE.blazeWarmup, clip: CLIP.blazeWarmup, loop: true, script: ["Copy me. Arms all the way overhead.", "Open the chest. Breathe in.", "Loosen those shoulders.", "Good. Heat is building."] },
  { name: "Jumping Jacks", cue: "Explode wide, land soft", pose: "mid-air star jump", seconds: 40, img: POSE.blazeJacks, clip: CLIP.blazeJacks, loop: true, script: ["Watch my arms — all the way up.", "Land soft on the balls of your feet.", "Keep the rhythm with me.", "Excellent. Ten more."] },
  { name: "Mountain Climbers", cue: "Hips low, knees fast", pose: "sprinting plank", seconds: 40, img: POSE.blazeClimbers, clip: CLIP.blazeClimbers, loop: true, script: ["Hands under the shoulders like mine.", "Hips low. Drive that knee in.", "Faster. Stay flat.", "Great work. Keep going."] },
  { name: "Burpee Blast", cue: "Chest to floor, jump tall", pose: "launching upward", seconds: 45, img: POSE.blazeBurpee, clip: CLIP.blazeBurpee, loop: true, script: ["Down to the floor with me.", "Chest low, then explode up.", "Reach for the sky on every jump.", "Three more. Don't stop."] },
  { name: "High Knees", cue: "Drive the knees, pump the arms", pose: "sprint in place", seconds: 40, img: POSE.blazeKnees, clip: CLIP.blazeKnees, loop: true, script: ["Knees to waist height — like this.", "Pump the arms. Stay tall.", "Light feet, fast feet.", "Beautiful. Hold the pace."] },
  { name: "Cool Burn Down", cue: "Long exhale, drop the heat", pose: "kneeling, flames fading", seconds: 35, img: POSE.blazeCool, clip: CLIP.blazeCool, loop: true, script: ["Down to one knee with me.", "Long exhale. Let the heat drop.", "Shoulders soft. Jaw loose.", "Outstanding work today."] },
];

const STRENGTH_SET: HeroExercise[] = [
  { name: "Iron Warm-Up", cue: "Wake the shoulders and hips", pose: "rotating armored torso", seconds: 30, img: POSE.titanWarmup, clip: CLIP.titanWarmup, loop: true, script: ["Stand tall. Feet under the hips.", "Circle the arms like mine.", "Rotate through the torso.", "Steel is warming."], muscles: ["shoulders", "back"] as MuscleGroup[] },
  { name: "Push-Up Ladder", cue: "Elbows 45°, ribs locked", pose: "bottom of a push-up", seconds: 45, img: POSE.titanPushup, clip: CLIP.titanPushup, loop: true, script: ["Hands under the chest, like this.", "Lower yourself slowly.", "Elbows at forty-five. Ribs locked.", "Press. Excellent."], muscles: ["chest", "shoulders", "arms", "core"] as MuscleGroup[] },
  { name: "Bodyweight Squats", cue: "Chest tall, knees track toes", pose: "deep squat hold", seconds: 45, img: POSE.titanSquat, clip: CLIP.titanSquat, loop: true, script: ["Feet shoulder width. Watch my knees.", "Sit back and down. Chest tall.", "Drive through the heels.", "Strong. Keep the spine long."], muscles: ["quads", "glutes", "core"] as MuscleGroup[] },
  { name: "Reverse Lunges", cue: "Slow down, drive the heel", pose: "deep lunge, fist clenched", seconds: 45, img: POSE.titanLunge, clip: CLIP.titanLunge, loop: true, script: ["Step back — control the descent.", "Back knee toward the floor.", "Torso upright like mine.", "Switch sides. Good."], muscles: ["quads", "glutes", "hamstrings"] as MuscleGroup[] },
  { name: "Plank Hold", cue: "Squeeze glutes, breathe steady", pose: "rigid plank, core glowing", seconds: 45, img: POSE.titanPlank, clip: CLIP.titanPlank, loop: true, script: ["Forearms down. Body in one line.", "Squeeze the glutes. Brace the core.", "Keep your back straight.", "Breathe. Hold with me."], muscles: ["core", "shoulders", "glutes"] as MuscleGroup[] },
  { name: "Steel Cooldown", cue: "Shake it out, breathe deep", pose: "standing, armor cooling", seconds: 30, img: POSE.titanCool, clip: CLIP.titanCool, loop: true, script: ["Shake out the arms.", "Deep breath in. Slow breath out.", "Roll the shoulders back.", "Discipline delivered."], muscles: ["shoulders", "back"] as MuscleGroup[] },
];

const AGILITY_SET: HeroExercise[] = [
  { name: "Phantom Warm-Up", cue: "Bounce on the balls of your feet", pose: "crouched, ready", seconds: 30, img: POSE.shadowWarmup, clip: CLIP.shadowWarmup, loop: true, script: ["Light bounce. Stay on the toes.", "Knees soft like mine.", "Hands ready in front.", "Good. Stay quiet."] },
  { name: "Lateral Skaters", cue: "Push wide, land quiet", pose: "mid lateral leap", seconds: 40, img: POSE.shadowSkater, clip: CLIP.shadowSkater, loop: true, script: ["Push wide to the side.", "Land soft — no sound.", "Swing the arms across.", "Smooth. Keep flowing."] },
  { name: "Fast Feet Shuffle", cue: "Stay low, stay silent", pose: "blurred footwork", seconds: 35, img: POSE.shadowFeet, clip: CLIP.shadowFeet, loop: true, script: ["Drop your hips. Stay low.", "Feet fast. Chest up.", "Hands guarding like mine.", "Sharp. Hold it."] },
  { name: "Plank Shoulder Taps", cue: "Hips still, tap light", pose: "plank, one hand raised", seconds: 40, img: POSE.shadowTap, clip: CLIP.shadowTap, loop: true, script: ["High plank. Feet a little wider.", "Tap the opposite shoulder.", "Do not let the hips rock.", "Precise. Keep going."] },
  { name: "Sprawl Drops", cue: "Down fast, up faster", pose: "sprawling to the floor", seconds: 40, img: POSE.shadowSprawl, clip: CLIP.shadowSprawl, loop: true, script: ["Hands down, legs back — fast.", "Snap them in and stand.", "Explode up with me.", "Faster. Cleaner. Again."] },
  { name: "Shadow Stretch", cue: "Unwind the spine", pose: "seated fold, smoke settling", seconds: 35, img: POSE.shadowStretch, clip: CLIP.shadowStretch, loop: true, script: ["Sit down. Legs long.", "Fold forward slowly.", "Let the neck go heavy.", "Breathe. Well executed."] },
];

const FLOW_SET: HeroExercise[] = [
  { name: "Seated Breath", cue: "Four in, six out", pose: "lotus float, mandala glowing", seconds: 40, img: POSE.ariaBreath, clip: CLIP.ariaBreath, loop: true, script: ["Sit tall, legs crossed like mine.", "Breathe in for four.", "Now breathe out for six.", "Beautiful. Settle here."] },
  { name: "Cat / Cow Flow", cue: "Move with the breath", pose: "arched on all fours", seconds: 40, img: POSE.ariaCatCow, clip: CLIP.ariaCatCow, loop: true, script: ["Onto all fours with me.", "Inhale, arch and open the chest.", "Exhale, round the spine.", "Move with the breath."] },
  { name: "Warrior Pose", cue: "Front knee stacked, gaze forward", pose: "warrior II, robes flowing", seconds: 45, img: POSE.ariaWarrior, clip: CLIP.ariaWarrior, loop: true, script: ["Wide stance. Arms out like mine.", "Bend the front knee over the ankle.", "Keep your back straight. Gaze forward.", "Strong and steady. Hold."] },
  { name: "Downward Dog", cue: "Long spine, heels heavy", pose: "downward dog, aura trailing", seconds: 40, img: POSE.ariaDog, clip: CLIP.ariaDog, loop: true, script: ["Hips up and back.", "Long spine — press the floor away.", "Let the heels sink.", "Excellent. Keep breathing."] },
  { name: "Deep Forward Fold", cue: "Release the neck", pose: "standing fold", seconds: 40, img: POSE.ariaFold, clip: CLIP.ariaFold, loop: true, script: ["Stand and fold over the legs.", "Soft knees. Heavy head.", "Release the neck completely.", "Lovely. One more breath."] },
  { name: "Savasana Reset", cue: "Nothing to do. Just be.", pose: "floating, eyes closed", seconds: 45, img: POSE.ariaSavasana, clip: CLIP.ariaSavasana, loop: true, script: ["Lie down. Palms facing up.", "Close the eyes.", "Nothing to do. Just be.", "Thank you for practising with me."] },
];

const ENDURANCE_SET: HeroExercise[] = [
  { name: "Guardian Warm-Up", cue: "Circle the arms, open the hips", pose: "shield raised", seconds: 30, img: POSE.novaWarmup, clip: CLIP.novaWarmup, loop: true, script: ["Feet apart. Arms wide like mine.", "Big slow circles.", "Open through the hips.", "Systems warm. Let's move."] },
  { name: "Squat Pulses", cue: "Stay low, keep tension", pose: "half-squat hold", seconds: 45, img: POSE.novaPulse, clip: CLIP.novaPulse, loop: true, script: ["Drop into a half squat with me.", "Small pulses. Stay low.", "Hands at the chest. Chest proud.", "Keep the tension. Excellent."] },
  { name: "Glute Bridges", cue: "Drive through the heels", pose: "bridge, core lit", seconds: 45, img: POSE.novaBridge, clip: CLIP.novaBridge, loop: true, script: ["On your back. Feet planted.", "Drive the hips up like mine.", "Squeeze at the top. Two seconds.", "Lower slowly. Again."] },
  { name: "Step-Through Lunges", cue: "Controlled, no wobble", pose: "mid step-through", seconds: 45, img: POSE.novaLunge, clip: CLIP.novaLunge, loop: true, script: ["Step forward, knee at ninety.", "Torso upright. No wobble.", "Push back through the front heel.", "Controlled. Perfect."] },
  { name: "Wall Sit Hold", cue: "Thighs parallel, breathe", pose: "wall sit, shield planted", seconds: 45, img: POSE.novaWall, clip: CLIP.novaWall, loop: true, script: ["Back flat to the wall.", "Slide down — thighs parallel.", "Keep breathing. Do not hold your breath.", "Fifteen seconds. Stay with me."] },
  { name: "Guardian Cooldown", cue: "Slow the heart rate", pose: "kneeling, shield down", seconds: 30, img: POSE.novaCool, clip: CLIP.novaCool, loop: true, script: ["Kneel down with me.", "Slow the breathing.", "Roll the shoulders back.", "Endurance earned."] },
];

const RHYTHM_SET: HeroExercise[] = [
  { name: "Beat Warm-Up", cue: "Bounce, roll, loosen up", pose: "arms up, sparks flying", seconds: 30, img: POSE.stormWarmup, clip: CLIP.stormWarmup, loop: true, script: ["Bounce with the beat.", "Arms up. Loosen those shoulders.", "Feel the current.", "Yes! Now we ride."] },
  { name: "Step Touch Combo", cue: "Find the beat", pose: "side step, wings flared", seconds: 40, img: POSE.stormStep, clip: CLIP.stormStep, loop: true, script: ["Step right, touch. Step left, touch.", "Arms out wide like mine.", "Find the beat with me.", "That's it. Bigger."] },
  { name: "Grapevine Groove", cue: "Cross, step, hips loose", pose: "spinning grapevine", seconds: 40, img: POSE.stormGrape, clip: CLIP.stormGrape, loop: true, script: ["Cross behind, step, together.", "Let the hips move.", "Follow my feet.", "Gorgeous. Keep it going."] },
  { name: "Jumping Jack Pulse", cue: "Big arms, big energy", pose: "airborne star jump", seconds: 40, img: POSE.stormJack, clip: CLIP.stormJack, loop: true, script: ["Jump wide. Arms overhead.", "Big energy — give me everything.", "Land light and go again.", "Electric! Three more."] },
  { name: "Hip Sway Drop", cue: "Sink into the rhythm", pose: "low body roll", seconds: 40, img: POSE.stormSway, clip: CLIP.stormSway, loop: true, script: ["Sink down. Bend the knees.", "Sway the hips side to side.", "Roll it through the body.", "So good. Own it."] },
  { name: "Storm Cooldown", cue: "Sway it out, breathe", pose: "wings folding, calm", seconds: 35, img: POSE.stormCool, clip: CLIP.stormCool, loop: true, script: ["Sway it out. Slow it down.", "Cross the arms and breathe.", "Let the current settle.", "Beautiful work, Hero."] },
];


const BED_SET: HeroExercise[] = [
  { name: "Bed Activation", cue: "Wake the body without standing up", pose: "seated stretch on the bed", seconds: 30, img: POSE.novaWarmup, clip: CLIP.novaWarmup, loop: true, script: ["Stay in bed. Sit tall with me.", "Big slow arm circles.", "Open through the hips.", "Systems online."] },
  { name: "Glute Bridges", cue: "Drive through the heels", pose: "bridge on the mattress", seconds: 40, img: POSE.novaBridge, clip: CLIP.novaBridge, loop: true, script: ["On your back. Feet planted.", "Drive the hips up like mine.", "Squeeze at the top. Two seconds.", "Lower slowly. Again."], muscles: ["glutes", "hamstrings", "core"] as MuscleGroup[] },
  { name: "Bicycle Kicks", cue: "Elbow to opposite knee, slow and controlled", pose: "bicycle crunch on the bed", seconds: 40, img: POSE.novaBicycle, clip: CLIP.novaBicycle, loop: true, script: ["Lie back. Hands light behind the head.", "Knee in, opposite elbow across.", "Extend the other leg long.", "Slow and controlled. Keep cycling."], muscles: ["core", "quads"] as MuscleGroup[] },
  { name: "Stomach Crunches", cue: "Curl the ribs down, chin off the chest", pose: "crunch on the mattress", seconds: 40, img: POSE.novaCrunch, clip: CLIP.novaCrunch, loop: true, script: ["Knees bent, feet on the bed.", "Curl the shoulders up — ribs to hips.", "Do not pull on the neck.", "Lower with control. Again."], muscles: ["core"] as MuscleGroup[] },
  { name: "Bed Wall Press", cue: "Press the feet, squeeze the legs", pose: "supine leg press hold", seconds: 35, img: POSE.novaWall, clip: CLIP.novaWall, loop: true, script: ["Press the feet into the mattress.", "Squeeze the thighs.", "Keep breathing steadily.", "Hold with me."], muscles: ["quads", "glutes"] as MuscleGroup[] },
  { name: "Bed Cooldown", cue: "Slow the breath, soften everything", pose: "reclined recovery", seconds: 30, img: POSE.novaCool, clip: CLIP.novaCool, loop: true, script: ["Lie back and settle.", "Slow the breathing right down.", "Roll the shoulders back.", "Beautifully done."] },
];

/** Morning Ritual — short 25–30s demonstration cycles for a 10 minute start. */
const MORNING_SET: HeroExercise[] = [
  { name: "Sunrise Breath", cue: "Four in, six out", pose: "seated, first light", seconds: 25, img: POSE.ariaBreath, clip: CLIP.ariaBreath, loop: true, script: ["Sit tall. Eyes soft.", "Breathe in for four.", "Out for six.", "Good morning, Hero."] },
  { name: "Cat / Cow Wake-Up", cue: "Move with the breath", pose: "all fours, spine waving", seconds: 30, img: POSE.ariaCatCow, clip: CLIP.ariaCatCow, loop: true, script: ["Onto all fours with me.", "Inhale, open the chest.", "Exhale, round the spine.", "Wake the whole back."] },
  { name: "Morning Fold", cue: "Soft knees, heavy head", pose: "standing forward fold", seconds: 25, img: POSE.ariaFold, clip: CLIP.ariaFold, loop: true, script: ["Stand and fold over the legs.", "Let the head hang heavy.", "Release the neck.", "One more breath."] },
  { name: "Downward Dog", cue: "Long spine, heels heavy", pose: "downward dog at dawn", seconds: 30, img: POSE.ariaDog, clip: CLIP.ariaDog, loop: true, script: ["Hips up and back.", "Press the floor away.", "Let the heels sink.", "Lovely."] },
  { name: "Warrior Rise", cue: "Front knee stacked, gaze forward", pose: "warrior II, sunrise glow", seconds: 30, img: POSE.ariaWarrior, clip: CLIP.ariaWarrior, loop: true, script: ["Wide stance. Arms out.", "Bend the front knee.", "Gaze past your fingertips.", "Strong start to the day."] },
  { name: "Ready Reset", cue: "Stand tall, set the intention", pose: "standing calm", seconds: 25, img: POSE.ariaSavasana, clip: CLIP.ariaSavasana, loop: true, script: ["Stand or lie tall.", "One long breath in.", "Set your intention for today.", "Your morning ritual is complete."] },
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
  w("bed", "Bed Training", "nova", "Low", 170, "Low-impact activation without leaving bed — bridges, bicycles and crunches.", BED_SET),
  w("morning-ritual", "Morning Ritual", "aria", "Low", 90, "A fixed 10 minute wake-up flow with short demonstration cycles.", MORNING_SET),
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
  { id: "consistency", name: "Consistency Champ", hint: "Complete 25 missions", test: (s) => s.missions >= 25 },
];

export const HERO_DURATIONS = [10, 25, 35, 50];

/** Modes with a locked, non-negotiable duration (minutes). */
export const FIXED_DURATION: Record<string, number> = {
  "morning-ritual": 10,
};

export function durationsFor(workoutId: string): number[] {
  const fixed = FIXED_DURATION[workoutId];
  return fixed ? [fixed] : HERO_DURATIONS;
}

/* ---------------- Hero-driven exercise plans ---------------- */

/** Every hero owns their own discipline set — picking a hero picks their workout. */
export const HERO_SET: Record<string, HeroExercise[]> = {
  blaze: HIIT_SET,
  titan: STRENGTH_SET,
  shadow: AGILITY_SET,
  nova: ENDURANCE_SET,
  aria: FLOW_SET,
  storm: RHYTHM_SET,
};

/** Every exercise runs for exactly 30 seconds. */
export const EXERCISE_SECONDS = 30;

/**
 * The exercises actually performed: always the selected hero's own moves, so
 * choosing Aria gives yoga, Storm gives dance, Titan gives strength — whatever
 * category card was tapped first. Bed / Morning modes keep their special sets
 * when their native hero is selected.
 */
export function exercisesFor(workoutId: string, heroId: string): HeroExercise[] {
  const base =
    workoutId === "bed" && heroId === "nova"
      ? BED_SET
      : workoutId === "morning-ritual" && heroId === "aria"
        ? MORNING_SET
        : (HERO_SET[heroId] ?? WORKOUT_INDEX[workoutId]?.exercises ?? HIIT_SET);
  return base.map((e) => ({ ...e, seconds: EXERCISE_SECONDS }));
}

/** Repeat the hero's set in rounds until it fills the chosen duration. */
export function missionPlan(workoutId: string, heroId: string, mins: number): HeroExercise[] {
  const base = exercisesFor(workoutId, heroId);
  const rounds = Math.max(
    1,
    Math.round((mins * 60) / (base.length * EXERCISE_SECONDS)),
  );
  return Array.from({ length: rounds }, () => base).flat();
}

