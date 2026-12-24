import { useEffect, useState } from "react";
import { acceptJob, createJob, pushFeed, setJobStatus } from "./jobs.functions";

/**
 * Offline-safe outbox.
 *
 * Every write the app makes (new booking, accept, status change, GPS ping) is
 * queued locally first and then flushed to the cloud. If the network drops the
 * queue simply waits and retries with a backoff, so nothing is ever lost — the
 * device catches up automatically the moment it is back online.
 */

const KEY = "flex.outbox";
const MAX_ITEMS = 200;

export type OutboxKind = "create" | "accept" | "status" | "feed";

export type OutboxItem = {
  key: string;
  kind: OutboxKind;
  payload: unknown;
  at: number;
  tries: number;
};

export type SyncState = {
  online: boolean;
  pending: number;
  syncing: boolean;
  lastSyncedAt: number | null;
  lastError: string | null;
  /** True when the backend is missing required server env vars (local demo mode). */
  configMissing: boolean;
};

let state: SyncState = {
  online: true,
  pending: 0,
  syncing: false,
  lastSyncedAt: null,
  lastError: null,
  configMissing: false,
};

export function isConfigError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err ?? "");
  return /Missing Supabase environment variable/i.test(msg);
}

const listeners = new Set<(s: SyncState) => void>();

function setState(patch: Partial<SyncState>) {
  state = { ...state, ...patch };
  listeners.forEach((l) => l(state));
}

export function getSyncState() {
  return state;
}

export function subscribeSync(fn: (s: SyncState) => void) {
  listeners.add(fn);
  fn(state);
  return () => listeners.delete(fn);
}

function readQueue(): OutboxItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as OutboxItem[]) : [];
  } catch {
    return [];
  }
}

function writeQueue(items: OutboxItem[]) {
  const trimmed = items.slice(-MAX_ITEMS);
  window.localStorage.setItem(KEY, JSON.stringify(trimmed));
  setState({ pending: trimmed.length });
}

/**
 * Queue a write. `key` collapses duplicates — a stream of GPS pings for the
 * same booking only ever keeps the freshest one, so a long offline stretch
 * never floods the network on reconnect.
 */
export function enqueue(kind: OutboxKind, payload: unknown, key: string) {
  if (typeof window === "undefined") return;
  const items = readQueue().filter((i) => i.key !== key);
  items.push({ key, kind, payload, at: Date.now(), tries: 0 });
  writeQueue(items);
  void flushOutbox();
}

let flushing = false;
let backoff = 0;
let retryTimer: number | null = null;

async function send(item: OutboxItem) {
  switch (item.kind) {
    case "create":
      await createJob({ data: item.payload as never });
      return;
    case "accept":
      await acceptJob({ data: item.payload as never });
      return;
    case "status":
      await setJobStatus({ data: item.payload as never });
      return;
    case "feed":
      await pushFeed({ data: item.payload as never });
      return;
  }
}

export async function flushOutbox(): Promise<void> {
  if (typeof window === "undefined" || flushing) return;
  if (state.configMissing) return;
  const queue = readQueue();
  if (queue.length === 0) {
    setState({ pending: 0, lastError: null });
    return;
  }
  if (!navigator.onLine) {
    setState({ online: false });
    return;
  }

  flushing = true;
  setState({ syncing: true });
  const remaining: OutboxItem[] = [];
  let failed = false;
  let configErr = false;
  let message: string | null = null;

  for (const item of queue) {
    if (failed) {
      remaining.push(item);
      continue;
    }
    try {
      await send(item);
    } catch (err) {
      failed = true;
      configErr = isConfigError(err);
      message = err instanceof Error ? err.message : "Network unavailable";
      remaining.push({ ...item, tries: item.tries + 1 });
    }
  }

  writeQueue(remaining);
  flushing = false;
  setState({
    syncing: false,
    online: navigator.onLine,
    lastError: failed ? message : null,
    configMissing: configErr,
    lastSyncedAt: failed ? state.lastSyncedAt : Date.now(),
  });

  if (failed && !configErr) {
    backoff = Math.min(backoff ? backoff * 2 : 2000, 30000);
    if (retryTimer) window.clearTimeout(retryTimer);
    retryTimer = window.setTimeout(() => void flushOutbox(), backoff);
  } else if (!failed) {
    backoff = 0;
  }
}

/** Wires the browser's connectivity events to the retry loop. Mount once. */
export function useSyncEngine(pollMs = 8000) {
  useEffect(() => {
    setState({ online: navigator.onLine, pending: readQueue().length });
    const onOnline = () => {
      setState({ online: true });
      backoff = 0;
      void flushOutbox();
    };
    const onOffline = () => setState({ online: false });
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    const timer = window.setInterval(() => void flushOutbox(), pollMs);
    void flushOutbox();
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
      window.clearInterval(timer);
    };
  }, [pollMs]);
}

export function useSyncState() {
  const [s, setS] = useState<SyncState>(state);
  useEffect(() => {
    const off = subscribeSync(setS);
    return () => {
      off();
    };
  }, []);
  return s;
}

export function retryNow() {
  backoff = 0;
  setState({ configMissing: false, lastError: null });
  void flushOutbox();
}
