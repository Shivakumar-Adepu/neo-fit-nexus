/** Haptic-style feedback: real vibration when supported, silent no-op otherwise. */
export function haptic(pattern: number | number[] = 12) {
  if (typeof navigator === "undefined") return;
  try {
    navigator.vibrate?.(pattern);
  } catch {
    /* ignore */
  }
}

export const HAPTIC = {
  tap: 10,
  select: [8, 24, 8] as number[],
  start: [14, 40, 22] as number[],
  complete: [20, 60, 20, 60, 40] as number[],
};
