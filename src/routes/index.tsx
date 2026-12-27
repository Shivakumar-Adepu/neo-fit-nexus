import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { motion } from "motion/react";
import genkiBg from "@/assets/genki-splash-bg.jpg";
import { getSession } from "@/lib/auth";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Genki — Japanese for health, energy, and good spirits." },
      {
        name: "description",
        content:
          "Genki brings certified doorstep trainers and AI-guided workouts to your phone. Japanese for health, energy, and good spirits.",
      },
      { property: "og:title", content: "Genki — Health, Energy & Good Spirits" },
      {
        property: "og:description",
        content: "Doorstep trainers and AI coaches. Book in seconds, train anywhere.",
      },
    ],
  }),
  component: GenkiLanding,
});

function GenkiLanding() {
  const navigate = useNavigate();

  function handleStart() {
    const s = getSession();
    if (!s) navigate({ to: "/welcome" });
    else navigate({ to: s.role === "trainer" ? "/trainer/dashboard" : "/home" });
  }

  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-between overflow-hidden bg-[#0b0c10] px-7 text-center">
      {/* Full-bleed warm bronze silhouette background */}
      <img
        src={genkiBg}
        alt=""
        aria-hidden
        className="pointer-events-none absolute inset-0 size-full object-cover object-center select-none"
      />

      {/* Subtle vignette so foreground typography stays razor sharp */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(11,12,16,0.42)_0%,transparent_62%)]"
      />

      {/* Top spacer so title sits right in the open center band */}
      <div className="h-12 shrink-0" />

      {/* Centered Genki wordmark & subtitle */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 flex flex-col items-center"
      >
        <h1 className="font-sans text-[3.75rem] leading-none font-extrabold tracking-tight text-white uppercase drop-shadow-[0_6px_28px_rgba(0,0,0,0.65)]">
          GENKI
        </h1>
        <p className="mt-3 max-w-[16rem] text-[1.05rem] leading-snug font-medium text-white/90 drop-shadow-[0_2px_12px_rgba(0,0,0,0.75)]">
          Japanese for health, energy, and good spirits.
        </p>
      </motion.div>

      {/* Bottom glowing coral-to-orange Get Started pill button */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.18, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full pb-10"
      >
        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          whileHover={{ scale: 1.015 }}
          transition={{ type: "spring", stiffness: 420, damping: 24 }}
          onClick={handleStart}
          className="tap h-14 w-full rounded-full text-[1.05rem] font-semibold tracking-wide text-white shadow-[0_12px_36px_-6px_rgba(255,112,67,0.65)] focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:outline-none"
          style={{
            background: "linear-gradient(90deg, #ff5349 0%, #ff823a 55%, #ffa246 100%)",
          }}
        >
          Get Started
        </motion.button>
      </motion.div>
    </main>
  );
}
