import { motion } from "motion/react";
import type { MuscleGroup } from "@/lib/heroes";

/**
 * Anatomical vector overlay for strength work: a simplified front-facing body
 * map where the muscles targeted by the current exercise pulse in crimson,
 * in time with the demonstration loop.
 */

const LABELS: Record<MuscleGroup, string> = {
  chest: "Chest",
  shoulders: "Shoulders",
  arms: "Arms",
  core: "Core",
  back: "Back",
  glutes: "Glutes",
  quads: "Quads",
  hamstrings: "Hamstrings",
  calves: "Calves",
};

/** Simplified muscle shapes on a 100 x 200 body canvas. */
const SHAPES: Record<MuscleGroup, string[]> = {
  shoulders: ["M28 46 q-9 3 -10 14 q10 3 15 -3 z", "M72 46 q9 3 10 14 q-10 3 -15 -3 z"],
  chest: ["M35 50 q15 -6 30 0 l-2 16 q-13 6 -26 0 z"],
  arms: ["M20 62 q-5 14 -3 28 l8 2 q2 -16 5 -28 z", "M80 62 q5 14 3 28 l-8 2 q-2 -16 -5 -28 z"],
  core: ["M39 70 h22 l-2 30 q-9 4 -18 0 z"],
  back: ["M32 52 q18 -4 36 0 l-3 22 q-15 5 -30 0 z"],
  glutes: ["M36 100 q14 -5 28 0 l-2 16 q-12 5 -24 0 z"],
  quads: ["M38 116 q8 -3 10 0 l-2 34 h-10 z", "M62 116 q-8 -3 -10 0 l2 34 h10 z"],
  hamstrings: ["M38 120 q8 -2 10 0 l-3 30 h-8 z", "M62 120 q-8 -2 -10 0 l3 30 h8 z"],
  calves: ["M40 154 q6 -2 8 0 l-2 24 h-7 z", "M60 154 q-6 -2 -8 0 l2 24 h7 z"],
};

const BODY =
  "M50 8 a9 9 0 1 1 0 18 a9 9 0 1 1 0 -18 M50 26 q16 2 22 18 q6 14 8 32 l-9 3 q-2 -14 -6 -22 l-1 24 q3 24 2 38 q-1 26 -4 42 h-10 q-2 -26 -2 -44 q0 18 -2 44 h-10 q-3 -16 -4 -42 q-1 -14 2 -38 l-1 -24 q-4 8 -6 22 l-9 -3 q2 -18 8 -32 q6 -16 22 -18 z";

export function MuscleOverlay({
  muscles,
  reduced,
}: {
  muscles: MuscleGroup[];
  reduced: boolean;
}) {
  if (muscles.length === 0) return null;

  return (
    <div className="pointer-events-none absolute top-1/2 right-4 z-20 w-24 -translate-y-1/2">
      <div className="glass-strong rounded-3xl px-2 py-3">
        <p className="mb-1 text-center text-[8px] font-bold tracking-[0.2em] text-crimson uppercase">
          Target
        </p>
        <svg viewBox="0 0 100 200" className="w-full" role="img" aria-label={`Targeted muscles: ${muscles.map((m) => LABELS[m]).join(", ")}`}>
          <path d={BODY} fill="oklch(0.25 0 0 / 0.75)" stroke="oklch(1 0 0 / 0.18)" strokeWidth="1.2" />
          {muscles.flatMap((m) =>
            SHAPES[m].map((d, i) => (
              <motion.path
                key={`${m}-${i}`}
                d={d}
                fill="var(--crimson)"
                initial={{ opacity: reduced ? 0.7 : 0.35 }}
                animate={reduced ? { opacity: 0.7 } : { opacity: [0.35, 0.95, 0.35] }}
                transition={reduced ? undefined : { duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
              />
            )),
          )}
        </svg>
        <p className="mt-1 text-center text-[9px] leading-tight text-muted-foreground">
          {muscles.map((m) => LABELS[m]).join(" · ")}
        </p>
      </div>
    </div>
  );
}
