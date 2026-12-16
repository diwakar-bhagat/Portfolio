import { useEffect, useState } from "react";

// The visit counts, served by a Cloudflare Pages Function (functions/api/visits.js) that keeps
// numbers in KV: one all-time total and one for today (India time). No cookies, nothing personal
// stored. Each browser session counts once.
// On the local dev server there is no function, so it shows sample numbers instead.

const SESSION_KEY = "visit-counted";

export type Visits = { total: number; today: number };

export function useVisits() {
  const [visits, setVisits] = useState<Visits | null>(null);
  useEffect(() => {
    const ctrl = new AbortController();
    let counted = false;
    try { counted = sessionStorage.getItem(SESSION_KEY) === "1"; } catch { /* private mode: count it */ }
    fetch("/api/visits", { method: counted ? "GET" : "POST", headers: { "x-visit": "1" }, signal: ctrl.signal })
      .then((r) => (r.ok && r.headers.get("content-type")?.includes("json") ? r.json() : Promise.reject(r.status)))
      .then((d: { count?: number; today?: number }) => {
        if (!counted) { try { sessionStorage.setItem(SESSION_KEY, "1"); } catch { /* ignore */ } }
        if (typeof d.count === "number" && d.count > 0) setVisits({ total: d.count, today: d.today ?? 0 });
      })
      // the counter is a nicety: on any failure it stays hidden. The local dev server has no
      // /api/visits, so there it shows sample numbers to preview the footer (never in the build).
      .catch(() => { if (import.meta.env.DEV) setVisits({ total: 1284, today: 12 }); });
    return () => ctrl.abort();
  }, []);
  return visits;
}

const n = new Intl.NumberFormat("en-US");

/** "12 today · 1,284 all time" */
export const visitsText = (v: Visits) => `${n.format(v.today)} today · ${n.format(v.total)} all time`;
export const visitsLabel = (v: Visits) =>
  `${n.format(v.today)} ${v.today === 1 ? "visit" : "visits"} today, ${n.format(v.total)} in all, counted without cookies`;
