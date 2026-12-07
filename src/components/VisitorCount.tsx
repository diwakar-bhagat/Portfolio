import { useEffect, useState } from "react";
import { analytics } from "../data/site";
import "./visitor-count.css";

// Visit counting with GoatCounter: no cookies, no personal data, no fingerprinting.
// It counts the page view and shows the site's public total, e.g. "2,481 visits".
// Off until `analytics.goatcounter` in src/data/site.ts holds your site code.

const code = analytics.goatcounter.trim();
const host = code ? `https://${code}.goatcounter.com` : "";

export function useGoatCounter() {
  useEffect(() => {
    if (!host || import.meta.env.DEV) return; // local visits never count
    if (document.querySelector("script[data-goatcounter]")) return;
    const s = document.createElement("script");
    s.async = true;
    s.src = "https://gc.zgo.at/count.js";
    s.dataset.goatcounter = `${host}/count`;
    document.head.appendChild(s);
  }, []);
}

export function useVisitTotal() {
  const [total, setTotal] = useState<number | null>(null);
  useEffect(() => {
    if (!host) return;
    const ctrl = new AbortController();
    fetch(`${host}/counter/TOTAL.json`, { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d: { count?: string }) => {
        const n = Number(String(d.count ?? "").replace(/\D/g, ""));
        if (Number.isFinite(n) && n > 0) setTotal(n);
      })
      .catch(() => {}); // the counter is a nicety: on any failure it stays hidden
    return () => ctrl.abort();
  }, []);
  return total;
}

// transitions.dev "number pop-in": each digit rises in on a spring, the last two staggered.
function PopNumber({ value }: { value: number }) {
  const text = value.toLocaleString("en-US");
  const digits = [...text];
  return (
    <span className="t-digit-group is-animating" aria-label={text}>
      {digits.map((ch, i) => {
        const fromEnd = digits.length - 1 - i;
        if (!/\d/.test(ch)) return <span key={i} className="t-digit" data-same="" aria-hidden>{ch}</span>;
        return (
          <span key={i} className="t-digit-slot" data-stagger={fromEnd === 1 ? "1" : fromEnd === 0 ? "2" : undefined} aria-hidden>
            <span className="t-digit">{ch}</span>
          </span>
        );
      })}
    </span>
  );
}

/** "2,481 visits, counted without cookies" once the total has loaded; nothing before or on failure. */
export function VisitorCount() {
  useGoatCounter();
  const total = useVisitTotal();
  if (!total) return null;
  return (
    <>
      {" · "}
      <span className="tabular-nums text-fg">
        <PopNumber value={total} />
      </span>{" "}
      {total === 1 ? "visit" : "visits"}, counted without cookies
    </>
  );
}

export const analyticsOn = Boolean(code);
