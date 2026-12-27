import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { motion } from "motion/react";
import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, Dumbbell, Users } from "lucide-react";
import { toast } from "sonner";
import { Field, FlexButton, FlexInput, GlassCard, Screen } from "@/components/flex/ui";
import { signUp, type Role } from "@/lib/auth";
import type { Gender } from "@/lib/flex-data";
import { haptic, HAPTIC } from "@/lib/haptics";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/signup/$role")({
  head: () => ({
    meta: [
      { title: "Create Your Genki Account" },
      {
        name: "description",
        content:
          "Sign up to Genki as a trainer to accept doorstep jobs, or as a trainee to book coaches and train with AI workouts.",
      },
      { property: "og:title", content: "Create Your Genki Account" },
      { property: "og:description", content: "Join Genki in under a minute — trainer or trainee." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SignUp,
});

const TEACHES = [
  "Yoga",
  "Strength",
  "HIIT",
  "Dance Fitness",
  "Weight Loss",
  "Mobility",
  "Bodyweight",
  "Post-natal",
];

const GENDERS: { id: Gender; label: string }[] = [
  { id: "female", label: "Female" },
  { id: "male", label: "Male" },
  { id: "other", label: "Prefer not to say" },
];

const GOALS = ["Lose weight", "Build muscle", "Stay flexible", "Everyday energy"];

function SignUp() {
  const { role: raw } = Route.useParams();
  const isValidRole = raw === "trainer" || raw === "trainee";
  const role: Role = raw === "trainer" ? "trainer" : "trainee";
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [confirmEmail, setConfirmEmail] = useState<string | null>(null);
  // shared / trainee
  const [gender, setGender] = useState<Gender | null>(null);
  const [goal, setGoal] = useState("");
  // trainer
  const [teaches, setTeaches] = useState<string[]>([]);
  const [experience, setExperience] = useState("");
  const [city, setCity] = useState("");
  const [fee, setFee] = useState("");
  const [certification, setCertification] = useState("");
  const [bio, setBio] = useState("");

  const feeNum = Number(fee);
  const feeValid = fee.trim() !== "" && Number.isFinite(feeNum) && feeNum > 0;
  const base = name.trim().length > 1 && /\S+@\S+\.\S+/.test(email) && password.length >= 6;
  const valid =
    role === "trainer"
      ? base && teaches.length > 0 && experience.trim() !== "" && city.trim() !== "" && feeValid
      : base && !!gender;

  if (!isValidRole) {
    return (
      <Screen className="flex flex-col items-center justify-center gap-4 text-center">
        <h1 className="font-display text-3xl uppercase">Unknown account type</h1>
        <p className="max-w-xs text-sm text-muted-foreground">
          Choose whether you want to join Genki as a trainer or a trainee.
        </p>
        <Link to="/welcome" className="w-full max-w-xs">
          <FlexButton>Back to welcome</FlexButton>
        </Link>
      </Screen>
    );
  }

  function toggleTeach(t: string) {
    haptic(HAPTIC.tap);
    setTeaches((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));
  }

  async function submit(e?: React.FormEvent) {
    e?.preventDefault();
    if (!valid) {
      toast.error(
        role === "trainer"
          ? "Fill in your details, including what you teach, experience, city and a positive fee."
          : "Add your name, a valid email, a 6+ character password and pick an option.",
      );
      return;
    }
    setSubmitting(true);
    const res = await signUp({
      role,
      name: name.trim(),
      email,
      password,
      phone: phone.trim() || undefined,
      gender: gender ?? (role === "trainer" ? "male" : undefined),
      goal: role === "trainee" ? goal || undefined : undefined,
      trainer:
        role === "trainer"
          ? {
              teaches,
              experience: experience.trim(),
              city: city.trim(),
              fee: fee.trim(),
              certification: certification.trim(),
              bio: bio.trim(),
            }
          : undefined,
    });
    setSubmitting(false);
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    if (res.needsConfirmation) {
      haptic(HAPTIC.complete);
      setConfirmEmail(res.email);
      toast.success("Account created! Confirm your email, then log in.");
      return;
    }
    haptic(HAPTIC.complete);
    toast.success(
      role === "trainer"
        ? "You're live & available! Clients can now see and book you."
        : `Welcome to Genki, ${name.trim().split(" ")[0]}!`,
    );
    navigate({ to: role === "trainer" ? "/trainer/dashboard" : "/home" });
  }

  if (confirmEmail) {
    return (
      <Screen className="flex flex-col items-center justify-center gap-4 text-center">
        <span className="grid size-16 place-items-center rounded-full bg-success/15 text-success">
          <Check className="size-8" />
        </span>
        <h1 className="font-display text-3xl uppercase">Confirm your email</h1>
        <p className="max-w-xs text-sm text-muted-foreground">
          We sent a confirmation link to <strong className="text-foreground">{confirmEmail}</strong>.
          Once confirmed, log in and {role === "trainer" ? "your trainer profile will automatically go live." : "start training!"}
        </p>
        <Link to="/login" className="w-full max-w-xs">
          <FlexButton>Go to Log in</FlexButton>
        </Link>
      </Screen>
    );
  }

  const Icon = role === "trainer" ? Dumbbell : Users;

  return (
    <Screen>
      <div className="mb-5 flex items-center gap-3">
        <Link
          to="/welcome"
          aria-label="Go back"
          className="tap grid size-11 shrink-0 place-items-center rounded-2xl glass"
        >
          <ArrowLeft className="size-5" />
        </Link>
        <div>
          <p className="text-[10px] font-bold tracking-[0.25em] text-crimson uppercase">
            {role === "trainer" ? "Trainer sign-up" : "Trainee sign-up"}
          </p>
          <h1 className="font-display text-2xl uppercase">
            {role === "trainer" ? "Tell us what you coach" : "Your Genki profile"}
          </h1>
        </div>
        <span className="ml-auto grid size-11 place-items-center rounded-2xl grad-red">
          <Icon className="size-5 text-primary-foreground" />
        </span>
      </div>

      <form onSubmit={submit} className="space-y-5">
        <GlassCard initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>
          <Field label="Full name">
            <FlexInput
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Ananya Rao"
              className="h-14"
            />
          </Field>
          <div className="mt-4">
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
          </div>
          <div className="mt-4">
            <Field label="Phone (optional)">
              <FlexInput
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 …"
                inputMode="tel"
                className="h-14"
              />
            </Field>
          </div>
          <div className="mt-4">
            <Field label="Password">
              <FlexInput
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                autoComplete="new-password"
                className="h-14"
              />
            </Field>
          </div>
        </GlassCard>

        {role === "trainer" ? (
          <>
            <GlassCard initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>
              <p className="mb-3 text-xs font-bold tracking-[0.15em] text-muted-foreground uppercase">
                What do you teach?
              </p>
              <div className="flex flex-wrap gap-2">
                {TEACHES.map((t) => {
                  const on = teaches.includes(t);
                  return (
                    <motion.button
                      key={t}
                      type="button"
                      whileTap={{ scale: 0.95 }}
                      onClick={() => toggleTeach(t)}
                      aria-pressed={on}
                      className={cn(
                        "tap rounded-full px-4 py-2 text-xs font-bold tracking-wide uppercase",
                        on ? "grad-red text-primary-foreground" : "border border-border text-muted-foreground",
                      )}
                    >
                      {t}
                    </motion.button>
                  );
                })}
              </div>
            </GlassCard>

            <GlassCard initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>
              <Field label="Years of experience">
                <FlexInput
                  value={experience}
                  onChange={(e) => setExperience(e.target.value)}
                  placeholder="e.g. 5 years"
                  className="h-14"
                />
              </Field>
              <div className="mt-4">
                <Field label="City / service area">
                  <FlexInput
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. Hyderabad — Gachibowli"
                    className="h-14"
                  />
                </Field>
              </div>
              <div className="mt-4">
                <Field label="Fee per session (₹)">
                  <FlexInput
                    value={fee}
                    onChange={(e) => setFee(e.target.value)}
                    placeholder="e.g. 600"
                    inputMode="numeric"
                    className="h-14"
                  />
                </Field>
              </div>
              <div className="mt-4">
                <Field label="Certification (optional)">
                  <FlexInput
                    value={certification}
                    onChange={(e) => setCertification(e.target.value)}
                    placeholder="e.g. ACE CPT, RYT-200"
                    className="h-14"
                  />
                </Field>
              </div>
              <div className="mt-4">
                <Field label="Gender">
                  <div className="grid grid-cols-3 gap-2">
                    {GENDERS.map((g) => (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => setGender(g.id)}
                        aria-pressed={gender === g.id}
                        className={cn(
                          "tap rounded-2xl px-2 py-3 text-xs font-bold uppercase",
                          gender === g.id
                            ? "grad-red text-primary-foreground"
                            : "border border-border text-muted-foreground",
                        )}
                      >
                        {g.id === "other" ? "Other" : g.label}
                      </button>
                    ))}
                  </div>
                </Field>
              </div>
              <div className="mt-4">
                <Field label="Short bio">
                  <textarea
                    id="trainer-bio"
                    name="bio"
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    rows={3}
                    placeholder="How you coach, who you train best…"
                    className="w-full rounded-2xl border border-border bg-white/[0.03] p-4 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </Field>
              </div>
            </GlassCard>
          </>
        ) : (
          <>
            <GlassCard initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>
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
                        "tap flex w-full items-center justify-between rounded-2xl px-4 py-4 text-left text-base font-semibold",
                        active
                          ? "neon-border bg-primary/15 text-foreground"
                          : "border border-border bg-white/[0.03] text-muted-foreground",
                      )}
                    >
                      {g.label}
                      {active && (
                        <span className="grid size-6 place-items-center rounded-full grad-red">
                          <Check className="size-3.5 text-primary-foreground" />
                        </span>
                      )}
                    </motion.button>
                  );
                })}
              </div>
            </GlassCard>

            <GlassCard initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>
              <p className="mb-3 text-xs font-bold tracking-[0.15em] text-muted-foreground uppercase">
                Main goal (optional)
              </p>
              <div className="flex flex-wrap gap-2">
                {GOALS.map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGoal(goal === g ? "" : g)}
                    aria-pressed={goal === g}
                    className={cn(
                      "tap rounded-full px-4 py-2 text-xs font-bold tracking-wide uppercase",
                      goal === g ? "grad-red text-primary-foreground" : "border border-border text-muted-foreground",
                    )}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </GlassCard>
          </>
        )}

        <FlexButton
          type="button"
          disabled={submitting}
          loading={submitting}
          onClick={() => void submit()}
          className={cn(valid && "animate-glowpulse")}
        >
          {submitting ? "Creating account..." : "Create account"} <ArrowRight className="size-4" />
        </FlexButton>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already on Genki?{" "}
        <Link to="/login" className="font-bold text-crimson">
          Log in
        </Link>
      </p>
    </Screen>
  );
}
