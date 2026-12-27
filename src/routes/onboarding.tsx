import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { motion } from "motion/react";
import { useState } from "react";
import { ArrowRight, Check, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { FlexButton, FlexInput, Field, GlassCard, Screen } from "@/components/flex/ui";
import { saveUser } from "@/lib/flex-store";
import type { Gender } from "@/lib/flex-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/onboarding")({
  head: () => ({
    meta: [
      { title: "Get Started — Genki" },
      {
        name: "description",
        content: "Tell Genki your name and preferences to personalise trainers and workouts.",
      },
      { property: "og:title", content: "Get Started — Genki" },
      {
        property: "og:description",
        content: "Personalise your Genki fitness experience in two taps.",
      },
    ],
  }),
  component: Onboarding,
});

const GENDERS: { id: Gender; label: string }[] = [
  { id: "female", label: "Female" },
  { id: "male", label: "Male" },
  { id: "other", label: "Prefer not to say" },
];

function Onboarding() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [gender, setGender] = useState<Gender | null>(null);

  const valid = name.trim().length > 1 && gender;

  function submit() {
    if (!valid) {
      toast.error("Add your name and pick an option to continue.");
      return;
    }
    saveUser({ name: name.trim(), gender: gender!, joinedAt: new Date().toISOString() });
    toast.success(`Welcome to Genki, ${name.trim().split(" ")[0]}!`);
    navigate({ to: "/home" });
  }

  return (
    <Screen>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <span className="inline-flex items-center gap-2 rounded-full bg-primary/15 px-3 py-1 text-[11px] font-bold tracking-[0.2em] text-crimson uppercase">
          <Sparkles className="size-3" /> Step 1 of 1
        </span>
        <h1 className="mt-4 font-display text-4xl leading-none uppercase">
          Let&apos;s build your <span className="text-grad">Genki</span> profile
        </h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Two quick answers and we&apos;ll match you with the right coaches.
        </p>
      </motion.div>

      <div className="space-y-5">
        <GlassCard initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
          <Field label="Your name">
            <FlexInput
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Ananya"
              autoComplete="given-name"
              className="h-14"
            />
          </Field>
        </GlassCard>

        <GlassCard
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
        >
          <p className="mb-3 text-xs font-bold tracking-[0.15em] text-muted-foreground uppercase">
            Gender
          </p>
          <div className="space-y-3">
            {GENDERS.map((g) => {
              const active = gender === g.id;
              return (
                <motion.button
                  key={g.id}
                  type="button"
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setGender(g.id)}
                  aria-pressed={active}
                  className={cn(
                    "tap flex w-full items-center justify-between rounded-2xl px-4 text-left text-base font-semibold transition-all focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                    active
                      ? "neon-border bg-primary/15 text-foreground"
                      : "border border-border bg-white/[0.03] text-muted-foreground",
                  )}
                >
                  {g.label}
                  {active && (
                    <motion.span
                      layoutId="gender-check"
                      className="grid size-6 place-items-center rounded-full grad-red"
                    >
                      <Check className="size-3.5 text-primary-foreground" />
                    </motion.span>
                  )}
                </motion.button>
              );
            })}
          </div>
          {gender === "female" && (
            <motion.p
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              className="mt-4 text-xs text-crimson"
            >
              Female trainers will be shown as an option during booking.
            </motion.p>
          )}
        </GlassCard>
      </div>

      <div className="mt-8 space-y-2">
        <FlexButton onClick={submit} className={cn(valid && "animate-glowpulse", !valid && "opacity-70")}>
          Continue <ArrowRight className="size-4" />
        </FlexButton>
        {!valid && (
          <p className="text-center text-xs text-muted-foreground">
            Enter your name (at least 2 characters) and select an option above to continue.
          </p>
        )}
      </div>
    </Screen>
  );
}
