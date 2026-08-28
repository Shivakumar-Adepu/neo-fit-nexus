import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Loader2, MapPin, Search, X } from "lucide-react";
import { searchAddress, type AddressSuggestion } from "@/lib/geocode";
import { FlexInput } from "@/components/flex/ui";
import { cn } from "@/lib/utils";

/** Type-ahead address lookup so users can pick the right place manually. */
export function AddressSearch({
  onPick,
  className,
}: {
  onPick: (s: AddressSuggestion) => void;
  className?: string;
}) {
  const [q, setQ] = useState("");
  const [results, setResults] = useState<AddressSuggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const seq = useRef(0);

  useEffect(() => {
    const term = q.trim();
    if (term.length < 3) {
      setResults([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const id = ++seq.current;
    const timer = setTimeout(async () => {
      const found = await searchAddress(term);
      if (id !== seq.current) return;
      setResults(found);
      setLoading(false);
      setOpen(true);
    }, 420);
    return () => clearTimeout(timer);
  }, [q]);

  return (
    <div className={cn("relative", className)}>
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" />
        <FlexInput
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onFocus={() => results.length && setOpen(true)}
          placeholder="Search your address, area or landmark"
          aria-label="Search address"
          className="h-13 py-3 pr-11 pl-11"
        />
        {(loading || q) && (
          <span className="absolute top-1/2 right-3 -translate-y-1/2">
            {loading ? (
              <Loader2 className="size-4 animate-spin text-crimson" />
            ) : (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => {
                  setQ("");
                  setResults([]);
                  setOpen(false);
                }}
                className="tap grid size-7 place-items-center rounded-full bg-white/10 text-muted-foreground"
              >
                <X className="size-3.5" />
              </button>
            )}
          </span>
        )}
      </div>

      <AnimatePresence>
        {open && (results.length > 0 || (!loading && q.trim().length >= 3)) && (
          <motion.ul
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
            className="glass-strong absolute z-30 mt-2 max-h-72 w-full overflow-y-auto rounded-2xl p-1"
          >
            {results.length === 0 && (
              <li className="px-4 py-3 text-sm text-muted-foreground">
                No matches. Try a nearby landmark or area name.
              </li>
            )}
            {results.map((r, i) => (
              <li key={`${r.lat}-${r.lng}-${i}`}>
                <button
                  type="button"
                  onClick={() => {
                    onPick(r);
                    setQ(r.display);
                    setOpen(false);
                  }}
                  className="tap flex w-full items-start gap-3 rounded-xl px-3 py-3 text-left hover:bg-white/8 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  <MapPin className="mt-0.5 size-4 shrink-0 text-crimson" />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold">
                      {r.flat || r.area || r.city || "Location"}
                    </span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {r.display}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
