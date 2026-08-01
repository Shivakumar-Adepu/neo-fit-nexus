import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { motion } from "motion/react";
import { useEffect } from "react";
import { Dumbbell } from "lucide-react";
import { getSession } from "@/lib/auth";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Flex — Flex Your Way To Fitness" },
      {
        name: "description",
        content:
          "Flex is a premium fitness app: certified doorstep trainers and AI-guided workouts, built for your phone.",
      },
      { property: "og:title", content: "Flex — Flex Your Way To Fitness" },
      {
        property: "og:description",
        content: "Doorstep trainers and AI coaches. Book in seconds, train anywhere.",
      },
    ],
  }),
  component: Splash,
});

function Splash() {
  const navigate = useNavigate();

  useEffect(() => {
    const t = setTimeout(() => {
      const s = getSession();
      if (!s) navigate({ to: "/welcome" });
      else navigate({ to: s.role === "trainer" ? "/trainer/dashboard" : "/home" });
    }, 2200);
    return () => clearTimeout(t);
  }, [navigate]);

  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden px-8 text-center">
      <motion.div
        className="absolute size-[26rem] rounded-full border border-primary/25"
        animate={{ scale: [0.85, 1.15, 0.85], opacity: [0.15, 0.5, 0.15] }}
        transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute size-64 rounded-full bg-primary/25 blur-3xl"
        animate={{ scale: [1, 1.25, 1] }}
        transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
      />

      <motion.div
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 180, damping: 16 }}
        className="relative"
      >
        <div className="animate-glowpulse grid size-28 place-items-center rounded-[2rem] grad-red">
          <Dumbbell className="size-14 text-primary-foreground" strokeWidth={2.4} />
        </div>
      </motion.div>

      <motion.h1
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.25 }}
        className="relative mt-8 font-display text-6xl tracking-widest uppercase text-grad"
      >
        Flex
      </motion.h1>

      <motion.p
        initial={{ y: 16, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.45 }}
        className="relative mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground"
      >
        Are you ready to flex your way to health and fitness?
      </motion.p>

      <div className="relative mt-12 h-1 w-40 overflow-hidden rounded-full bg-white/10">
        <motion.div
          className="grad-red h-full w-1/3 rounded-full"
          animate={{ x: ["-120%", "320%"] }}
          transition={{ duration: 1.3, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>
    </main>
  );
}
