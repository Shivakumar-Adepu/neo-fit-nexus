import { useEffect, useState } from "react";

const KEY = "flex.reducedMotion";

/**
 * Combines the OS `prefers-reduced-motion` setting with an in-app override
 * so users can calm the Hero Mode animations from inside the session.
 */
export function useReducedMotionPref() {
  const [system, setSystem] = useState(false);
  const [override, setOverride] = useState<boolean | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setSystem(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    const stored = window.localStorage.getItem(KEY);
    if (stored === "on") setOverride(true);
    if (stored === "off") setOverride(false);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const reduced = override ?? system;

  const setReduced = (next: boolean) => {
    setOverride(next);
    try {
      window.localStorage.setItem(KEY, next ? "on" : "off");
    } catch {
      /* ignore */
    }
  };

  return { reduced, setReduced };
}
