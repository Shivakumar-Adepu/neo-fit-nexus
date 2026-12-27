import { useEffect, useState } from "react";
import { Bell, BellOff, BellRing, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { enablePush, pushStatus, type PushStatus } from "@/lib/push";
import { haptic } from "@/lib/haptics";

/** Small pill that lets either side switch on background booking alerts. */
export function PushToggle({ className = "" }: { className?: string }) {
  const [status, setStatus] = useState<PushStatus>("unsupported");

  useEffect(() => setStatus(pushStatus()), []);

  if (status === "unsupported" || status === "granted") {
    return status === "granted" ? (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full bg-success/15 px-3 py-1.5 text-[11px] font-bold tracking-wide text-success uppercase ${className}`}
      >
        <BellRing className="size-3.5" /> Alerts on
      </span>
    ) : null;
  }

  const onClick = async () => {
    haptic(10);
    if (status === "open-in-new-tab") {
      toast.info("Open Genki in its own tab", {
        description: "Background alerts can't be switched on inside the preview frame.",
      });
      return;
    }
    const next = await enablePush();
    setStatus(next);
    if (next === "granted") toast.success("Background alerts on");
    else if (next === "denied")
      toast.error("Alerts blocked", { description: "Allow notifications in your browser settings." });
  };

  return (
    <button
      type="button"
      onClick={onClick}
      className={`tap inline-flex items-center gap-1.5 rounded-full glass-strong px-3 py-1.5 text-[11px] font-bold tracking-wide uppercase ${className}`}
    >
      {status === "denied" ? (
        <BellOff className="size-3.5 text-muted-foreground" />
      ) : status === "open-in-new-tab" ? (
        <ExternalLink className="size-3.5 text-crimson" />
      ) : (
        <Bell className="size-3.5 text-crimson" />
      )}
      {status === "denied" ? "Alerts blocked" : "Enable alerts"}
    </button>
  );
}
