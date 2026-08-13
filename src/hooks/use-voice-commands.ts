import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Real-time voice control for the workout player.
 *
 * Supported phrases (loose matching, so natural speech works):
 *   "please stop now"            → stop
 *   "please start"               → start
 *   "please repeat the last step"→ repeat
 *   "please move to the next step" → next
 */
export type VoiceCommand = "stop" | "start" | "repeat" | "next";

type Handlers = Record<VoiceCommand, () => void>;

type SR = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onend: (() => void) | null;
  onerror: ((e: { error?: string }) => void) | null;
};

function getRecognitionCtor(): (new () => SR) | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: new () => SR;
    webkitSpeechRecognition?: new () => SR;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function matchCommand(raw: string): VoiceCommand | null {
  const t = raw.toLowerCase().replace(/[^a-z ]/g, " ").replace(/\s+/g, " ").trim();
  if (!t) return null;
  if (/(next step|move to the next|move on|skip)/.test(t)) return "next";
  if (/(repeat|last step|previous step|again please|go back)/.test(t)) return "repeat";
  if (/(stop|pause|hold on|wait)/.test(t)) return "stop";
  if (/(start|resume|continue|begin|go on)/.test(t)) return "start";
  return null;
}

export function useVoiceCommands(handlers: Handlers, enabled: boolean) {
  const ref = useRef<SR | null>(null);
  const cb = useRef(handlers);
  cb.current = handlers;
  const [listening, setListening] = useState(false);
  const [supported, setSupported] = useState(false);
  const [heard, setHeard] = useState<string>("");

  useEffect(() => setSupported(getRecognitionCtor() !== null), []);

  const stopListening = useCallback(() => {
    ref.current?.abort();
    ref.current = null;
    setListening(false);
  }, []);

  useEffect(() => {
    if (!enabled) {
      stopListening();
      return;
    }
    const Ctor = getRecognitionCtor();
    if (!Ctor) return;
    let closed = false;
    const rec = new Ctor();
    rec.continuous = true;
    rec.interimResults = false;
    rec.lang = "en-IN";
    rec.onresult = (e) => {
      const last = e.results[e.results.length - 1];
      const text = last?.[0]?.transcript ?? "";
      const cmd = matchCommand(text);
      if (!cmd) return;
      setHeard(text.trim());
      cb.current[cmd]?.();
    };
    rec.onerror = () => undefined;
    rec.onend = () => {
      // Chrome ends the stream periodically — restart while still enabled.
      if (!closed) {
        try {
          rec.start();
        } catch {
          setListening(false);
        }
      }
    };
    try {
      rec.start();
      ref.current = rec;
      setListening(true);
    } catch {
      setListening(false);
    }
    return () => {
      closed = true;
      rec.onend = null;
      rec.abort();
      ref.current = null;
      setListening(false);
    };
  }, [enabled, stopListening]);

  return { listening, supported, heard };
}
