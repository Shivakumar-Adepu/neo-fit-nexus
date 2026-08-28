import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import { Suspense, lazy, useEffect, useMemo, useState } from "react";
import { Check, Loader2, MapPin, Star } from "lucide-react";
import { Chip, FlexButton, GlassCard } from "@/components/flex/ui";
import { SyncBadge } from "@/components/flex/sync-badge";
import { TRAINER_MAP } from "@/lib/flex-data";
import { DEFAULT_DEST } from "@/lib/dispatch";
import { useNearbyTrainers } from "@/lib/nearby";
import { haptic } from "@/lib/haptics";
import type { Draft } from "./doorstep";

const NearbyMap = lazy(() => import("@/components/flex/nearby-map"));

export const Route = createFileRoute("/matching")({
  head: () => ({
    meta: [
      { title: "Trainers Near You — Flex" },
      {
        name: "description",
        content:
          "See every certified Flex trainer available around your address on a live map, with distance and arrival time before you book.",
      },
      { property: "og:title", content: "Trainers Near You — Flex" },
      { property: "og:description", content: "Live map of available doorstep trainers near you." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Matching,
});

function Matching() {
  const navigate = useNavigate();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [accepted, setAccepted] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    const raw = window.sessionStorage.getItem("flex.draft");
    if (raw) setDraft(JSON.parse(raw) as Draft);
  }, []);

  const dest = DEFAULT_DEST;
  const trainers = useNearbyTrainers(dest);

  useEffect(() => {
    if (!activeId && trainers.length) setActiveId(draft?.trainerId ?? trainers[0].id);
  }, [activeId, trainers, draft]);

  const active = useMemo(
    () => trainers.find((t) => t.id === activeId) ?? trainers[0],
    [trainers, activeId],
  );

  return (
    <main className="relative min-h-dvh">
      <div className="fixed inset-0">
        <Suspense
          fallback={
            <div className="grid size-full place-items-center bg-black">
              <Loader2 className="size-6 animate-spin text-crimson" />
            </div>
          }
        >
          <NearbyMap dest={dest} trainers={trainers} activeId={activeId} />
        </Suspense>
        <div className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-background to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[52vh] bg-gradient-to-t from-background via-background/85 to-transparent" />
      </div>

      <header className="relative z-10 flex items-center gap-3 px-5 pt-6">
        <span className="relative flex size-2.5">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-success/70" />
          <span className="relative inline-flex size-2.5 rounded-full bg-success" />
        </span>
        <div className="min-w-0">
          <p className="text-[10px] font-bold tracking-[0.2em] text-crimson uppercase">
            {trainers.length} trainers available
          </p>
          <h1 className="truncate font-display text-xl uppercase">Near {draft?.address.area ?? "you"}</h1>
        </div>
        <SyncBadge className="ml-auto shrink-0" />
      </header>

      <div className="relative z-10 mt-[38vh] px-5 pb-10">
        <div className="mb-4 flex gap-3 overflow-x-auto pb-1 [scrollbar-width:none]">
          {trainers.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                haptic(10);
                setActiveId(t.id);
              }}
              className={`tap flex shrink-0 items-center gap-2 rounded-2xl px-3 py-2 text-left ${
                activeId === t.id ? "grad-red text-primary-foreground" : "glass-strong"
              }`}
            >
              <img
                src={t.photo}
                alt={t.name}
                loading="lazy"
                width={80}
                height={80}
                className="size-9 rounded-xl object-cover"
              />
              <span className="text-xs leading-tight font-bold uppercase">
                {t.name}
                <br />
                <span className="text-[10px] opacity-80">{t.minutes} min</span>
              </span>
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {active && (
            <motion.div
              key={active.id}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ type: "spring", stiffness: 170, damping: 22 }}
            >
              <GlassCard glow className="text-left">
                <div className="flex items-center gap-3">
                  <img
                    src={active.photo}
                    alt={active.name}
                    loading="lazy"
                    width={512}
                    height={512}
                    className="size-16 shrink-0 rounded-2xl object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <h2 className="truncate font-display text-xl uppercase">{active.name}</h2>
                    <p className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Star className="size-3.5 fill-crimson text-crimson" /> {active.rating} ·{" "}
                      {active.speciality}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="font-display text-lg">{active.minutes} min</p>
                    <p className="text-[10px] tracking-widest text-muted-foreground uppercase">
                      {active.km.toFixed(1)} km
                    </p>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Chip tone="red">
                    <MapPin className="mr-1 inline size-3" />
                    Available now
                  </Chip>
                  <Chip>Verified</Chip>
                </div>
              </GlassCard>
            </motion.div>
          )}
        </AnimatePresence>

        {accepted ? (
          <motion.div initial={{ scale: 0.94, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="mt-6">
            <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-success/15 px-4 py-2 text-sm font-bold text-success">
              <Check className="size-4" /> Trainer locked · on the way
            </p>
            <FlexButton onClick={() => navigate({ to: "/bookings" })}>Go to my bookings</FlexButton>
          </motion.div>
        ) : (
          <FlexButton
            className="mt-5 animate-glowpulse"
            onClick={() => {
              haptic(16);
              setAccepted(true);
            }}
          >
            <Check className="size-4" /> Choose {active?.name ?? "trainer"}
          </FlexButton>
        )}
      </div>
    </main>
  );
}

void TRAINER_MAP;
