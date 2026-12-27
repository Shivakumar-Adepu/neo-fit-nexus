/**
 * Background alerts for booking status changes.
 *
 * Uses the browser's Notification API through a tiny service worker so alerts
 * still surface when Genki is not the active tab (or is installed to the home
 * screen). An embedded preview editor runs the app inside a cross-origin iframe where
 * permission prompts are silently rejected — that case is reported back to the
 * UI as `open-in-new-tab` instead of throwing.
 */

export type PushStatus =
  | "granted"
  | "denied"
  | "default"
  | "unsupported"
  | "open-in-new-tab";

const SW_URL = "/flex-notify-sw.js";
let swReady: Promise<ServiceWorkerRegistration | null> | null = null;

export function pushStatus(): PushStatus {
  if (typeof window === "undefined") return "unsupported";
  if (!("Notification" in window) || !("serviceWorker" in navigator)) return "unsupported";
  if (Notification.permission === "granted") return "granted";
  if (window.top !== window.self) return "open-in-new-tab";
  return Notification.permission === "denied" ? "denied" : "default";
}

function register() {
  if (!swReady) {
    swReady = navigator.serviceWorker
      .register(SW_URL, { scope: "/" })
      .catch(() => null);
  }
  return swReady;
}

/** Call from a click handler — browsers ignore permission requests without one. */
export async function enablePush(): Promise<PushStatus> {
  const s = pushStatus();
  if (s !== "default") {
    if (s === "granted") await register();
    return s;
  }
  const permission = await Notification.requestPermission();
  if (permission !== "granted") return permission === "denied" ? "denied" : "default";
  await register();
  return "granted";
}

let lastKey = "";
let lastAt = 0;

/** Fire a system notification; silently no-ops when permission is missing. */
export async function notifyPush(
  title: string,
  body: string,
  opts: { url?: string; tag?: string } = {},
) {
  if (pushStatus() !== "granted") return;
  const key = `${title}|${body}`;
  const now = Date.now();
  if (key === lastKey && now - lastAt < 4000) return; // de-dupe rapid repeats
  lastKey = key;
  lastAt = now;

  const payload: NotificationOptions = {
    body,
    tag: opts.tag ?? "flex-booking",
    icon: "/favicon.ico",
    badge: "/favicon.ico",
    data: { url: opts.url ?? "/bookings" },
    renotify: true,
  } as NotificationOptions;

  const reg = await register();
  if (reg?.showNotification) {
    await reg.showNotification(title, payload);
    return;
  }
  try {
    new Notification(title, payload);
  } catch {
    /* ignore */
  }
}
