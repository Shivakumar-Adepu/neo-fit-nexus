import { motion, type HTMLMotionProps } from "motion/react";
import { Loader2 } from "lucide-react";
import { useId, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export function GlassCard({
  className,
  children,
  glow,
  ...props
}: HTMLMotionProps<"div"> & { glow?: boolean }) {
  return (
    <motion.div
      {...props}
      className={cn(
        "glass rounded-3xl p-5",
        glow && "neon-border",
        className,
      )}
    >
      {children}
    </motion.div>
  );
}

type BtnProps = HTMLMotionProps<"button"> & {
  variant?: "primary" | "ghost" | "glass" | "outline";
  size?: "md" | "lg";
  loading?: boolean;
  children: ReactNode;
};

export function FlexButton({
  variant = "primary",
  size = "lg",
  loading,
  className,
  children,
  disabled,
  ...props
}: BtnProps) {
  return (
    <motion.button
      whileTap={{ scale: 0.96 }}
      whileHover={{ scale: 1.015 }}
      transition={{ type: "spring", stiffness: 420, damping: 22 }}
      disabled={disabled || loading}
      {...props}
      className={cn(
        "tap relative inline-flex w-full items-center justify-center gap-2 overflow-hidden rounded-2xl px-5 font-bold tracking-wide transition-colors disabled:cursor-not-allowed disabled:opacity-40",
        size === "lg" ? "h-14 text-base" : "h-12 text-sm",
        variant === "primary" &&
          "grad-red text-primary-foreground shadow-[0_10px_40px_-10px_var(--crimson)]",
        variant === "glass" && "glass-strong text-foreground",
        variant === "outline" && "border border-border bg-transparent text-foreground",
        variant === "ghost" && "text-muted-foreground",
        className,
      )}
    >
      {loading && <Loader2 className="size-4 animate-spin" />}
      {children}
    </motion.button>
  );
}

export function Screen({
  children,
  className,
  padded = true,
}: {
  children: ReactNode;
  className?: string;
  padded?: boolean;
}) {
  return (
    <motion.main
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
      className={cn("min-h-dvh", padded && "px-5 pt-6 pb-32", className)}
    >
      {children}
    </motion.main>
  );
}

export function Title({ children, sub }: { children: ReactNode; sub?: string }) {
  return (
    <div className="mb-5">
      <h1 className="font-display text-3xl leading-tight uppercase">{children}</h1>
      {sub && <p className="mt-1 text-sm text-muted-foreground">{sub}</p>}
    </div>
  );
}

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-bold tracking-[0.15em] text-muted-foreground uppercase">
        {label}
      </span>
      {children}
      {hint && <span className="mt-1 block text-xs text-muted-foreground">{hint}</span>}
    </label>
  );
}

export function FlexInput({
  className,
  id,
  name,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  const autoId = useId();
  const resolvedId = id ?? autoId;
  return (
    <input
      id={resolvedId}
      name={name ?? resolvedId}
      {...props}
      className={cn(
        "glass tap w-full rounded-2xl px-4 text-base text-foreground placeholder:text-muted-foreground/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
    />
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-2xl bg-white/8", className)} />;
}

export function ProgressBar({ value }: { value: number }) {
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
      <motion.div
        className="grad-red h-full rounded-full"
        initial={{ width: 0 }}
        animate={{ width: `${Math.min(100, Math.max(0, value))}%` }}
        transition={{ type: "spring", stiffness: 120, damping: 20 }}
      />
    </div>
  );
}

export function Chip({
  children,
  tone = "muted",
}: {
  children: ReactNode;
  tone?: "muted" | "red" | "green";
}) {
  return (
    <span
      className={cn(
        "rounded-full px-3 py-1 text-[11px] font-bold tracking-wide uppercase",
        tone === "muted" && "bg-white/10 text-muted-foreground",
        tone === "red" && "bg-primary/20 text-crimson",
        tone === "green" && "bg-success/15 text-success",
      )}
    >
      {children}
    </span>
  );
}

export function EmptyState({
  title,
  message,
  icon,
  action,
}: {
  title: string;
  message: string;
  icon: ReactNode;
  action?: ReactNode;
}) {
  return (
    <GlassCard className="flex flex-col items-center gap-3 py-10 text-center">
      <div className="animate-glowpulse grid size-16 place-items-center rounded-full bg-primary/15 text-crimson">
        {icon}
      </div>
      <h3 className="font-display text-xl uppercase">{title}</h3>
      <p className="max-w-[16rem] text-sm text-muted-foreground">{message}</p>
      {action}
    </GlassCard>
  );
}
