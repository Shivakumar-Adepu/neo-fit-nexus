import { motion } from "motion/react";
import { CloudOff, RefreshCw, Wifi } from "lucide-react";
import { cn } from "@/lib/utils";
import { retryNow, useSyncState } from "@/lib/sync";
import { haptic } from "@/lib/haptics";

/**
 * Offline / online indicator. Shows what is still waiting to reach the cloud
 * and lets the user force a retry — everything queued is sent automatically
 * the moment the connection returns.
 */
export function SyncBadge({ className }: { className?: string }) {
  const { online, pending, syncing, lastError } = useSyncState();
  const stuck = !online || pending > 0 || !!lastError;

  return (
    <motion.button
      type="button"
      layout
      onClick={() => {
        haptic(10);
        retryNow();
      }}
      aria-label={stuck ? "Retry syncing now" : "Everything is synced"}
      className={cn(
        "tap inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-bold tracking-[0.14em] uppercase",
        stuck ? "bg-primary/15 text-crimson" : "bg-success/15 text-success",
        className,
      )}
    >
      {!online ? (
        <CloudOff className="size-3.5" />
      ) : stuck ? (
        <RefreshCw className={cn("size-3.5", syncing && "animate-spin")} />
      ) : (
        <Wifi className="size-3.5" />
      )}
      {!online
        ? `Offline${pending ? ` · ${pending} queued` : ""}`
        : pending
          ? `Syncing ${pending}`
          : "Live"}
    </motion.button>
  );
}
