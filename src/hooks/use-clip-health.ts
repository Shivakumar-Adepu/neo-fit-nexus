import { useCallback, useEffect, useRef, useState } from "react";

export type ClipHealth = "checking" | "ok" | "unreachable";

/**
 * Runtime health check for a hero demonstration clip.
 *
 * Issues a lightweight HEAD request (falling back to a ranged GET for CDNs that
 * reject HEAD) so we can tell the difference between "still buffering" and
 * "this URL is 404 / blocked", and expose an explicit retry.
 */
export function useClipHealth(url: string | undefined) {
  const [health, setHealth] = useState<ClipHealth>("checking");
  const [detail, setDetail] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  useEffect(() => {
    if (!url) return;
    let cancelled = false;
    setHealth("checking");
    setDetail(null);

    const probe = async () => {
      try {
        let res = await fetch(url, { method: "HEAD", cache: "no-store" });
        if (res.status === 405 || res.status === 501) {
          res = await fetch(url, {
            method: "GET",
            cache: "no-store",
            headers: { Range: "bytes=0-1" },
          });
        }
        if (cancelled) return;
        if (res.ok || res.status === 206) {
          setHealth("ok");
        } else {
          setHealth("unreachable");
          setDetail(`Clip request failed (HTTP ${res.status})`);
        }
      } catch (err) {
        if (cancelled) return;
        setHealth("unreachable");
        setDetail(err instanceof Error ? err.message : "Network error");
      }
    };

    void probe();
    return () => {
      cancelled = true;
    };
  }, [url, attempt]);

  const retry = useCallback(() => setAttempt((a) => a + 1), []);

  return { health, detail, retry, attempt };
}
