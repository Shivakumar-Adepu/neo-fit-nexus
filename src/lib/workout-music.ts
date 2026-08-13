/**
 * Workout background music, synthesised in the browser with the Web Audio API
 * so no external audio asset (or licence) is needed for the pitch build.
 *
 *  - "upbeat"     → 124 BPM kick + off-beat bass pulse + bright arpeggio
 *  - "meditative" → slow drifting pad with a soft breathing swell
 */
export type MusicStyle = "upbeat" | "meditative";

const SCALE_UP = [261.63, 311.13, 349.23, 392.0, 466.16];
const SCALE_CALM = [174.61, 196.0, 220.0, 261.63];

export class WorkoutMusic {
  private ctx: AudioContext | null = null;
  private gain: GainNode | null = null;
  private timer: number | null = null;
  private step = 0;
  private style: MusicStyle = "upbeat";

  async start(style: MusicStyle) {
    this.stop();
    this.style = style;
    const Ctor: typeof AudioContext =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    const ctx = new Ctor();
    if (ctx.state === "suspended") await ctx.resume().catch(() => undefined);
    const gain = ctx.createGain();
    gain.gain.value = style === "upbeat" ? 0.16 : 0.12;
    gain.connect(ctx.destination);
    this.ctx = ctx;
    this.gain = gain;
    this.step = 0;

    const interval = style === "upbeat" ? 484 : 2400; // 124 BPM vs slow drift
    const tick = () => this.beat();
    tick();
    this.timer = window.setInterval(tick, interval);
  }

  private beat() {
    const ctx = this.ctx;
    const out = this.gain;
    if (!ctx || !out) return;
    const t = ctx.currentTime;
    const i = this.step++;

    if (this.style === "upbeat") {
      // kick
      if (i % 2 === 0) {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.frequency.setValueAtTime(140, t);
        o.frequency.exponentialRampToValueAtTime(45, t + 0.16);
        g.gain.setValueAtTime(0.9, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
        o.connect(g).connect(out);
        o.start(t);
        o.stop(t + 0.25);
      }
      // arpeggio
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "triangle";
      o.frequency.value = SCALE_UP[i % SCALE_UP.length] * (i % 8 < 4 ? 1 : 2);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.35, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
      o.connect(g).connect(out);
      o.start(t);
      o.stop(t + 0.36);
    } else {
      // slow pad swell — two detuned sines
      const base = SCALE_CALM[i % SCALE_CALM.length];
      [base, base * 1.5].forEach((f, n) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = "sine";
        o.frequency.value = f * (n === 1 ? 1.004 : 1);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.4, t + 1.1);
        g.gain.linearRampToValueAtTime(0.0001, t + 2.6);
        o.connect(g).connect(out);
        o.start(t);
        o.stop(t + 2.7);
      });
    }
  }

  setMuted(muted: boolean) {
    if (this.gain && this.ctx) {
      this.gain.gain.setTargetAtTime(
        muted ? 0 : this.style === "upbeat" ? 0.16 : 0.12,
        this.ctx.currentTime,
        0.1,
      );
    }
  }

  stop() {
    if (this.timer !== null) window.clearInterval(this.timer);
    this.timer = null;
    void this.ctx?.close().catch(() => undefined);
    this.ctx = null;
    this.gain = null;
  }
}
