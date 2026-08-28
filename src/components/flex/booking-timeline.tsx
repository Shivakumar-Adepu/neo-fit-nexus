import { motion } from "motion/react";
import { Check, Clock, DoorOpen, Navigation, Radio } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { BookingStatus } from "@/lib/flex-store";

/**
 * Live booking timeline — Booked → Accepted → Trainer en route → Arrived.
 * Both devices render the same stage from the same shared status, so the
 * trainee and the trainer always see the identical step at the same moment.
 */

export type Stage = 0 | 1 | 2 | 3;

export const STAGES: { key: string; label: string; icon: ReactNode }[] = [
  { key: "booked", label: "Booked", icon: <Check className="size-3.5" /> },
  { key: "accepted", label: "Accepted", icon: <Radio className="size-3.5" /> },
  { key: "enroute", label: "En route", icon: <Navigation className="size-3.5" /> },
  { key: "arrived", label: "Arrived", icon: <DoorOpen className="size-3.5" /> },
];

export function stageOf(status: BookingStatus, moving: boolean): Stage {
  if (status === "Arrived" || status === "Completed") return 3;
  if (status === "EnRoute") return 2;
  if (status === "Accepted" || status === "Upcoming") return moving ? 2 : 1;
  return 0;
}

export function stageLabel(stage: Stage) {
  return STAGES[stage]?.label ?? "Booked";
}

export function BookingTimeline({
  stage,
  eta,
  className,
}: {
  stage: Stage;
  eta?: string | null;
  className?: string;
}) {
  const pct = (stage / (STAGES.length - 1)) * 100;

  return (
    <div className={cn("w-full", className)}>
      <div className="relative mx-auto mb-2 h-[3px] w-[calc(100%-2.5rem)] rounded-full bg-border">
        <motion.span
          className="absolute inset-y-0 left-0 rounded-full grad-red"
          initial={false}
          animate={{ width: `${pct}%` }}
          transition={{ type: "spring", stiffness: 90, damping: 20 }}
        />
      </div>
      <ol className="flex items-start justify-between">
        {STAGES.map((s, i) => {
          const done = i < stage;
          const active = i === stage;
          return (
            <li key={s.key} className="flex w-1/4 flex-col items-center gap-1.5 text-center">
              <motion.span
                initial={false}
                animate={{ scale: active ? 1.08 : 1 }}
                transition={{ type: "spring", stiffness: 260, damping: 16 }}
                className={cn(
                  "grid size-8 -mt-[22px] place-items-center rounded-full border",
                  done || active
                    ? "border-transparent grad-red text-primary-foreground"
                    : "border-border bg-card text-muted-foreground",
                  active && "animate-glowpulse",
                )}
              >
                {done ? <Check className="size-3.5" /> : s.icon}
              </motion.span>
              <span
                className={cn(
                  "text-[10px] leading-tight font-bold tracking-[0.12em] uppercase",
                  done || active ? "text-foreground" : "text-muted-foreground",
                )}
              >
                {s.label}
              </span>
            </li>
          );
        })}
      </ol>
      {eta && (
        <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
          <Clock className="size-3.5 text-crimson" /> {eta}
        </p>
      )}
    </div>
  );
}
