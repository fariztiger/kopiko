import { useCallback, useEffect, useRef, useState } from "react";
import { FALLBACK_MYR, NETWORKS } from "./config";

/* ----------------------------- live MYR prices ---------------------------- */

const IDS = Array.from(new Set(NETWORKS.flatMap((n) => n.tokens.map((t) => t.cg)))).join(",");
const CACHE_KEY = "bmc:prices:v1";

interface PriceState {
  prices: Record<string, number>;
  live: boolean;
  loading: boolean;
  updatedAt: number | null;
}

function readCache(): { prices: Record<string, number>; at: number } | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function usePrices() {
  const [state, setState] = useState<PriceState>(() => {
    const c = readCache();
    return c
      ? { prices: { ...FALLBACK_MYR, ...c.prices }, live: Date.now() - c.at < 30 * 60_000, loading: false, updatedAt: c.at }
      : { prices: FALLBACK_MYR, live: false, loading: true, updatedAt: null };
  });

  const load = useCallback(async () => {
    setState((s) => ({ ...s, loading: true }));
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 8000);
      const res = await fetch(
        `https://api.coingecko.com/api/v3/simple/price?ids=${IDS}&vs_currencies=myr`,
        { signal: ctrl.signal },
      );
      clearTimeout(t);
      if (!res.ok) throw new Error("bad status");
      const json = await res.json();
      const prices: Record<string, number> = {};
      for (const id of IDS.split(",")) if (json[id]?.myr) prices[id] = json[id].myr;
      if (!Object.keys(prices).length) throw new Error("empty");
      const at = Date.now();
      try {
        localStorage.setItem(CACHE_KEY, JSON.stringify({ prices, at }));
      } catch {
        /* storage blocked (3rd-party iframe) */
      }
      setState({ prices: { ...FALLBACK_MYR, ...prices }, live: true, loading: false, updatedAt: at });
    } catch {
      setState((s) => ({ ...s, loading: false }));
    }
  }, []);

  useEffect(() => {
    load();
    const t = setInterval(load, 90_000);
    return () => clearInterval(t);
  }, [load]);

  return { ...state, refresh: load };
}

/* --------------------------------- misc ----------------------------------- */

export function useCopy(timeout = 1600) {
  const [copied, setCopied] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const copy = useCallback(
    async (text: string, key = "default") => {
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        try {
          document.execCommand("copy");
        } catch {
          /* ignore */
        }
        ta.remove();
      }
      setCopied(key);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(null), timeout);
    },
    [timeout],
  );

  return { copied, copy };
}

export function useNow(interval = 1000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), interval);
    return () => clearInterval(t);
  }, [interval]);
  return now;
}

export function useIsMobile() {
  return typeof navigator !== "undefined" && /android|iphone|ipad|ipod|mobile/i.test(navigator.userAgent);
}

export function useSystemDark() {
  const [dark, setDark] = useState(
    () => typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: dark)").matches,
  );
  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-color-scheme: dark)");
    if (!mq) return;
    const fn = (e: MediaQueryListEvent) => setDark(e.matches);
    mq.addEventListener("change", fn);
    return () => mq.removeEventListener("change", fn);
  }, []);
  return dark;
}
