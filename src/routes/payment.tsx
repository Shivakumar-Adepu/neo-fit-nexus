import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { Check, Navigation, ShieldCheck } from "lucide-react";
import { FlexButton, GlassCard } from "@/components/flex/ui";
import { addBooking, inr } from "@/lib/flex-store";
import type { Draft } from "./doorstep";
import { TRAINER_MAP, WORKOUT_MAP } from "@/lib/flex-data";

export const Route = createFileRoute("/payment")({
  head: () => ({
    meta: [
      { title: "Payment Confirmed — Flex" },
      {
        name: "description",
        content: "Your Flex doorstep training session is confirmed and your trainer is on the way.",
      },
      { property: "og:title", content: "Payment Confirmed — Flex" },
      { property: "og:description", content: "Booking confirmed. Track your Flex trainer live." },
    ],
  }),
  component: Payment,
});

const CONFETTI = Array.from({ length: 26 }, (_, i) => i);

function Payment() {
  const navigate = useNavigate();
  const [draft, setDraft] = useState<Draft | null>(null);

  useEffect(() => {
    const raw = window.sessionStorage.getItem("flex.draft");
    if (!raw) {
      navigate({ to: "/home" });
      return;
    }
    const d = JSON.parse(raw) as Draft;
    setDraft(d);
    addBooking({
      ...d,
      id: `flx-${Date.now()}`,
      status: "Upcoming",
      createdAt: new Date().toISOString(),
    });
  }, [navigate]);

  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden px-6 text-center">
      {CONFETTI.map((i) => (
        <motion.span
          key={i}
          initial={{ y: -60, opacity: 0 }}
          animate={{ y: 700, opacity: [0, 1, 1, 0], rotate: 360 * (i % 3 ? 1 : -1) }}
          transition={{ duration: 2.6 + (i % 5) * 0.3, delay: i * 0.05, ease: "easeIn" }}
          className="pointer-events-none absolute top-0 size-2 rounded-sm"
          style={{
            left: `${(i * 37) % 100}%`,
            background: i % 3 === 0 ? "#FF1E3C" : i % 3 === 1 ? "#ffffff" : "#D90429",
          }}
        />
      ))}

      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 220, damping: 14 }}
        className="grid size-28 place-items-center rounded-full bg-success/15"
      >
        <motion.span
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.25, type: "spring", stiffness: 260 }}
          className="grid size-20 place-items-center rounded-full bg-success/25"
        >
          <Check className="size-11 text-success" strokeWidth={3} />
        </motion.span>
      </motion.div>

      <motion.h1
        initial={{ y: 16, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="mt-7 font-display text-4xl uppercase"
      >
        Booking Completed
      </motion.h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Payment received. Your session is locked in.
      </p>

      {draft && (
        <GlassCard
          initial={{ y: 24, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mt-7 w-full text-left"
        >
          <div className="flex items-center justify-between">
            <div className="min-w-0">
              <p className="font-display text-xl uppercase">
                {WORKOUT_MAP[draft.workoutId]?.name}
              </p>
              <p className="text-sm text-muted-foreground">
                {TRAINER_MAP[draft.trainerId]?.name} · {draft.date} · {draft.time}
              </p>
            </div>
            <p className="font-display text-2xl text-grad">{inr(draft.total)}</p>
          </div>
          <p className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
            <ShieldCheck className="size-4 text-success" /> Secured payment · Refundable up to
            2 hours before
          </p>
        </GlassCard>
      )}

      <div className="mt-8 w-full space-y-3">
        <FlexButton className="animate-glowpulse" onClick={() => navigate({ to: "/matching" })}>
          <Navigation className="size-4" /> Track Trainer
        </FlexButton>
        <FlexButton variant="ghost" onClick={() => navigate({ to: "/bookings" })}>
          View my bookings
        </FlexButton>
      </div>
    </main>
  );
}
