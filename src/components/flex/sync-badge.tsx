import { motion } from "motion/react";
import { CloudOff, RefreshCw, Wifi } from "lucide-react";
import { cn } from "@/lib/utils";
import { retryNow, useSyncState } from "@/lib/sync";
import { useHydrated } from "@/lib/flex-store";
import { haptic } from "@/lib/haptics";

/**
 * Offline / online indicator. Shows what is still waiting to reach the cloud
 * and lets the user force a retry — everything queued is sent automatically
 * the moment the connection returns.
 */
export function SyncBadge({ className }: { className?: string }) {
  const hydrated = useHydrated();
  const raw = useSyncState();
  const online = hydrated ? raw.online : true;
  const pending = hydrated ? raw.pending : 0;
  const syncing = hydrated ? raw.syncing : false;
  const lastError = hydrated ? raw.lastError : null;
  const configMissing = hydrated ? raw.configMissing : false;
  const stuck = !configMissing && (!online || pending > 0 || !!lastError);

  return (
    <motion.button
      type="button"
      layout
      onClick={() => {
        haptic(10);
        retryNow();
      }}
      aria-label={
        configMissing
          ? "Running in local mode without cloud sync"
          : stuck
            ? "Retry syncing now"
            : "Everything is synced"
      }
      className={cn(
        "tap inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-bold tracking-[0.14em] uppercase",
        configMissing
          ? "bg-white/10 text-muted-foreground"
          : stuck
            ? "bg-primary/15 text-crimson"
            : "bg-success/15 text-success",
        className,
      )}
    >
      {!online ? (
        <CloudOff className="size-3.5" />
      ) : configMissing ? (
        <Wifi className="size-3.5" />
      ) : stuck ? (
        <RefreshCw className={cn("size-3.5", syncing && "animate-spin")} />
      ) : (
        <Wifi className="size-3.5" />
      )}
      {!online
        ? `Offline${pending ? ` · ${pending} queued` : ""}`
        : configMissing
          ? "Local"
          : pending
            ? `Syncing ${pending}`
            : "Live"}
    </motion.button>
  );
}
