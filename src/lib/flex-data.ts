import imgYoga from "@/assets/poses/aria-warrior.jpg";
import imgStrength from "@/assets/poses/titan-pushup.jpg";
import imgDance from "@/assets/poses/storm-hip-sway.jpg";
import imgEmom from "@/assets/poses/blaze-burpee.jpg";
import imgGym from "@/assets/poses/titan-squat.jpg";
import blaze from "@/assets/blaze.jpg";
import nova from "@/assets/nova.jpg";
import titan from "@/assets/titan.jpg";
import aria from "@/assets/aria.jpg";
import trainer1 from "@/assets/trainer1.jpg";
import trainer2 from "@/assets/trainer2.jpg";
import trainer3 from "@/assets/trainer3.jpg";

export type Gender = "male" | "female" | "other";

export type FlexUser = {
  name: string;
  gender: Gender;
  joinedAt: string;
};

export const WORKOUTS = [
  {
    id: "yoga",
    img: imgYoga,
    name: "Yoga",
    tag: "Flow & mobility",
    emojiless: "Balance",
    grad: "from-[#ff1e3c]/30 to-[#7a0018]/10",
    burn: 180,
  },
  {
    id: "strength",
    img: imgStrength,
    name: "Body Strength",
    tag: "Bodyweight power",
    emojiless: "Power",
    grad: "from-[#ff1e3c]/40 to-[#2a0008]/10",
    burn: 320,
  },
  {
    id: "dance",
    img: imgDance,
    name: "Dance Fitness",
    tag: "Cardio groove",
    emojiless: "Rhythm",
    grad: "from-[#ff4d6d]/35 to-[#3a0010]/10",
    burn: 380,
  },
  {
    id: "emom",
    img: imgEmom,
    name: "EMOM",
    tag: "Every minute on the minute",
    emojiless: "Intensity",
    grad: "from-[#d90429]/40 to-[#1a0005]/10",
    burn: 420,
  },
  {
    id: "gym",
    img: imgGym,
    name: "Gym Workout",
    tag: "Weights & hypertrophy",
    emojiless: "Muscle",
    grad: "from-[#ff1e3c]/25 to-[#0f0f0f]/10",
    burn: 360,
  },
] as const;

export const DURATIONS = [
  { id: "25", label: "25 Minutes", minutes: 25, price: 350, note: "Quick burn session" },
  { id: "50", label: "50 Minutes", minutes: 50, price: 600, note: "Full body deep work" },
] as const;

export const TRAINERS = [
  {
    id: "prem",
    name: "Prem",
    phone: "7032386889",
    photo: trainer1,
    gender: "male" as const,
    exp: "5 yrs",
    rating: 4.9,
    speciality: "Personal Training · Strength",
    bio: "Certified doorstep trainer. Available to book directly for your session.",
    distance: "1.2 km",
    eta: "10 min",
  },
  {
    id: "arjun",
    name: "Arjun Mehta",
    phone: undefined as string | undefined,
    photo: trainer1,
    gender: "male" as const,
    exp: "7 yrs",
    rating: 4.9,
    speciality: "Body Strength · EMOM",
    bio: "Ex-athlete turned coach. Builds raw strength with zero equipment.",
    distance: "1.8 km",
    eta: "12 min",
  },
  {
    id: "kiara",
    name: "Kiara Sharma",
    phone: undefined as string | undefined,
    photo: trainer2,
    gender: "female" as const,
    exp: "5 yrs",
    rating: 4.8,
    speciality: "Yoga · Dance Fitness",
    bio: "Certified yoga therapist bringing calm, control and serious cardio.",
    distance: "2.4 km",
    eta: "16 min",
  },
  {
    id: "dev",
    name: "Dev Kapoor",
    phone: undefined as string | undefined,
    photo: trainer3,
    gender: "male" as const,
    exp: "9 yrs",
    rating: 5.0,
    speciality: "Gym Workout · Mobility",
    bio: "Strength & conditioning specialist. Obsessed with clean form.",
    distance: "3.1 km",
    eta: "19 min",
  },
];

export const AVATARS = [
  {
    id: "blaze",
    name: "Blaze",
    img: blaze,
    personality: "Relentless hype machine",
    speciality: "HIIT & EMOM",
    energy: 96,
    voice: "Deep · Commanding",
    quote: "Pain is temporary. Skipping today is permanent.",
  },
  {
    id: "nova",
    name: "Nova",
    img: nova,
    personality: "Precise and analytical",
    speciality: "Dance Fitness & Cardio",
    energy: 84,
    voice: "Crisp · Energetic",
    quote: "Move with intention. Every rep is data.",
  },
  {
    id: "titan",
    name: "Titan",
    img: titan,
    personality: "Old-school iron discipline",
    speciality: "Body Strength & Gym",
    energy: 90,
    voice: "Gravel · Powerful",
    quote: "Heavy is a feeling. Lift anyway.",
  },
  {
    id: "aria",
    name: "Aria",
    img: aria,
    personality: "Calm, grounding, patient",
    speciality: "Yoga & Mobility",
    energy: 62,
    voice: "Soft · Warm",
    quote: "Breathe first. Strength follows.",
  },
];

export const EXERCISES = [
  { name: "Standing Warm-Up", cue: "Roll shoulders, open the chest", seconds: 30 },
  { name: "Bodyweight Squats", cue: "Chest tall, knees tracking toes", seconds: 45 },
  { name: "Push-Up Ladder", cue: "Elbows at 45°, ribs locked", seconds: 40 },
  { name: "Reverse Lunges", cue: "Slow down, drive through the heel", seconds: 45 },
  { name: "Plank Hold", cue: "Squeeze glutes, breathe steady", seconds: 40 },
  { name: "Cool Down Stretch", cue: "Long exhale, release the jaw", seconds: 35 },
];

export const TIME_SLOTS = {
  Morning: ["06:00", "07:00", "08:00", "09:00"],
  Afternoon: ["12:00", "13:00", "14:00", "15:00"],
  Evening: ["17:00", "18:00", "19:00", "20:00"],
  Night: ["21:00", "22:00"],
} as const;

export const UNAVAILABLE = ["08:00", "13:00", "19:00", "22:00"];

export const AVATAR_MAP = Object.fromEntries(AVATARS.map((a) => [a.id, a]));
export const TRAINER_MAP = Object.fromEntries(TRAINERS.map((t) => [t.id, t]));
export const WORKOUT_MAP = Object.fromEntries(WORKOUTS.map((w) => [w.id, w]));
