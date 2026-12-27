import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { Gender } from "./flex-data";
import { saveUser } from "./flex-store";
import { upsertTrainerProfile } from "./trainers";

export type Role = "trainer" | "trainee";

export type TrainerProfile = {
  /** What the trainer teaches — e.g. Yoga, Strength, Dance. */
  teaches: string[];
  experience: string;
  city: string;
  fee: string;
  certification: string;
  bio: string;
};

export type Account = {
  id: string;
  role: Role;
  name: string;
  email: string;
  phone?: string;
  gender?: Gender;
  goal?: string;
  trainer?: TrainerProfile;
  createdAt: string;
};

export type Session = {
  accountId: string | null;
  role: Role;
  name: string;
  demo: boolean;
  email?: string;
};

const SESSION_KEY = "flex.session";
const PENDING_PROFILE_KEY = "flex.pending_profile";

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function emit() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event("flex:update"));
}

export function getSession(): Session | null {
  return read<Session | null>(SESSION_KEY, null);
}

export function currentAccount(): Account | null {
  const s = getSession();
  if (!s?.accountId) return null;
  return {
    id: s.accountId,
    role: s.role,
    name: s.name,
    email: s.email ?? "",
    createdAt: new Date().toISOString(),
  };
}

function writeSession(session: Session | null) {
  if (typeof window === "undefined") return;
  if (session) window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  else window.localStorage.removeItem(SESSION_KEY);
  emit();
}

type PendingProfile = {
  role: Role;
  name: string;
  email: string;
  phone?: string;
  gender?: Gender;
  goal?: string;
  trainer?: TrainerProfile;
};

async function persistProfileAndTrainer(userId: string, input: PendingProfile) {
  const { error: profErr } = await supabase.from("profiles").upsert(
    {
      id: userId,
      role: input.role,
      name: input.name,
      phone: input.phone ?? null,
      gender: input.gender ?? null,
      goal: input.goal ?? null,
    },
    { onConflict: "id" },
  );
  if (profErr) throw new Error(profErr.message);

  if (input.role === "trainer" && input.trainer) {
    const feeNum = Number(input.trainer.fee);
    await upsertTrainerProfile({
      user_id: userId,
      name: input.name,
      phone: input.phone ?? null,
      gender: input.gender ?? "male",
      teaches: input.trainer.teaches,
      experience: input.trainer.experience,
      city: input.trainer.city,
      fee: Number.isFinite(feeNum) && feeNum > 0 ? Math.round(feeNum) : 500,
      certification: input.trainer.certification || null,
      bio: input.trainer.bio || null,
      // Newly joined trainers are immediately active & available!
      is_active: true,
      is_available: true,
    });
  }
}

async function hydrateFromSupabaseUser(userId: string, email?: string | null): Promise<Session | null> {
  // Complete any profile/trainer row saved before email confirmation.
  const pending = read<PendingProfile | null>(PENDING_PROFILE_KEY, null);
  if (pending && (!email || pending.email.toLowerCase() === email.toLowerCase())) {
    try {
      await persistProfileAndTrainer(userId, pending);
      window.localStorage.removeItem(PENDING_PROFILE_KEY);
    } catch {
      /* will retry on next login if transient */
    }
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle();

  if (!profile) return null;

  const role: Role = profile.role === "trainer" ? "trainer" : "trainee";
  const session: Session = {
    accountId: userId,
    role,
    name: profile.name,
    email: email ?? undefined,
    demo: false,
  };
  writeSession(session);
  saveUser({
    name: profile.name,
    gender: (profile.gender as Gender) ?? "other",
    joinedAt: profile.created_at,
  });
  return session;
}

function friendlyAuthError(message: string): string {
  if (/failed to fetch|networkerror|load failed/i.test(message)) {
    return "Cannot reach the authentication server right now. Check your internet connection and try again.";
  }
  if (/invalid login credentials/i.test(message)) {
    return "Invalid email or password. Double-check and try again.";
  }
  if (/email not confirmed/i.test(message)) {
    return "Please confirm your email address from the inbox link before logging in.";
  }
  return message;
}

/** Real Supabase Auth sign-up. Trainers automatically appear live & available. */
export async function signUp(input: {
  role: Role;
  name: string;
  email: string;
  password: string;
  phone?: string;
  gender?: Gender;
  goal?: string;
  trainer?: TrainerProfile;
}): Promise<
  | { ok: true; account: Account; needsConfirmation?: false }
  | { ok: true; needsConfirmation: true; email: string }
  | { ok: false; error: string }
> {
  const email = input.email.trim().toLowerCase();
  const { data, error } = await supabase.auth.signUp({
    email,
    password: input.password,
  });
  if (error) return { ok: false, error: friendlyAuthError(error.message) };
  if (!data.user) return { ok: false, error: "Could not create account. Try again." };

  const pending: PendingProfile = {
    role: input.role,
    name: input.name.trim(),
    email,
    phone: input.phone,
    gender: input.gender,
    goal: input.goal,
    trainer: input.trainer,
  };

  if (!data.session) {
    // Email confirmation enabled — save non-sensitive profile to auto-activate on first login.
    window.localStorage.setItem(PENDING_PROFILE_KEY, JSON.stringify(pending));
    return { ok: true, needsConfirmation: true, email };
  }

  try {
    await persistProfileAndTrainer(data.user.id, pending);
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Could not save profile details.",
    };
  }

  const session: Session = {
    accountId: data.user.id,
    role: input.role,
    name: pending.name,
    email,
    demo: false,
  };
  writeSession(session);
  saveUser({
    name: pending.name,
    gender: pending.gender ?? "other",
    joinedAt: new Date().toISOString(),
  });

  return {
    ok: true,
    account: {
      id: data.user.id,
      role: input.role,
      name: pending.name,
      email,
      phone: pending.phone,
      gender: pending.gender,
      goal: pending.goal,
      trainer: pending.trainer,
      createdAt: new Date().toISOString(),
    },
  };
}

/** Real Supabase Auth sign-in. */
export async function signIn(
  email: string,
  password: string,
): Promise<{ ok: true; account: Account } | { ok: false; error: string }> {
  const cleanEmail = email.trim().toLowerCase();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: cleanEmail,
    password,
  });
  if (error) return { ok: false, error: friendlyAuthError(error.message) };
  if (!data.user) return { ok: false, error: "Could not log in. Try again." };

  const session = await hydrateFromSupabaseUser(data.user.id, data.user.email);
  if (!session) {
    // Fallback if user confirmed email on a different device.
    const fallback: Session = {
      accountId: data.user.id,
      role: "trainee",
      name: cleanEmail.split("@")[0] || "Genki User",
      email: cleanEmail,
      demo: false,
    };
    writeSession(fallback);
    return {
      ok: true,
      account: {
        id: data.user.id,
        role: "trainee",
        name: fallback.name,
        email: cleanEmail,
        createdAt: new Date().toISOString(),
      },
    };
  }

  return {
    ok: true,
    account: {
      id: data.user.id,
      role: session.role,
      name: session.name,
      email: cleanEmail,
      createdAt: new Date().toISOString(),
    },
  };
}

/** Preview / guest mode — does NOT create database rows or fake trainers. */
export function startDemo(role: Role) {
  writeSession({
    accountId: null,
    role,
    name: role === "trainer" ? "Guest Trainer" : "Guest Trainee",
    demo: true,
  });
  if (role === "trainee") {
    saveUser({ name: "Guest Trainee", gender: "other", joinedAt: new Date().toISOString() });
  }
}

export async function signOut() {
  await supabase.auth.signOut().catch(() => undefined);
  writeSession(null);
}

export function homeFor(role: Role) {
  return role === "trainer" ? "/trainer/dashboard" : "/home";
}

export function useSession() {
  const [ready, setReady] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [account, setAccount] = useState<Account | null>(null);

  const sync = useCallback(() => {
    setSession(getSession());
    setAccount(currentAccount());
  }, []);

  useEffect(() => {
    sync();
    setReady(true);

    // Keep local session aligned with Supabase Auth session across refreshes.
    void supabase.auth.getSession().then(({ data }) => {
      if (data.session?.user) {
        void hydrateFromSupabaseUser(data.session.user.id, data.session.user.email).then(() =>
          sync(),
        );
      }
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, authSession) => {
      if (authSession?.user) {
        void hydrateFromSupabaseUser(authSession.user.id, authSession.user.email).then(() =>
          sync(),
        );
      } else if (getSession() && !getSession()?.demo) {
        writeSession(null);
        sync();
      }
    });

    window.addEventListener("flex:update", sync);
    window.addEventListener("storage", sync);
    return () => {
      sub.subscription.unsubscribe();
      window.removeEventListener("flex:update", sync);
      window.removeEventListener("storage", sync);
    };
  }, [sync]);

  return { ready, session, account };
}
