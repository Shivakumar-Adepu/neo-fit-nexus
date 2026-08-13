import { useCallback, useEffect, useState } from "react";

/** Online training is membership-based only — there is no per-workout price. */
export type PlanId = "monthly" | "annual";

export type Plan = {
  id: PlanId;
  name: string;
  price: number;
  period: string;
  days: number;
  perks: string[];
};

export const PLANS: Plan[] = [
  {
    id: "monthly",
    name: "Monthly",
    price: 300,
    period: "per month",
    days: 30,
    perks: ["Unlimited online workouts", "All 5 workout types", "All 4 trainer avatars"],
  },
  {
    id: "annual",
    name: "Annual",
    price: 3500,
    period: "per year",
    days: 365,
    perks: ["Everything in Monthly", "12 months of access", "Best value — 2 months free"],
  },
];

export type Membership = {
  plan: PlanId;
  startedAt: string;
  expiresAt: string;
  amount: number;
  ref: string;
};

const KEY = "flex.membership";

export function getMembership(): Membership | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const m = JSON.parse(raw) as Membership;
    return new Date(m.expiresAt).getTime() > Date.now() ? m : null;
  } catch {
    return null;
  }
}

export function isMember(): boolean {
  return getMembership() !== null;
}

export function activateMembership(planId: PlanId): Membership {
  const plan = PLANS.find((p) => p.id === planId)!;
  const now = new Date();
  const membership: Membership = {
    plan: plan.id,
    startedAt: now.toISOString(),
    expiresAt: new Date(now.getTime() + plan.days * 86400000).toISOString(),
    amount: plan.price,
    ref: `FLEXM${Date.now().toString().slice(-8)}`,
  };
  window.localStorage.setItem(KEY, JSON.stringify(membership));
  window.dispatchEvent(new Event("flex:update"));
  return membership;
}

export function cancelMembership() {
  window.localStorage.removeItem(KEY);
  window.dispatchEvent(new Event("flex:update"));
}

export function useMembership() {
  const [membership, setMembership] = useState<Membership | null>(null);
  const sync = useCallback(() => setMembership(getMembership()), []);
  useEffect(() => {
    sync();
    window.addEventListener("flex:update", sync);
    return () => window.removeEventListener("flex:update", sync);
  }, [sync]);
  return { membership, active: membership !== null, refresh: sync };
}
