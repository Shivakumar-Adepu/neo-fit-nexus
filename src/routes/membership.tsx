import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { motion } from "motion/react";
import { useState } from "react";
import { ArrowLeft, Check, Crown, Infinity as InfinityIcon, Sparkles } from "lucide-react";
import { FlexButton } from "@/components/flex/ui";
import { PLANS, activateMembership, useMembership, type PlanId } from "@/lib/membership";
import { HAPTIC, haptic } from "@/lib/haptics";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/membership")({
  head: () => ({
    meta: [
      { title: "Genki Membership — Unlimited Online Training" },
      {
        name: "description",
        content:
          "One membership, unlimited online workouts. ₹300 per month or ₹3,500 per year for every workout type and every trainer avatar.",
      },
      { property: "og:title", content: "Genki Membership — Unlimited Online Training" },
      {
        property: "og:description",
        content: "Unlimited AI trainer-led online workouts. No per-workout charges.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MembershipPage,
});

function MembershipPage() {
  const navigate = useNavigate();
  const { membership } = useMembership();
  const [plan, setPlan] = useState<PlanId>("annual");
  const [done, setDone] = useState(false);

  function buy() {
    haptic(HAPTIC.complete);
    activateMembership(plan);
    setDone(true);
  }

  return (
    <main className="min-h-dvh px-5 pt-6 pb-28">
      <header className="mb-5 flex items-center gap-3">
        <button
          onClick={() => navigate({ to: "/online" })}
          aria-label="Go back"
          className="tap grid size-11 place-items-center rounded-2xl glass"
        >
          <ArrowLeft className="size-5" />
        </button>
        <div>
          <p className="text-[10px] font-bold tracking-[0.25em] text-crimson uppercase">
            Online training
          </p>
          <h1 className="font-display text-2xl uppercase">Membership</h1>
        </div>
      </header>

      <div className="glass-strong mb-5 rounded-3xl p-5">
        <p className="flex items-center gap-2 font-display text-lg uppercase">
          <InfinityIcon className="size-5 text-crimson" /> No per-workout price
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          Online training is membership-based only. One plan unlocks Bed &amp; Strength workouts,
          all four trainer avatars and unlimited sessions.
        </p>
      </div>

      {membership && !done && (
        <div className="glass mb-5 rounded-3xl p-4 text-sm">
          <p className="font-bold text-crimson">Membership active</p>
          <p className="mt-1 text-muted-foreground">
            {membership.plan === "annual" ? "Annual" : "Monthly"} plan · valid until{" "}
            {new Date(membership.expiresAt).toLocaleDateString()}
          </p>
        </div>
      )}

      <div className="space-y-3">
        {PLANS.map((p) => {
          const active = plan === p.id;
          return (
            <motion.button
              key={p.id}
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                haptic(HAPTIC.select);
                setPlan(p.id);
              }}
              aria-pressed={active}
              className={cn(
                "tap block w-full rounded-3xl p-5 text-left",
                active ? "neon-border bg-primary/12" : "glass",
              )}
            >
              <div className="flex items-baseline justify-between">
                <span className="flex items-center gap-2 font-display text-xl uppercase">
                  {p.id === "annual" && <Crown className="size-5 text-crimson" />}
                  {p.name}
                </span>
                <span className="font-display text-3xl">₹{p.price.toLocaleString("en-IN")}</span>
              </div>
              <p className="mt-0.5 text-right text-[11px] tracking-widest text-muted-foreground uppercase">
                {p.period}
              </p>
              <ul className="mt-3 space-y-1.5">
                {p.perks.map((perk) => (
                  <li key={perk} className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Check className="size-4 text-crimson" /> {perk}
                  </li>
                ))}
              </ul>
            </motion.button>
          );
        })}
      </div>

      {done && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-strong mt-5 rounded-3xl p-5"
        >
          <p className="flex items-center gap-2 font-display text-lg uppercase">
            <Sparkles className="size-5 text-crimson" /> Membership activated
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Unlimited online workouts unlocked. Pick a workout type to begin.
          </p>
        </motion.div>
      )}

      <div className="fixed inset-x-0 bottom-0 mx-auto w-full max-w-md px-5 pb-5">
        <div className="glass-strong rounded-3xl p-3">
          {done ? (
            <FlexButton onClick={() => navigate({ to: "/online" })}>
              Start your first workout
            </FlexButton>
          ) : (
            <FlexButton className="animate-glowpulse" onClick={buy}>
              Buy {plan === "annual" ? "Annual" : "Monthly"} · ₹
              {PLANS.find((p) => p.id === plan)!.price.toLocaleString("en-IN")}
            </FlexButton>
          )}
        </div>
      </div>
    </main>
  );
}
