import { useCallback, useEffect, useState } from "react";
import type { Gender } from "./flex-data";
import { saveUser } from "./flex-store";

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
  /** Local-only demo credential store — never a real secret vault. */
  password: string;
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
};

const ACCOUNTS_KEY = "flex.accounts";
const SESSION_KEY = "flex.session";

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
  window.dispatchEvent(new Event("flex:update"));
}

export function getAccounts(): Account[] {
  return read<Account[]>(ACCOUNTS_KEY, []);
}

export function getSession(): Session | null {
  return read<Session | null>(SESSION_KEY, null);
}

export function currentAccount(): Account | null {
  const s = getSession();
  if (!s?.accountId) return null;
  return getAccounts().find((a) => a.id === s.accountId) ?? null;
}

function writeSession(session: Session | null) {
  if (session) window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  else window.localStorage.removeItem(SESSION_KEY);
  emit();
}

export function signUp(input: Omit<Account, "id" | "createdAt">):
  | { ok: true; account: Account }
  | { ok: false; error: string } {
  const email = input.email.trim().toLowerCase();
  const all = getAccounts();
  if (all.some((a) => a.email === email)) {
    return { ok: false, error: "An account with this email already exists. Log in instead." };
  }
  const account: Account = {
    ...input,
    email,
    id: `${input.role}_${Date.now().toString(36)}`,
    createdAt: new Date().toISOString(),
  };
  window.localStorage.setItem(ACCOUNTS_KEY, JSON.stringify([account, ...all]));
  writeSession({ accountId: account.id, role: account.role, name: account.name, demo: false });
  if (account.role === "trainee") {
    saveUser({
      name: account.name,
      gender: account.gender ?? "other",
      joinedAt: account.createdAt,
    });
  }
  return { ok: true, account };
}

export function signIn(email: string, password: string):
  | { ok: true; account: Account }
  | { ok: false; error: string } {
  const account = getAccounts().find((a) => a.email === email.trim().toLowerCase());
  if (!account) return { ok: false, error: "No Flex account found for this email." };
  if (account.password !== password) return { ok: false, error: "Incorrect password. Try again." };
  writeSession({ accountId: account.id, role: account.role, name: account.name, demo: false });
  if (account.role === "trainee") {
    saveUser({
      name: account.name,
      gender: account.gender ?? "other",
      joinedAt: account.createdAt,
    });
  }
  return { ok: true, account };
}

/** Beta / demo mode — full access to either side with no account at all. */
export function startDemo(role: Role) {
  writeSession({ accountId: null, role, name: role === "trainer" ? "Demo Trainer" : "Demo Hero", demo: true });
  if (role === "trainee") {
    saveUser({ name: "Demo Hero", gender: "other", joinedAt: new Date().toISOString() });
  }
}

export function signOut() {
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
    window.addEventListener("flex:update", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("flex:update", sync);
      window.removeEventListener("storage", sync);
    };
  }, [sync]);

  return { ready, session, account };
}
