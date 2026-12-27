import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { motion } from "motion/react";
import { ArrowRight, Dumbbell, FlaskConical, LogIn, Users } from "lucide-react";
import { toast } from "sonner";
import { FlexButton, Screen } from "@/components/flex/ui";
import { homeFor, startDemo, type Role } from "@/lib/auth";
import { haptic, HAPTIC } from "@/lib/haptics";

export const Route = createFileRoute("/welcome")({
  head: () => ({
    meta: [
      { title: "Trainer or Trainee — Join Genki" },
      {
        name: "description",
        content:
          "Choose how you use Genki: coach clients as a certified trainer, or train with doorstep coaches and AI workouts as a trainee.",
      },
      { property: "og:title", content: "Trainer or Trainee — Join Genki" },
      {
        property: "og:description",
        content: "Pick your side of Genki — coach clients, or get coached. Demo mode needs no login.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Welcome,
});

const ROLES: {
  id: Role;
  label: string;
  icon: typeof Users;
  lines: [string, string];
}[] = [
  {
    id: "trainer",
    label: "I'm a Trainer",
    icon: Dumbbell,
    lines: [
      "A certified coach who travels to clients and takes doorstep sessions.",
      "You tell us what you teach, your experience and fee — then accept live booking requests.",
    ],
  },
  {
    id: "trainee",
    label: "I'm a Trainee",
    icon: Users,
    lines: [
      "Someone who wants to get fit at home, at their own pace.",
      "Book a real trainer to your door, or train live with AI superhero coaches.",
    ],
  },
];

function Welcome() {
  const navigate = useNavigate();

  function demo(role: Role) {
    haptic(HAPTIC.select);
    startDemo(role);
    toast.success(`Beta mode on — exploring Genki as a ${role}. No login needed.`);
    navigate({ to: homeFor(role) });
  }

  return (
    <Screen>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <span className="inline-flex items-center gap-2 rounded-full bg-primary/15 px-3 py-1 text-[11px] font-bold tracking-[0.2em] text-crimson uppercase">
          Welcome to Genki
        </span>
        <h1 className="mt-4 font-display text-4xl leading-none uppercase">
          How will you <span className="text-grad">Genki</span>?
        </h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Pick your side. You can switch any time from your profile.
        </p>
      </motion.div>

      <div className="mt-7 space-y-4">
        {ROLES.map(({ id, label, icon: Icon, lines }, i) => (
          <motion.div
            key={id}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.06 * i }}
            className="glass overflow-hidden rounded-[1.75rem] p-5"
          >
            <div className="flex items-start gap-3">
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl grad-red">
                <Icon className="size-6 text-primary-foreground" />
              </span>
              <div className="min-w-0">
                <h2 className="font-display text-xl uppercase">{label}</h2>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{lines[0]}</p>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{lines[1]}</p>
              </div>
            </div>
            <div className="mt-4 flex gap-2">
              <Link to="/signup/$role" params={{ role: id }} className="flex-1">
                <FlexButton onClick={() => haptic(HAPTIC.tap)}>
                  Continue <ArrowRight className="size-4" />
                </FlexButton>
              </Link>
              <button
                type="button"
                onClick={() => demo(id)}
                className="tap grid shrink-0 place-items-center rounded-2xl border border-border px-4 text-xs font-bold tracking-widest text-muted-foreground uppercase focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              >
                Demo
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="mt-6 space-y-3"
      >
        <div className="glass flex items-start gap-3 rounded-3xl p-4">
          <FlaskConical className="mt-0.5 size-5 shrink-0 text-crimson" />
          <div>
            <p className="font-display text-base uppercase">Demo / Beta mode</p>
            <p className="text-xs text-muted-foreground">
              Tap “Demo” on either card to run the entire app — bookings, tracking and hero
              workouts — with no login at all.
            </p>
          </div>
        </div>

        <Link
          to="/login"
          className="tap flex items-center justify-center gap-2 rounded-2xl border border-border py-4 text-sm font-bold tracking-widest uppercase focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <LogIn className="size-4 text-crimson" /> I already have an account
        </Link>
      </motion.div>
    </Screen>
  );
}
