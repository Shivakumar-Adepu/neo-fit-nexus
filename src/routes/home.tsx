import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { ArrowUpRight, Bot, Flame, HomeIcon, Timer, TrendingUp } from "lucide-react";
import doorstepImg from "@/assets/doorstep.jpg";
import aiImg from "@/assets/ai-training.jpg";
import { BottomNav } from "@/components/flex/bottom-nav";
import { GlassCard, Screen, Skeleton } from "@/components/flex/ui";
import { useFlex, useHeroProgress } from "@/lib/flex-store";
import { rankFor } from "@/lib/heroes";

export const Route = createFileRoute("/home")({
  head: () => ({
    meta: [
      { title: "Home — Flex Fitness" },
      {
        name: "description",
        content:
          "Choose doorstep training with a certified human coach or Hero Mode — cinematic AI superhero workouts.",
      },
      { property: "og:title", content: "Home — Flex Fitness" },
      {
        property: "og:description",
        content: "Doorstep trainers or AI superhero missions — start your session in seconds.",
      },
    ],
  }),
  component: HomeScreen,
});

function HomeScreen() {
  const { hydrated, user, bookings } = useFlex();
  const { progress } = useHeroProgress();
  const rank = rankFor(progress.xp);
  const firstName = user?.name?.split(" ")[0] ?? "Athlete";

  return (
    <>
      <Screen>
        <div className="relative mb-7">
          <motion.div
            className="pointer-events-none absolute -top-10 right-0 size-40 rounded-full border border-primary/20"
            animate={{ rotate: 360 }}
            transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
          />
          {hydrated ? (
            <>
              <p className="text-xs font-bold tracking-[0.25em] text-crimson uppercase">
                Welcome back
              </p>
              <h1 className="mt-2 font-display text-4xl leading-none uppercase">
                {firstName}, time to <span className="text-grad">flex</span>
              </h1>
              <p className="mt-3 max-w-[18rem] text-sm text-muted-foreground">
                Your body keeps score. Pick a path below and put in the work today.
              </p>
            </>
          ) : (
            <div className="space-y-3">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-9 w-56" />
              <Skeleton className="h-4 w-64" />
            </div>
          )}
        </div>

        <div className="mb-7 grid grid-cols-3 gap-3">
          <StatCard
            icon={<Flame className="size-4" />}
            label="Streak"
            value={hydrated ? `${progress.streak}d` : "—"}
          />
          <StatCard
            icon={<Timer className="size-4" />}
            label="Sessions"
            value={hydrated ? String(bookings.length) : "—"}
          />
          <StatCard
            icon={<TrendingUp className="size-4" />}
            label="Rank"
            value={hydrated ? rank.current : "—"}
          />
        </div>

        <div className="space-y-5">
          <PathCard
            to="/doorstep"
            img={doorstepImg}
            icon={<HomeIcon className="size-4" />}
            kicker="Doorstep"
            title="Doorstep Training"
            desc="Book certified trainers to your home."
            cta="Book Now"
            delay={0}
          />
          <PathCard
            to="/online"
            img={aiImg}
            icon={<Bot className="size-4" />}
            kicker="Hero Mode"
            title="Online AI Training"
            desc="Train beside Kai Vector, Riya Pulse, Arjun Flow & Mira Nova. Earn XP and rank up."
            cta="Start Training"
            delay={0.1}
          />
        </div>
      </Screen>
      <BottomNav />
    </>
  );
}

function StatCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <GlassCard className="p-3.5" whileHover={{ y: -3 }}>
      <div className="mb-2 grid size-8 place-items-center rounded-xl bg-primary/15 text-crimson">
        {icon}
      </div>
      <p className="font-display text-lg leading-none">{value}</p>
      <p className="mt-1 text-[10px] tracking-widest text-muted-foreground uppercase">
        {label}
      </p>
    </GlassCard>
  );
}

function PathCard({
  to,
  img,
  icon,
  kicker,
  title,
  desc,
  cta,
  delay,
}: {
  to: string;
  img: string;
  icon: React.ReactNode;
  kicker: string;
  title: string;
  desc: string;
  cta: string;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, type: "spring", stiffness: 120, damping: 18 }}
      whileHover={{ y: -6, rotateX: 4, rotateY: -3 }}
      style={{ transformPerspective: 900 }}
      className="glass overflow-hidden rounded-3xl"
    >
      <Link to={to} className="block focus-visible:outline-none">
        <div className="relative h-40 overflow-hidden">
          <img
            src={img}
            alt={title}
            loading="lazy"
            width={768}
            height={512}
            className="size-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-card via-card/40 to-transparent" />
          <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-black/50 px-3 py-1 text-[10px] font-bold tracking-[0.15em] text-crimson uppercase backdrop-blur">
            {icon}
            {kicker}
          </span>
        </div>
        <div className="p-5 pt-3">
          <h2 className="font-display text-2xl uppercase">{title}</h2>
          <p className="mt-1.5 text-sm text-muted-foreground">{desc}</p>
          <span className="tap mt-4 inline-flex items-center gap-2 rounded-2xl grad-red px-5 py-3 text-sm font-bold text-primary-foreground">
            {cta} <ArrowUpRight className="size-4" />
          </span>
        </div>
      </Link>
    </motion.div>
  );
}
