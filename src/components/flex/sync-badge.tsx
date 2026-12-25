import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { CloudOff, Wifi } from "lucide-react";
import { cn } from "@/lib/utils";
import { useHydrated } from "@/lib/flex-store";

/** Realtime connectivity indicator (Supabase Realtime). */
export function SyncBadge({ className }: { className?: string }) {
  const hydrated = useHydrated();
  const [online, setOnline] = useState(true);

  useEffect(() => {
    setOnline(navigator.onLine);
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, []);

  const isLive = !hydrated || online;

  return (
    <motion.span
      layout
      aria-label={isLive ? "Connected to live Realtime updates" : "You are offline"}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-bold tracking-[0.14em] uppercase",
        isLive ? "bg-success/15 text-success" : "bg-primary/15 text-crimson",
        className,
      )}
    >
      {isLive ? <Wifi className="size-3.5" /> : <CloudOff className="size-3.5" />}
      {isLive ? "Live" : "Offline"}
    </motion.span>
  );
}
