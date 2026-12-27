import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import { Suspense, lazy, useCallback, useEffect, useMemo, useState } from "react";
import { Check, Loader2, MapPin, Search, Star, X } from "lucide-react";
import { Chip, FlexButton, GlassCard } from "@/components/flex/ui";
import { SyncBadge } from "@/components/flex/sync-badge";
import { DEFAULT_DEST, haversineKm, offsetKm } from "@/lib/dispatch";
import { trainerPhoto, trainerSpeciality, useActiveTrainers } from "@/lib/trainers";
import type { NearbyTrainer } from "@/lib/nearby";
import { haptic } from "@/lib/haptics";
import type { Draft } from "./doorstep";

const NearbyMap = lazy(() => import("@/components/flex/nearby-map"));

export const Route = createFileRoute("/matching")({
  head: () => ({
    meta: [
      { title: "Trainers Near You — Genki" },
      {
        name: "description",
        content:
          "Browse real active Genki trainers who have joined and are available right now.",
      },
      { property: "og:title", content: "Trainers Near You — Genki" },
      { property: "og:description", content: "Live map of available doorstep trainers." },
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
  const [query, setQuery] = useState("");
  const { trainers: liveTrainers, loading } = useActiveTrainers();

  useEffect(() => {
    const raw = window.sessionStorage.getItem("flex.draft");
    if (raw) setDraft(JSON.parse(raw) as Draft);
  }, []);

  const dest = DEFAULT_DEST;

  const trainers: NearbyTrainer[] = useMemo(() => {
    const q = query.trim().toLowerCase();
    return liveTrainers
      .map((t, i) => {
        const pos =
          t.lat != null && t.lng != null
            ? { lat: t.lat, lng: t.lng }
            : offsetKm(dest, 0.8 + i * 0.5, 0.6 + i * 0.4);
        const km = haversineKm(pos, dest);
        return {
          id: t.id,
          baseId: t.id,
          name: t.name,
          photo: trainerPhoto(t),
          rating: Number(t.rating),
          speciality: trainerSpeciality(t),
          pos,
          km,
          minutes: Math.max(2, Math.round((km / 22) * 60)),
          available: t.is_available,
        };
      })
      .filter((t) => !q || `${t.name} ${t.speciality}`.toLowerCase().includes(q));
  }, [liveTrainers, query, dest]);

  useEffect(() => {
    if (!trainers.length) return;
    if (!activeId || !trainers.some((t) => t.id === activeId)) setActiveId(trainers[0].id);
  }, [activeId, trainers]);

  const active = useMemo(
    () => trainers.find((t) => t.id === activeId) ?? trainers[0],
    [trainers, activeId],
  );

  const select = useCallback((id: string) => {
    haptic(10);
    setActiveId(id);
  }, []);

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
          <NearbyMap dest={dest} trainers={trainers} activeId={activeId} onSelect={select} />
        </Suspense>
        <div className="pointer-events-none absolute inset-x-0 top-0 h-52 bg-gradient-to-b from-background via-background/75 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[52vh] bg-gradient-to-t from-background via-background/85 to-transparent" />
      </div>

      <header className="relative z-10 mx-4 mt-5 flex items-center gap-3 rounded-3xl glass-strong px-4 py-3">
        <span className="relative flex size-2.5">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-success/70" />
          <span className="relative inline-flex size-2.5 rounded-full bg-success" />
        </span>
        <div className="min-w-0">
          <p className="text-[10px] font-bold tracking-[0.2em] text-crimson uppercase">
            {loading
              ? "Loading..."
              : `${trainers.length} active trainer${trainers.length === 1 ? "" : "s"}`}
          </p>
          <h1 className="truncate font-display text-xl uppercase">
            Near {draft?.address.area ?? "you"}
          </h1>
        </div>
        <SyncBadge className="ml-auto shrink-0" />
      </header>

      <div className="relative z-10 mx-4 mt-3">
        <div className="flex items-center gap-2 rounded-2xl glass-strong px-3 py-2">
          <Search className="size-4 shrink-0 text-muted-foreground" />
          <input
            id="matching-search"
            name="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search active trainer or speciality"
            aria-label="Search trainers"
            className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
          {query && (
            <button type="button" aria-label="Clear search" onClick={() => setQuery("")}>
              <X className="size-4 text-muted-foreground" />
            </button>
          )}
        </div>
      </div>

      <div className="relative z-10 mt-[32vh] px-5 pb-10">
        {!loading && trainers.length === 0 && (
          <GlassCard className="text-center">
            <p className="font-display text-xl uppercase">No active trainers found</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Only real trainers who join and turn on availability appear here.
            </p>
          </GlassCard>
        )}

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
                  <Chip tone="green">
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
          <motion.div
            initial={{ scale: 0.94, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="mt-6"
          >
            <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-success/15 px-4 py-2 text-sm font-bold text-success">
              <Check className="size-4" /> Trainer saved for your booking
            </p>
            <FlexButton onClick={() => navigate({ to: draft ? "/payment" : "/doorstep" })}>
              {draft ? "Continue to payment" : "Complete booking"}
            </FlexButton>
          </motion.div>
        ) : (
          active && (
            <FlexButton
              className="mt-5 animate-glowpulse"
              onClick={() => {
                haptic(16);
                const raw = window.sessionStorage.getItem("flex.draft");
                if (raw) {
                  const nextDraft = {
                    ...(JSON.parse(raw) as Draft),
                    trainerId: active.baseId,
                    trainerRecordId: active.baseId,
                    trainerName: active.name,
                  };
                  window.sessionStorage.setItem("flex.draft", JSON.stringify(nextDraft));
                  setDraft(nextDraft);
                } else {
                  window.sessionStorage.setItem("flex.preselectedTrainer", active.baseId);
                }
                setAccepted(true);
              }}
            >
              <Check className="size-4" /> Choose {active.name}
            </FlexButton>
          )
        )}
      </div>
    </main>
  );
}
