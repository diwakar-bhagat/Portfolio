// Fetches my public GitHub contribution calendar once, at build time, into src/data/contribs.json.
// The README garden (src/readme/art.ts) grows a plant for every active day. No token needed: this
// is the same public calendar shown on my profile. On failure the last good copy is kept.
import { existsSync, writeFileSync } from "node:fs";

const user = "diwakar-bhagat";
const out = new URL("../src/data/contribs.json", import.meta.url);
try {
  const res = await fetch(`https://github.com/users/${user}/contributions`, { headers: { "User-Agent": "portfolio-build" } });
  if (!res.ok) throw new Error(`GitHub ${res.status}`);
  const html = await res.text();
  const days = [...html.matchAll(/data-date="(\d{4}-\d{2}-\d{2})"[^>]*data-level="(\d)"/g)]
    .map((m) => ({ date: m[1], level: Number(m[2]) }))
    .sort((a, b) => a.date.localeCompare(b.date));
  if (days.length < 300) throw new Error(`only ${days.length} days found`);
  writeFileSync(out, JSON.stringify(days) + "\n");
  console.log(`[contribs] wrote ${days.length} days, ${days.filter((d) => d.level > 0).length} active`);
} catch (err) {
  if (existsSync(out)) console.warn(`[contribs] fetch failed (${err.message}); keeping the existing calendar`);
  else { writeFileSync(out, "[]\n"); console.warn(`[contribs] fetch failed (${err.message}); the garden will be empty`); }
}
