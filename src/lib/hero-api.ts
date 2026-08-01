import {
  HERO_MAP,
  HERO_WORKOUTS,
  type Hero,
  type HeroExercise,
  type HeroWorkout,
} from "@/lib/heroes";
import { CLIP_LOOP_SECONDS, CLIP_TRANSITION_SECONDS } from "@/lib/clips";

const DIFFICULTY: Record<HeroWorkout["intensity"], string> = {
  Low: "beginner",
  Medium: "intermediate",
  High: "advanced",
  Extreme: "elite",
};

export function heroSummary(h: Hero) {
  return {
    id: h.id,
    name: h.name,
    title: h.title,
    element: h.element,
    specialty: h.specialty,
    personality: h.personality,
    voice: h.voice,
    power: h.power,
    accent: h.accent,
    portrait: h.img,
    intro: h.intro,
    motivation: h.motivation,
  };
}

export function workoutSummary(w: HeroWorkout) {
  return {
    id: w.id,
    type: w.id,
    name: w.name,
    heroId: w.heroId,
    intensity: w.intensity,
    difficulty: DIFFICULTY[w.intensity],
    burn: w.burn,
    brief: w.brief,
    exerciseCount: w.exercises.length,
  };
}

export function exercisePayload(e: HeroExercise, w: HeroWorkout) {
  return {
    name: e.name,
    cue: e.cue,
    pose: e.pose,
    animationUrl: e.clip,
    videoUrl: e.clip,
    thumbnail: e.img,
    voiceScript: e.script,
    targetMuscles: e.muscles ?? [],
    durationSeconds: e.seconds,
    loop: e.loop,
    loopDuration: CLIP_LOOP_SECONDS,
    transitionDuration: CLIP_TRANSITION_SECONDS,
    difficulty: DIFFICULTY[w.intensity],
  };
}

export function workoutsForHero(heroId: string) {
  return HERO_WORKOUTS.filter((w) => w.heroId === heroId);
}

export function findHero(heroId: string): Hero | undefined {
  return HERO_MAP[heroId];
}
