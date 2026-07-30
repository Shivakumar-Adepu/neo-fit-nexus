import { createFileRoute } from "@tanstack/react-router";
import {
  exercisePayload,
  findHero,
  heroSummary,
  workoutSummary,
  workoutsForHero,
} from "@/lib/hero-api";

const notFound = (what: string) => Response.json({ error: `${what} not found` }, { status: 404 });

/**
 * Read-only superhero media catalogue.
 *   GET /api/public/heroes/{heroId}
 *   GET /api/public/heroes/{heroId}/workouts
 *   GET /api/public/heroes/{heroId}/workouts/{workoutType}
 *   GET /api/public/heroes/{heroId}/workouts/{workoutType}/exercises
 */
export const Route = createFileRoute("/api/public/heroes/$")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const parts = (params._splat ?? "").split("/").filter(Boolean);
        const [heroId, section, workoutType, tail] = parts;

        const hero = heroId ? findHero(heroId) : undefined;
        if (!hero) return notFound("hero");

        const workouts = workoutsForHero(hero.id);

        if (parts.length === 1) {
          return Response.json({
            hero: heroSummary(hero),
            workouts: workouts.map(workoutSummary),
          });
        }

        if (section !== "workouts") return notFound("resource");

        if (parts.length === 2) {
          return Response.json({ heroId: hero.id, workouts: workouts.map(workoutSummary) });
        }

        const workout = workouts.find((w) => w.id === workoutType);
        if (!workout) return notFound("workout");

        if (parts.length === 3) {
          return Response.json({
            ...workoutSummary(workout),
            exercises: workout.exercises.map((e) => exercisePayload(e, workout)),
          });
        }

        if (parts.length === 4 && tail === "exercises") {
          return Response.json({
            heroId: hero.id,
            workoutType: workout.id,
            exercises: workout.exercises.map((e) => exercisePayload(e, workout)),
          });
        }

        return notFound("resource");
      },
    },
  },
});
