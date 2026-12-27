import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { motion } from "motion/react";
import { useState } from "react";
import { Crown, LogOut, RotateCcw, ShieldCheck, Sparkles, User2 } from "lucide-react";
import { toast } from "sonner";
import { BottomNav } from "@/components/flex/bottom-nav";
import {
  Chip,
  FlexButton,
  GlassCard,
  ProgressBar,
  Screen,
  Skeleton,
  Title,
} from "@/components/flex/ui";
import { resetApp, trialDaysLeft, useFlex, useHeroProgress } from "@/lib/flex-store";
import { useMembership } from "@/lib/membership";
import { signOut } from "@/lib/auth";
import { BADGES, rankFor } from "@/lib/heroes";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "Profile — Genki" },
      {
        name: "description",
        content: "Manage your Genki profile, subscription trial and app preferences.",
      },
      { property: "og:title", content: "Profile — Genki" },
      { property: "og:description", content: "Your Genki membership, trial status and settings." },
    ],
  }),
  component: Profile,
});

function Profile() {
  const { hydrated, user, bookings } = useFlex();
  const { membership, active: isPaidMember } = useMembership();
  const navigate = useNavigate();
  const [confirm, setConfirm] = useState(false);
  const days = trialDaysLeft(user?.joinedAt);
  const { progress } = useHeroProgress();
  const rank = rankFor(progress.xp);
  const memberDaysLeft = membership
    ? Math.max(0, Math.ceil((new Date(membership.expiresAt).getTime() - Date.now()) / 86400000))
    : 0;
  const memberTotalDays = membership?.plan === "annual" ? 365 : 30;

  return (
    <>
      <Screen>
        <Title sub="Your membership and preferences.">Profile</Title>

        {!hydrated ? (
          <Skeleton className="h-52 w-full" />
        ) : (
          <GlassCard glow className="relative overflow-hidden">
            <div className="pointer-events-none absolute -top-16 -right-10 size-40 rounded-full bg-primary/25 blur-3xl" />
            <div className="flex items-center gap-4">
              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="grid size-20 shrink-0 place-items-center rounded-3xl grad-red"
              >
                <User2 className="size-9 text-primary-foreground" />
              </motion.div>
              <div className="min-w-0">
                <h2 className="truncate font-display text-2xl uppercase">
                  {user?.name ?? "Guest"}
                </h2>
                <p className="text-sm text-muted-foreground capitalize">
                  {user?.gender ?? "—"}
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <Chip tone={isPaidMember ? "green" : "red"}>
                    {isPaidMember
                      ? `Genki ${membership?.plan === "annual" ? "Annual" : "Monthly"}`
                      : "Genki Pro Trial"}
                  </Chip>
                  <Chip>
                    {bookings.length} {bookings.length === 1 ? "session" : "sessions"}
                  </Chip>
                </div>
              </div>
            </div>

            <div className="mt-6">
              <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <Crown className="size-3.5 text-crimson" />{" "}
                  {isPaidMember ? "Membership" : "Trial"}
                </span>
                <span>
                  {isPaidMember
                    ? `${memberDaysLeft} ${memberDaysLeft === 1 ? "day" : "days"} left · until ${new Date(membership!.expiresAt).toLocaleDateString()}`
                    : `${days} of 14 ${days === 1 ? "day" : "days"} left`}
                </span>
              </div>
              <ProgressBar
                value={
                  isPaidMember
                    ? (memberDaysLeft / memberTotalDays) * 100
                    : (days / 14) * 100
                }
              />
            </div>
          </GlassCard>
        )}

        <GlassCard className="mt-5">
          <div className="mb-3 flex items-end justify-between">
            <div>
              <p className="text-[10px] font-bold tracking-[0.25em] text-crimson uppercase">
                Hero rank
              </p>
              <h3 className="font-display text-2xl uppercase">{rank.current}</h3>
            </div>
            <p className="text-xs text-muted-foreground">
              {progress.xp} XP{rank.next ? ` · ${rank.toNext} to ${rank.next}` : ""}
            </p>
          </div>
          <ProgressBar value={rank.progress} />
          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
            {[
              ["Missions", String(progress.missions)],
              ["Streak", `${progress.streak}d`],
              ["Kcal", String(progress.kcal)],
            ].map(([l, v]) => (
              <div key={l} className="rounded-2xl bg-white/6 py-2">
                <p className="font-display text-lg leading-none">{v}</p>
                <p className="mt-1 text-[10px] tracking-widest text-muted-foreground uppercase">
                  {l}
                </p>
              </div>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {BADGES.map((b) => {
              const owned = progress.badges.includes(b.id);
              return (
                <span
                  key={b.id}
                  title={b.hint}
                  className={
                    owned
                      ? "rounded-full bg-primary/20 px-3 py-1 text-[11px] font-bold tracking-wide text-crimson uppercase"
                      : "rounded-full bg-white/6 px-3 py-1 text-[11px] font-bold tracking-wide text-muted-foreground/60 uppercase"
                  }
                >
                  {b.name}
                </span>
              );
            })}
          </div>
        </GlassCard>

        <div className="mt-5 space-y-3">
          <InfoRow
            icon={<Sparkles className="size-4" />}
            title="AI Superhero Coaching"
            value="Unlimited"
          />
          <InfoRow
            icon={<ShieldCheck className="size-4" />}
            title="Verified trainers only"
            value="Enabled"
          />
        </div>

        <div className="mt-8 space-y-3">
          <FlexButton variant="outline" onClick={() => setConfirm(true)}>
            <RotateCcw className="size-4" /> Reset Application
          </FlexButton>
          <FlexButton
            variant="ghost"
            onClick={() => {
              void signOut().then(() => {
                toast.success("Logged out of Genki.");
                navigate({ to: "/welcome" });
              });
            }}
          >
            <LogOut className="size-4" /> Logout
          </FlexButton>

        </div>
      </Screen>

      <AlertDialog open={confirm} onOpenChange={setConfirm}>
        <AlertDialogContent className="max-w-[20rem] rounded-3xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display uppercase">
              Reset everything?
            </AlertDialogTitle>
            <AlertDialogDescription>
              This clears your profile and all bookings from this device. It can&apos;t be
              undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2">
            <AlertDialogCancel className="rounded-2xl">Keep my data</AlertDialogCancel>
            <AlertDialogAction
              className="rounded-2xl"
              onClick={() => {
                resetApp();
                toast.success("Genki has been reset.");
                navigate({ to: "/onboarding" });
              }}
            >
              Reset
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <BottomNav />
    </>
  );
}

function InfoRow({
  icon,
  title,
  value,
}: {
  icon: React.ReactNode;
  title: string;
  value: string;
}) {
  return (
    <GlassCard className="flex items-center gap-3 p-4" whileHover={{ y: -2 }}>
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary/15 text-crimson">
        {icon}
      </span>
      <span className="min-w-0 flex-1 truncate text-sm font-semibold">{title}</span>
      <span className="shrink-0 text-xs text-muted-foreground">{value}</span>
    </GlassCard>
  );
}
