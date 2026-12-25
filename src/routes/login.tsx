import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { motion } from "motion/react";
import { useState } from "react";
import { ArrowRight, Eye, EyeOff, LogIn } from "lucide-react";
import { toast } from "sonner";
import { Field, FlexButton, FlexInput, GlassCard, Screen } from "@/components/flex/ui";
import { signIn } from "@/lib/auth";
import { haptic, HAPTIC } from "@/lib/haptics";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Log In — Flex" },
      {
        name: "description",
        content: "Log in to Flex to manage doorstep bookings, trainer jobs and AI superhero workouts.",
      },
      { property: "og:title", content: "Log In — Flex" },
      { property: "og:description", content: "Access your Flex trainer or trainee account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Login,
});

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(e?: React.FormEvent) {
    e?.preventDefault();
    if (!email.trim() || !password) {
      toast.error("Enter your email and password.");
      return;
    }
    setBusy(true);
    const res = await signIn(email, password);
    setBusy(false);
    if (!res.ok) {
      haptic(HAPTIC.tap);
      toast.error(res.error);
      return;
    }
    haptic(HAPTIC.complete);
    toast.success(`Welcome back, ${res.account.name.split(" ")[0]}!`);
    navigate({ to: res.account.role === "trainer" ? "/trainer/dashboard" : "/home" });
  }

  return (
    <Screen>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <span className="inline-flex items-center gap-2 rounded-full bg-primary/15 px-3 py-1 text-[11px] font-bold tracking-[0.2em] text-crimson uppercase">
          <LogIn className="size-3" /> Log in
        </span>
        <h1 className="mt-4 font-display text-4xl leading-none uppercase">
          Welcome back to <span className="text-grad">Flex</span>
        </h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Trainer or trainee — one login, the right dashboard.
        </p>
      </motion.div>

      <form onSubmit={submit} className="mt-7 space-y-5">
        <GlassCard initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
          <Field label="Email">
            <FlexInput
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@email.com"
              autoComplete="email"
              className="h-14"
            />
          </Field>
          <div className="mt-4">
            <Field label="Password">
              <div className="relative">
                <FlexInput
                  type={show ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  className="h-14 pr-12"
                />
                <button
                  type="button"
                  aria-label={show ? "Hide password" : "Show password"}
                  onClick={() => setShow((s) => !s)}
                  className="tap absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground"
                >
                  {show ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
                </button>
              </div>
            </Field>
          </div>
        </GlassCard>

        <FlexButton type="button" disabled={busy} onClick={() => submit()} className="animate-glowpulse">
          Log in <ArrowRight className="size-4" />
        </FlexButton>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        New here?{" "}
        <Link to="/welcome" className="font-bold text-crimson">
          Create an account
        </Link>
      </p>
    </Screen>
  );
}
