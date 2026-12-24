import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import { Suspense, lazy, useCallback, useEffect, useMemo, useState } from "react";
import { Check, Loader2, MapPin, Search, SlidersHorizontal, Star, X } from "lucide-react";
import { Chip, FlexButton, GlassCard } from "@/components/flex/ui";
import { SyncBadge } from "@/components/flex/sync-badge";
import { DEFAULT_DEST } from "@/lib/dispatch";
import {
  DEFAULT_FILTERS,
  filterTrainers,
  useNearbyTrainers,
  type SortKey,
  type TrainerFilters,
} from "@/lib/nearby";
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
          "Search certified Flex trainers around your address on a live map, sorted by fastest arrival, nearest distance or rating.",
      },
      { property: "og:title", content: "Trainers Near You — Flex" },
      { property: "og:description", content: "Live map of available doorstep trainers near you." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Matching,
});

const SORTS: { id: SortKey; label: string }[] = [
  { id: "eta", label: "Fastest ETA" },
  { id: "distance", label: "Nearest" },
  { id: "rating", label: "Top rated" },
];

const RADII = [2, 3, 5];

function Matching() {
  const navigate = useNavigate();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [accepted, setAccepted] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [filters, setFilters] = useState<TrainerFilters>(DEFAULT_FILTERS);
  const [query, setQuery] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    const raw = window.sessionStorage.getItem("flex.draft");
    if (raw) setDraft(JSON.parse(raw) as Draft);
  }, []);

  // Debounced search keeps typing smooth while the map re-clusters.
  useEffect(() => {
    const t = window.setTimeout(() => setFilters((f) => ({ ...f, query })), 220);
    return () => window.clearTimeout(t);
  }, [query]);

  const dest = DEFAULT_DEST;
  const all = useNearbyTrainers(dest);
  const trainers = useMemo(() => filterTrainers(all, filters), [all, filters]);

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

  const patch = (p: Partial<TrainerFilters>) => {
    haptic(8);
    setFilters((f) => ({ ...f, ...p }));
  };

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
            {trainers.length} trainer{trainers.length === 1 ? "" : "s"} nearby
          </p>
          <h1 className="truncate font-display text-xl uppercase">
            Near {draft?.address.area ?? "you"}
          </h1>
        </div>
        <SyncBadge className="ml-auto shrink-0" />
      </header>

      <div className="relative z-10 mx-4 mt-3 space-y-2">
        <div className="flex items-center gap-2 rounded-2xl glass-strong px-3 py-2">
          <Search className="size-4 shrink-0 text-muted-foreground" />
          <input
            id="matching-search"
            name="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search trainer or speciality"
            aria-label="Search trainers"
            className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
          {query && (
            <button type="button" aria-label="Clear search" onClick={() => setQuery("")}>
              <X className="size-4 text-muted-foreground" />
            </button>
          )}
          <button
            type="button"
            aria-label="Toggle filters"
            onClick={() => {
              haptic(8);
              setShowFilters((v) => !v);
            }}
            className={`tap rounded-xl px-2 py-1 ${showFilters ? "grad-red text-primary-foreground" : ""}`}
          >
            <SlidersHorizontal className="size-4" />
          </button>
        </div>

        <AnimatePresence initial={false}>
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="flex flex-wrap gap-2 pb-1">
                {SORTS.map((s) => (
                  <FilterChip
                    key={s.id}
                    on={filters.sort === s.id}
                    onClick={() => patch({ sort: s.id })}
                  >
                    {s.label}
                  </FilterChip>
                ))}
                <FilterChip
                  on={filters.onlyAvailable}
                  onClick={() => patch({ onlyAvailable: !filters.onlyAvailable })}
                >
                  Available now
                </FilterChip>
                {RADII.map((r) => (
                  <FilterChip
                    key={r}
                    on={filters.maxKm === r}
                    onClick={() => patch({ maxKm: filters.maxKm === r ? null : r })}
                  >
                    Within {r} km
                  </FilterChip>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="relative z-10 mt-[30vh] px-5 pb-10">
        <div className="mb-4 flex gap-3 overflow-x-auto pb-1 [scrollbar-width:none]">
          {trainers.slice(0, 12).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => select(t.id)}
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
                <span className="text-[10px] opacity-80">
                  {t.minutes} min · {t.km.toFixed(1)} km
                </span>
              </span>
            </button>
          ))}
          {trainers.length === 0 && (
            <p className="rounded-2xl glass-strong px-4 py-3 text-sm text-muted-foreground">
              No trainers match these filters — widen the distance or clear the search.
            </p>
          )}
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
                  <Chip tone={active.available ? "red" : undefined}>
                    <MapPin className="mr-1 inline size-3" />
                    {active.available ? "Available now" : "Finishing a session"}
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
          <FlexButton
            className="mt-5 animate-glowpulse"
            disabled={!active}
            onClick={() => {
              haptic(16);
              if (active) {
                const raw = window.sessionStorage.getItem("flex.draft");
                if (raw) {
                  const nextDraft = { ...(JSON.parse(raw) as Draft), trainerId: active.baseId };
                  window.sessionStorage.setItem("flex.draft", JSON.stringify(nextDraft));
                  setDraft(nextDraft);
                } else {
                  window.sessionStorage.setItem("flex.preselectedTrainer", active.baseId);
                }
              }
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

function FilterChip({
  on,
  onClick,
  children,
}: {
  on: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`tap rounded-full px-3 py-1.5 text-xs font-bold uppercase ${
        on ? "grad-red text-primary-foreground" : "glass-strong text-muted-foreground"
      }`}
    >
      {children}
    </button>
  );
}
