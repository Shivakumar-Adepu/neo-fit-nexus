import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { Check, MapPin, Phone, Star } from "lucide-react";
import { Chip, FlexButton, GlassCard } from "@/components/flex/ui";
import { TRAINERS, TRAINER_MAP } from "@/lib/flex-data";
import type { Draft } from "./doorstep";

export const Route = createFileRoute("/matching")({
  head: () => ({
    meta: [
      { title: "Matching a Trainer — Flex" },
      {
        name: "description",
        content: "Flex is scanning nearby certified trainers and matching the best fit for you.",
      },
      { property: "og:title", content: "Matching a Trainer — Flex" },
      { property: "og:description", content: "Live trainer matching with radar tracking." },
    ],
  }),
  component: Matching,
});

function Matching() {
  const navigate = useNavigate();
  const [found, setFound] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [trainer, setTrainer] = useState(TRAINERS[0]);

  useEffect(() => {
    const raw = window.sessionStorage.getItem("flex.draft");
    if (raw) {
      const d = JSON.parse(raw) as Draft;
      setTrainer(TRAINER_MAP[d.trainerId] ?? TRAINERS[0]);
    }
  }, []);

  useEffect(() => {
    if (found) return;
    const t = setTimeout(() => setFound(true), 2800);
    return () => clearTimeout(t);
  }, [found]);

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-6 pb-10 text-center">
      <div className="relative grid size-72 place-items-center">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="absolute rounded-full border border-primary/40"
            initial={{ width: 80, height: 80, opacity: 0.7 }}
            animate={{ width: 288, height: 288, opacity: 0 }}
            transition={{ duration: 2.4, repeat: Infinity, delay: i * 0.8, ease: "easeOut" }}
          />
        ))}
        <motion.span
          className="absolute size-72 rounded-full"
          style={{
            background:
              "conic-gradient(from 0deg, transparent 0deg, rgba(255,30,60,0.35) 40deg, transparent 90deg)",
          }}
          animate={{ rotate: 360 }}
          transition={{ duration: 2.2, repeat: Infinity, ease: "linear" }}
        />
        <div className="animate-glowpulse relative grid size-20 place-items-center rounded-full grad-red">
          <MapPin className="size-9 text-primary-foreground" />
        </div>
      </div>

      <AnimatePresence mode="wait">
        {!found ? (
          <motion.div key="searching" exit={{ opacity: 0, y: -10 }} className="mt-8">
            <h1 className="font-display text-3xl uppercase">Searching...</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Scanning certified trainers within 5 km of your address.
            </p>
          </motion.div>
        ) : (
          <motion.div
            key="found"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 140, damping: 18 }}
            className="mt-8 w-full"
          >
            <p className="mb-3 text-xs font-bold tracking-[0.2em] text-crimson uppercase">
              Nearby trainer found
            </p>
            <GlassCard glow className="text-left">
              <div className="flex items-center gap-3">
                <img
                  src={trainer.photo}
                  alt={trainer.name}
                  loading="lazy"
                  width={512}
                  height={512}
                  className="size-16 shrink-0 rounded-2xl object-cover"
                />
                <div className="min-w-0 flex-1">
                  <h2 className="truncate font-display text-xl uppercase">{trainer.name}</h2>
                  <p className="flex items-center gap-1 text-sm text-muted-foreground">
                    <Star className="size-3.5 fill-crimson text-crimson" /> {trainer.rating} ·{" "}
                    {trainer.exp}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="font-display text-lg">{trainer.eta}</p>
                  <p className="text-[10px] tracking-widest text-muted-foreground uppercase">
                    {trainer.distance}
                  </p>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <Chip tone="red">{trainer.speciality}</Chip>
                <Chip>Verified</Chip>
              </div>
            </GlassCard>

            {accepted ? (
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="mt-6"
              >
                <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-success/15 px-4 py-2 text-sm font-bold text-success">
                  <Check className="size-4" /> Trainer accepted · on the way
                </p>
                <FlexButton onClick={() => navigate({ to: "/bookings" })}>
                  Go to my bookings
                </FlexButton>
              </motion.div>
            ) : (
              <div className="mt-6 space-y-3">
                <FlexButton className="animate-glowpulse" onClick={() => setAccepted(true)}>
                  <Check className="size-4" /> Accept Trainer
                </FlexButton>
                <FlexButton variant="glass" onClick={() => setFound(false)}>
                  <Phone className="size-4" /> Find someone else
                </FlexButton>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
