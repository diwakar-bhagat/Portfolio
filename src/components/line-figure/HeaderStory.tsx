import { useEffect, useRef } from "react";
import "./line-figure.css";
import { BOIL, cadence, gaitFeet, knee } from "./gait";

// The figure's story on the homepage. Original drawing code; the storyline follows Benji Taylor's
// site (benji.org), timed from recordings of it. Everything is drawn live in one overlay over the
// page column, so he can travel from the header down to the list and back.
//
// On a new day or a new browser session:
//   1. Entrance, one of two: crouched in the empty date spot and standing up, or hanging below the
//      header line and pulling himself up onto it.
//   2. He idles, then ambles right in small steps to the end of the line.
//   3. Sits at the end with his feet on the line, then swings his legs over the edge and dangles them.
//   4. Gets up, reaches past the edge; the date is in his hands. He walks left pulling it into place.
//   5. If the newest item hasn't been marked yet: he climbs down the right margin to its row, walks
//      to it, bends over and writes "New" beside it, then climbs back up.
//   6. He walks to his seat just before the date and sits, legs swinging. Later a paper plane lands.
// Otherwise he is simply sitting there. While sitting: he follows the cursor, blinks, leans back now
// and then. Pauses off screen and in background tabs. Reduced motion: seated, everything in place.
//
// The page marks the pieces he works with: data-story="line" (the header with the hairline),
// "date" (the date text), "new" (where "New" goes), "main" (the column the overlay covers).

export type P = [number, number];

// ---------- pencil helpers ----------
let seed = 1;
/** Seed the pencil wobble (each drawing gets its own). Shared by every figure on the page. */
export const setSeed = (n: number) => { seed = n; };
const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const jit = (a: number) => (rand() - 0.5) * 2 * a;
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const ease = (t: number) => { const c = clamp01(t); return c * c * (3 - 2 * c); };
const fmt = (pts: P[]) => "M" + pts.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join("L");
export function scribble(pts: P[], amp = BOIL, steps = 3): string {
  const out: P[] = [];
  for (let i = 0; i < pts.length - 1; i++)
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      out.push([lerp(pts[i][0], pts[i + 1][0], t) + jit(amp), lerp(pts[i][1], pts[i + 1][1], t) + jit(amp)]);
    }
  const z = pts[pts.length - 1];
  out.push([z[0] + jit(amp), z[1] + jit(amp)]);
  return fmt(out);
}
export function loop([cx, cy]: P, r: number, amp = 0.12): string {
  const pts: P[] = [];
  const s0 = rand() * Math.PI * 2;
  for (let i = 0; i <= 14; i++) {
    const a = s0 + (i / 14) * Math.PI * 2.08;
    pts.push([cx + Math.cos(a) * (r + jit(amp)), cy + Math.sin(a) * (r + jit(amp))]);
  }
  return fmt(pts);
}

// ---------- the body: a few key poses, blended ----------
// Local coordinates, facing right, (0,0) = the point on the line under him; +y is down.
export type J = { hip: P; neck: P; head: P; shoulder: P; elbow: P; hand: P; k1: P; f1: P; k2: P; f2: P };
export const mix = (poses: [J, number][]): J => {
  const total = poses.reduce((a, [, w]) => a + w, 0) || 1;
  const out = {} as J;
  for (const key of Object.keys(poses[0][0]) as (keyof J)[]) {
    let x = 0, y = 0;
    for (const [p, w] of poses) { x += p[key][0] * w; y += p[key][1] * w; }
    out[key] = [x / total, y / total];
  }
  return out;
};
const up = (hip: P, len: number, back: number): P => [hip[0] - Math.sin(back) * len, hip[1] - Math.cos(back) * len];

export function sitPose(swing: number, lean: number): J {
  const hip: P = [0.5, -1.5], back = lerp(0.08, -0.5, lean);
  const neck = up(hip, 14, -back), shoulder = up(hip, 11.5, -back);
  const hand: P = lean > 0.5 ? [-7.5, -0.6] : [7.5, -2.2];
  const sw = (ph: number) => 0.18 + 0.32 * Math.sin(swing + ph);
  const k1: P = [7.8, 0.6], k2: P = [7, 0.9];
  return { hip, neck, head: [neck[0] + 1.2, neck[1] - 4.6], shoulder, elbow: [(shoulder[0] + hand[0]) / 2 + 2, (shoulder[1] + hand[1]) / 2 + 1.2], hand,
    k1, f1: [k1[0] + Math.sin(sw(0)) * 10.5, k1[1] + Math.cos(sw(0)) * 10.5], k2, f2: [k2[0] + Math.sin(sw(2.1)) * 10.5, k2[1] + Math.cos(sw(2.1)) * 10.5] };
}
export function kneesUpPose(): J { // sitting with feet on the line, knees up
  const hip: P = [0, -1.5], neck = up(hip, 14, -0.12), shoulder = up(hip, 11.5, -0.12);
  return { hip, neck, head: [neck[0] + 1.2, neck[1] - 4.6], shoulder, elbow: [shoulder[0] + 3.5, shoulder[1] + 3], hand: [6, -6.5], k1: [6, -7], f1: [10, 0], k2: [5, -6.4], f2: [9, 0] };
}
export function standPose(dist: number, walking: boolean, reach: number): J {
  // walking: planted-foot gait over `dist` px walked; knees solved by two-bone IK
  const [a, b] = walking ? gaitFeet(dist) : [{ dx: 1.8, lift: 0 }, { dx: -0.6, lift: 0 }];
  const bob = walking ? Math.max(a.lift, b.lift) * 0.18 : 0; // a slight rise as a foot passes under him
  const h: P = [1, -13 - bob];
  const neck = up(h, 14, -0.04), shoulder = up(h, 11.5, -0.04);
  const swingArm = walking ? (a.dx - b.dx) * 0.35 : 0; // arm swings opposite the near leg
  const rest: P = [h[0] + 1.5 - swingArm, h[1] - 1], out: P = [shoulder[0] + 8.5, shoulder[1] + 4];
  const hand: P = [lerp(rest[0], out[0], reach), lerp(rest[1], out[1], reach)];
  const f1: P = [a.dx, -a.lift], f2: P = [b.dx, -b.lift];
  return { hip: h, neck, head: [neck[0] + 1.2, neck[1] - 4.6], shoulder, elbow: [(shoulder[0] + hand[0]) / 2 + lerp(1, -0.4, reach), (shoulder[1] + hand[1]) / 2 + 1.2], hand,
    k1: knee(h, f1), f1, k2: knee(h, f2), f2 };
}
export function crouchPose(): J {
  const hip: P = [-1.5, -5.5], neck = up(hip, 13.5, 0.55), shoulder = up(hip, 11, 0.55);
  return { hip, neck, head: [neck[0] + 1.8, neck[1] - 4.2], shoulder, elbow: [shoulder[0] + 2.5, shoulder[1] + 3.5], hand: [3.5, -6], k1: [3, -8.5], f1: [2, 0], k2: [2.2, -8], f2: [0.4, 0] };
}
export function hangPose(t: number, effort: number): J { // hanging by his hands from the line above him
  const bob = Math.sin(t / 220) * 0.8 * effort;
  const hip: P = [0.3, 19 + bob], neck: P = [0.2, 7 + bob], shoulder: P = [0.2, 8.5 + bob];
  return { hip, neck, head: [1, 3.2 + bob], shoulder, elbow: [1.8, 4.2 + bob * 0.5], hand: [1.2, -0.3],
    k1: [1.4, 26.5 + bob], f1: [2.2, 34 + bob + Math.sin(t / 300) * 0.8], k2: [-0.4, 27 + bob], f2: [-0.6, 35 + bob - Math.sin(t / 300) * 0.8] };
}
export function bendPose(write: number): J { // standing, bent over, writing on the row in front of him
  const hip: P = [0, -12.5], neck = up(hip, 13.5, 0.95), shoulder = up(hip, 11, 0.95);
  const tip: P = [10.5 + Math.sin(write * 9) * 1.4, -1.5 + Math.cos(write * 13) * 0.8];
  return { hip, neck, head: [neck[0] + 3, neck[1] - 2.4], shoulder, elbow: [(shoulder[0] + tip[0]) / 2, (shoulder[1] + tip[1]) / 2 + 1.5], hand: tip, k1: [0.8, -6.2], f1: [0.2, 0], k2: [-0.5, -6.2], f2: [-1.6, 0] };
}

const HANG_DROP = 35; // hanging by his hands, his feet are this far below them
const shift = (j: J, dy: number): J => Object.fromEntries(Object.entries(j).map(([k, p]) => [k, [p[0], p[1] + dy]])) as J;

type Body = { x: number; y: number; face: number; j: J; look: P; t: number; pencil: boolean };
export function draw({ x, y, face, j, look, t, pencil }: Body) {
  const o = (p: P): P => [x + face * p[0], y + p[1]];
  const lx = Math.max(-1, Math.min(1, look[0] / 120)), ly = Math.max(-1, Math.min(1, look[1] / 120));
  const head: P = [j.head[0] + lx * 0.8 * face, j.head[1] + ly * 0.4];
  const blink = t % 4200 < 120;
  const ex = head[0] + 0.6 + lx * 1.4 * face, ey = head[1] - 0.3 + ly * 0.9;
  const torsoMid: P = [lerp(j.hip[0], j.neck[0], 0.45), lerp(j.hip[1], j.neck[1], 0.45)];
  const hand = o(j.hand);
  return {
    farLeg: scribble([j.hip, j.k2, j.f2].map(o)),
    farShoe: scribble([j.f2, [j.f2[0] + 3, j.f2[1] + 0.35] as P].map(o), 0.22, 2),
    torso: scribble([j.hip, torsoMid, j.neck].map(o)),
    nearLeg: scribble([j.hip, j.k1, j.f1].map(o)),
    nearShoe: scribble([j.f1, [j.f1[0] + 3.1, j.f1[1] + 0.3] as P].map(o), 0.22, 2),
    arm: scribble([j.shoulder, j.elbow, j.hand].map(o)),
    head: loop(o(head), 4.1),
    hair: scribble(([[-3.6, -1.8], [-1.4, -4.4], [1.6, -4.2], [3.8, -2.4]] as P[]).map((d) => o([head[0] + d[0], head[1] + d[1]])), 0.45, 2),
    eyeA: blink ? scribble([o([ex - 1.4, ey]), o([ex - 0.4, ey])], 0.1, 1) : loop(o([ex - 0.9, ey]), 0.38, 0.05),
    eyeB: blink ? scribble([o([ex + 0.9, ey]), o([ex + 1.9, ey])], 0.1, 1) : loop(o([ex + 1.4, ey]), 0.38, 0.05),
    pencil: pencil ? scribble([hand, [hand[0] + face * 1.6, hand[1] + 3.2]], 0.12, 2) : "",
  };
}

// "New", handwritten: one continuous pencil line (local units, baseline at y = 0, ~20 x 8)
const NEW_PATH: P[] = [
  [0, 0], [0.2, -7.5], [4.6, 0], [4.8, -7.6], // N
  [6.6, -2.6], [9.6, -3.2], [9.2, -5.4], [7.4, -5.6], [6.4, -3.6], [7.1, -0.4], [9.6, -0.2], [10.4, -1], // e
  [11.2, -5.4], [12.6, -0.2], [14.6, -4.6], [16.4, -0.2], [18.4, -5.8], // w
];
const NEW_LEN = NEW_PATH.reduce((a, p, i) => (i ? a + Math.hypot(p[0] - NEW_PATH[i - 1][0], p[1] - NEW_PATH[i - 1][1]) : 0), 0);
function newPartial(at: P, k: number): string {
  // the first k of the path's length, so the word appears as it is written
  let left = NEW_LEN * clamp01(k);
  const pts: P[] = [NEW_PATH[0]];
  for (let i = 1; i < NEW_PATH.length && left > 0; i++) {
    const a = NEW_PATH[i - 1], b = NEW_PATH[i], seg = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (seg <= left) { pts.push(b); left -= seg; } else { const f = left / seg; pts.push([lerp(a[0], b[0], f), lerp(a[1], b[1], f)]); left = 0; }
  }
  if (pts.length < 2) return "";
  return scribble(pts.map(([x, y]) => [at[0] + x * 0.95, at[1] + y * 0.95] as P), 0.12, 2);
}

// ---------- the paper plane ----------
export function planeAt(p: number, from: P, to: P): { pos: P; ang: number } {
  const c1: P = [from[0] - 60, from[1] - 40], c2: P = [to[0] + 50, to[1] - 8];
  const u = 1 - p;
  const b = (a: number, c: number, d: number, e: number) => u * u * u * a + 3 * u * u * p * c + 3 * u * p * p * d + p * p * p * e;
  const db = (a: number, c: number, d: number, e: number) => 3 * u * u * (c - a) + 6 * u * p * (d - c) + 3 * p * p * (e - d);
  return { pos: [b(from[0], c1[0], c2[0], to[0]), b(from[1], c1[1], c2[1], to[1])], ang: Math.atan2(db(from[1], c1[1], c2[1], to[1]), db(from[0], c1[0], c2[0], to[0])) };
}
export function plane(pos: P, ang: number): string {
  const r = (x: number, y: number): P => [pos[0] + x * Math.cos(ang) - y * Math.sin(ang), pos[1] + x * Math.sin(ang) + y * Math.cos(ang)];
  return scribble([r(7, 0), r(-6, -3.2), r(-3.6, 0.2), r(7, 0)], 0.2, 2) + scribble([r(-3.6, 0.2), r(-5.4, 2.2), r(7, 0)], 0.2, 2);
}

// ---------- the butterfly ----------
// Two pairs of wings that fold toward the body as they beat (flap 0 open → 1 closed), a body
// and two antennae, tilted by `ang`. Drawn with the same pencil as the figure.
export function butterfly(pos: P, flap: number, ang: number): string {
  const r = (x: number, y: number): P => [pos[0] + x * Math.cos(ang) - y * Math.sin(ang), pos[1] + x * Math.sin(ang) + y * Math.cos(ang)];
  const open = 1 - 0.78 * flap;
  const wing = (cx: number, cy: number, rx: number, ry: number) => {
    const pts: P[] = [];
    for (let i = 0; i <= 10; i++) { const a = (i / 10) * Math.PI * 2; pts.push(r(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry)); }
    return scribble(pts, 0.08, 1);
  };
  return (
    wing(-2.7 * open, -1.2, 2.6 * open + 0.2, 2.2) + wing(2.7 * open, -1.2, 2.6 * open + 0.2, 2.2) +
    wing(-1.9 * open, 1.5, 1.7 * open + 0.2, 1.5) + wing(1.9 * open, 1.5, 1.7 * open + 0.2, 1.5) +
    scribble([r(0, -2.3), r(0, 2.6)], 0.06, 2) +
    scribble([r(0, -2.3), r(-1.3, -4.3)], 0.06, 1) + scribble([r(0, -2.3), r(1.3, -4.3)], 0.06, 1)
  );
}

// ---------- the story ----------
type Step = { ms: number; run: (k: number, s: Scene) => void };
type Scene = {
  x: number; y: number; face: number; poses: [J, number][]; reach: number; pencil: boolean;
  date: number | null; newK: number; look: P | null;
  buried?: boolean; // clipped at the header line: whatever is below it is still inside the line
};

const STORE_DAY = "lf-day", STORE_SAT = "lf-sat", STORE_NEW = "lf-new";
// The store is named, not passed: with storage blocked, merely reading window.localStorage throws.
type Store = "localStorage" | "sessionStorage";
const get = (s: Store, k: string) => { try { return window[s].getItem(k); } catch { return null; } };
const put = (s: Store, k: string, v: string) => { try { window[s].setItem(k, v); } catch { /* private mode */ } };

export function HeaderStory({ today, newest }: { today: string; newest: string }) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    const main = svg?.closest<HTMLElement>('[data-story="main"]');
    const line = main?.querySelector<HTMLElement>('[data-story="line"]');
    const date = main?.querySelector<HTMLElement>('[data-story="date"]');
    const newAt = main?.querySelector<HTMLElement>('[data-story="new"]');
    if (!svg || !main || !line || !date) return;
    const parts = Object.fromEntries(Array.from(svg.querySelectorAll<SVGPathElement>("[data-p]")).map((p) => [p.dataset.p!, p]));
    const set = (n: string, d: string) => { parts[n]?.setAttribute("d", d); parts[n + "In"]?.setAttribute("d", d); };

    // geometry, in px relative to the column; refreshed on resize
    let G = { lineY: 0, colR: 0, dateL: 0, dateW: 0, rowY: 0, newX: 0, w: 0, h: 0, rows: [] as number[] };
    const measure = () => {
      const m = main.getBoundingClientRect(), l = line.getBoundingClientRect(), d = date.getBoundingClientRect();
      const n = newAt?.getBoundingClientRect();
      const tx = new DOMMatrix(getComputedStyle(date).transform === "none" ? undefined : getComputedStyle(date).transform).m41;
      const lineY = l.bottom - m.top - 1, rowY = n ? n.bottom - m.top - 3 : 0;
      // the rows between the header and the newest item: the steps he hops down, on the right side
      const rowLine = newAt?.closest("li")?.firstElementChild?.getBoundingClientRect();
      const targetY = rowLine ? rowLine.bottom - m.top - 3 : rowY;
      const rows = Array.from(main.querySelectorAll("li > div:first-child"))
        .map((el) => el.getBoundingClientRect().bottom - m.top - 3)
        .filter((y) => y > lineY + 10 && y < targetY - 4)
        .sort((a, b) => a - b);
      G = { lineY, colR: l.right - m.left, dateL: d.left - m.left - tx, dateW: d.width, rowY, newX: n ? n.left - m.left + 6 : 0, w: m.width, h: m.height, rows: [...rows, targetY] };
      svg.setAttribute("viewBox", `0 0 ${G.w} ${G.h}`);
      svg.setAttribute("width", String(G.w));
      svg.setAttribute("height", String(G.h));
      const above = svg.querySelector("#lf-above rect");
      above?.setAttribute("width", String(G.w + 400)); above?.setAttribute("x", "-200");
      above?.setAttribute("height", String(G.lineY + 200)); above?.setAttribute("y", "-200"); // everything above the hairline's top edge
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(main);
    // the intro moves the header and sections up 8px as they fade in: measure again when it ends
    const remeasure = () => measure();
    main.addEventListener("animationend", remeasure);
    const settle = window.setTimeout(measure, 1200);

    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const newDay = get("localStorage", STORE_DAY) !== today, newSession = !get("sessionStorage", STORE_SAT);
    const deliver = !reduced && (newDay || newSession);
    const markNew = !reduced && !!newAt && get("localStorage", STORE_NEW) !== newest;
    const newDoneBefore = !!newAt && get("localStorage", STORE_NEW) === newest;

    const setDate = (dx: number | null, fade = 0) => {
      if (dx === null) { date.style.visibility = "hidden"; return; }
      date.style.visibility = "visible";
      date.style.transform = dx > 0.05 ? `translateX(${dx.toFixed(1)}px)` : "";
      (date.parentElement as HTMLElement).style.setProperty("--fade", `${fade.toFixed(1)}px`);
    };

    // ----- the storyline as steps; each step sets the scene for its own progress k (0 → 1) -----
    const seatX = () => G.dateL - 26;
    const startX = () => G.dateL + Math.min(26, G.dateW * 0.4);
    const endX = () => G.colR - 7;
    const HANDS = 9.5; // his hands are this far in front of him when he holds the date out
    const sitting = (s: Scene, swing: number) => { s.poses = [[sitPose(swing, 0), 1]]; };
    let swingT = 0;

    const steps: Step[] = [];
    if (deliver) {
      // Entrance: he is buried inside the header line and climbs out of it. Everything below the
      // line is clipped, so first only his hands come up through it, then his head and shoulders.
      steps.push({ ms: 900, run: (_k, s) => { s.x = startX(); s.y = G.lineY + 45; s.poses = [[hangPose(swingT, 0), 1]]; s.buried = true; } }); // nothing yet: an empty line
      steps.push({ ms: 1300, run: (k, s) => { s.x = startX(); s.y = G.lineY + lerp(45, 0, ease(k)); s.poses = [[hangPose(swingT, 0.4), 1]]; s.buried = true; } }); // hands push up through the line and grip it
      steps.push({ ms: 1700, run: (k, s) => { s.x = startX(); s.y = G.lineY - lerp(0, 3, ease(k * 2)) + Math.sin(k * Math.PI * 5) * 0.6 * (1 - k); s.poses = [[hangPose(swingT, 1), 1]]; s.buried = true; } }); // struggles, the top of his head peeking out (his legs kick, hidden in the line)
      steps.push({ ms: 1500, run: (k, s) => { s.x = startX(); s.y = G.lineY - 3 * (1 - ease(k)); s.poses = [[hangPose(swingT, 0.4), 1 - ease(k)], [crouchPose(), ease(k)]]; s.buried = k < 0.98; } }); // pulls himself out, head first, onto the line
      steps.push({ ms: 700, run: (k, s) => { s.x = startX(); s.y = G.lineY; s.poses = [[crouchPose(), 1 - ease(k)], [standPose(0, false, 0), ease(k)]]; } }); // stands
      steps.push({ ms: 1800, run: (k, s) => { s.x = startX(); s.y = G.lineY; s.poses = [[standPose(0, false, 0), 1]]; s.look = [k < 0.5 ? -60 : 80, -8]; } }); // looks around
      // ambles right in small steps: ~6px per step, a short pause every few steps
      steps.push({ ms: 0, run: () => {} }); // placeholder, replaced below by the computed amble
      steps.push({ ms: 700, run: (k, s) => { s.x = endX(); s.y = G.lineY; s.poses = [[standPose(0, false, 0), 1 - ease(k)], [kneesUpPose(), ease(k)]]; } }); // sits at the end
      steps.push({ ms: 2600, run: (_k, s) => { s.x = endX(); s.y = G.lineY; s.poses = [[kneesUpPose(), 1]]; } }); // feet on the line
      steps.push({ ms: 900, run: (k, s) => { s.x = endX(); s.y = G.lineY; s.poses = [[kneesUpPose(), 1 - ease(k)], [sitPose(swingT / 1000 * 3.5, 0), ease(k)]]; } }); // legs over the edge
      steps.push({ ms: 5200, run: (_k, s) => { s.x = endX(); s.y = G.lineY; sitting(s, swingT / 1000 * 3.5); } }); // dangles
      steps.push({ ms: 1500, run: (k, s) => { s.x = endX(); s.y = G.lineY; s.poses = [[sitPose(swingT / 1000 * 3.5, 0), 1 - ease(k)], [standPose(0, false, 0), ease(k)]]; } }); // gets up
      steps.push({ ms: 500, run: (k, s) => { s.x = endX(); s.y = G.lineY; s.poses = [[standPose(0, false, 0), 1]]; s.reach = ease(k); s.look = [40, -10]; } }); // reaches past the edge
      // walks left pulling the date in; the date's leading edge rides at his hands
      const pullDist = () => Math.max(10, endX() - (G.dateL - HANDS));
      steps.push({ ms: 0, run: () => {} }); // placeholder, replaced below by the computed pull
      const amble = steps.findIndex((st) => st.ms === 0);
      const ambleDist = () => Math.max(6, endX() - startX());
      steps[amble] = { ms: Math.max(1200, (ambleDist() / 6) * 380), run: (k, s) => {
        const d = ambleDist(), n = Math.max(1, Math.round(d / 6)), f = k * n, i = Math.floor(f), sub = f - i;
        const pausing = i % 4 === 3; // a little stop every few steps
        s.x = startX() + Math.min(d, (i + (pausing ? 0 : ease(sub))) * (d / n)); s.y = G.lineY;
        s.poses = [[standPose(s.x - startX(), !pausing, 0), 1]];
      } };
      const pull = steps.findIndex((st, idx) => st.ms === 0 && idx > amble);
      steps[pull] = { ms: Math.max(2200, (pullDist() / 17) * 1000), run: (k, s) => {
        const d = pullDist(); s.x = endX() - d * k; s.y = G.lineY; s.face = 1; s.reach = 1;
        s.poses = [[standPose(d * k, true, 1), 1]];
        const dx = Math.max(0, s.x + HANDS - G.dateL);
        s.date = dx; s.look = [40, -10];
      } };
      steps.push({ ms: 400, run: (k, s) => { s.x = G.dateL - HANDS; s.y = G.lineY; s.date = 0; s.poses = [[standPose(0, false, 1 - ease(k)), 1]]; } }); // lets go
    }
    if (markNew) {
      // down to the newest item: along the line to the edge, down the margin, along its row, write, and back
      const walkTo = (from: () => number, to: () => number, y: () => number, speed = 30): Step => ({
        ms: 0, run: (k, s) => { const a = from(), b = to(); s.x = lerp(a, b, k); s.y = y(); s.face = b >= a ? 1 : -1; s.poses = [[standPose(Math.abs(b - a) * k, true, 0), 1]]; s.date = 0; },
      });
      const timed = (st: Step, dist: () => number, speed: number) => ({ ...st, ms: Math.max(500, (dist() / speed) * 1000) });
      const fromX = () => (deliver ? G.dateL - HANDS : seatX());
      if (!deliver) steps.push({ ms: 600, run: (k, s) => { s.x = seatX(); s.y = G.lineY; s.poses = [[sitPose(0, 0), 1 - ease(k)], [standPose(0, false, 0), ease(k)]]; } });
      // the route: along the line to its end, then down the rows like stairs on the right side,
      // a hop per row (anticipation squat, an arc, a landing squash), and back up the same way
      const lineEnd = () => G.colR - 3, side = () => G.colR + 10;
      const hop = (from: () => P, to: () => P, word: boolean): Step => ({ ms: 640, run: (k, s) => {
        const a = from(), b = to(), air = clamp01((k - 0.2) / 0.6);
        const goingUp = b[1] < a[1];
        s.x = lerp(a[0], b[0], ease(air));
        s.y = lerp(a[1], b[1], goingUp ? ease(air) : air * air) - (goingUp ? 9 : 5) * 4 * air * (1 - air);
        s.face = -1; s.date = 0; s.newK = word ? 1 : 0;
        const squat = k < 0.2 ? ease(k / 0.2) * 0.8 : k > 0.8 ? (1 - ease((k - 0.8) / 0.2)) * 0.8 : 0.3; // crouch, tuck, land
        s.poses = [[standPose(0, false, 0), 1 - squat], [crouchPose(), squat]];
      } });
      const pause = (at: () => P, ms: number, word: boolean): Step => ({ ms, run: (_k, s) => { const p = at(); s.x = p[0]; s.y = p[1]; s.face = -1; s.date = 0; s.newK = word ? 1 : 0; s.poses = [[standPose(0, false, 0), 1]]; s.look = [-30, 10]; } });
      steps.push(timed(walkTo(fromX, lineEnd, () => G.lineY), () => Math.abs(lineEnd() - fromX()), 30));
      const stair = (i: number): P => (i < 0 ? [lineEnd(), G.lineY] : [side(), G.rows[Math.min(i, G.rows.length - 1)]]);
      const n = Math.max(1, G.rows.length);
      for (let i = 0; i < n; i++) { steps.push(hop(() => stair(i - 1), () => stair(i), false)); steps.push(pause(() => stair(i), 160, false)); }
      const target = () => G.rows[G.rows.length - 1];
      const writeAt = () => G.newX - 12;
      steps.push(timed(walkTo(side, writeAt, target), () => Math.abs(side() - writeAt()), 34));
      steps.push({ ms: 500, run: (k, s) => { s.x = writeAt(); s.y = target(); s.face = 1; s.poses = [[standPose(0, false, 0), 1 - ease(k)], [bendPose(0), ease(k)]]; s.date = 0; s.pencil = k > 0.5; } });
      steps.push({ ms: 4200, run: (k, s) => { s.x = writeAt(); s.y = target(); s.face = 1; s.poses = [[bendPose(k), 1]]; s.newK = k; s.date = 0; s.pencil = true; s.look = [30, 20]; } }); // writes "New"
      steps.push({ ms: 600, run: (k, s) => { s.x = writeAt(); s.y = target(); s.face = 1; s.poses = [[bendPose(1), 1 - ease(k)], [standPose(0, false, 0), ease(k)]]; s.newK = 1; s.date = 0; } });
      steps.push(timed(walkTo(writeAt, side, target), () => Math.abs(side() - writeAt()), 34));
      for (let i = n - 1; i >= 0; i--) { steps.push(pause(() => stair(i), 180, true)); steps.push(hop(() => stair(i), () => stair(i - 1), true)); }
      const edge = lineEnd;
      steps.push(timed(walkTo(() => edge(), seatX, () => G.lineY), () => Math.abs(edge() - seatX()), 30));
    } else if (deliver) {
      const from = () => G.dateL - HANDS;
      steps.push({ ms: 0, run: (k, s) => { s.x = lerp(from(), seatX(), k); s.y = G.lineY; s.face = -1; s.poses = [[standPose(Math.abs(from() - seatX()) * k, true, 0), 1]]; s.date = 0; } });
      steps[steps.length - 1].ms = Math.max(500, (Math.abs(from() - seatX()) / 30) * 1000);
    }
    if (deliver || markNew) {
      steps.push({ ms: 750, run: (k, s) => { s.x = seatX(); s.y = G.lineY; s.face = 1; s.poses = [[standPose(0, false, 0), 1 - ease(k)], [sitPose(0, 0), ease(k)]]; s.date = 0; s.newK = markNew ? 1 : s.newK; } }); // sits in his spot
    }
    const storyMs = steps.reduce((a, st) => a + st.ms, 0);

    // ----- the loop -----
    let cursor: P | null = null;
    const onMove = (e: PointerEvent) => { const m = main.getBoundingClientRect(); cursor = [e.clientX - m.left, e.clientY - m.top]; };
    window.addEventListener("pointermove", onMove, { passive: true });
    let onScreen = true;
    const io = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; });
    io.observe(svg);

    const finish = () => { put("localStorage", STORE_DAY, today); put("sessionStorage", STORE_SAT, "1"); if (markNew) put("localStorage", STORE_NEW, newest); };
    setDate(deliver ? null : 0);
    if (newDoneBefore || reduced) set("newWord", newPartial([G.newX, G.rowY], 1));

    let lean = 0, leanTarget = 0, nextLean = storyMs + 9000 + Math.random() * 6000, leanUntil = 0;
    let look: P = [40, -10], raf = 0, prev = performance.now(), clock = 0, sinceDraw = 0, drawings = 0, done = !deliver && !markNew;
    const drawNow = cadence();
    const body = svg.querySelector<SVGGElement>("[data-g='body']");
    let buried = false;
    const planeStart = storyMs + 2500 + Math.random() * 2500;
    // the butterfly: in from the left, wanders above the line, lands on his head, flutters off.
    // First visit a few seconds after the plane has landed, then about once a minute.
    const BF = { enter: 2200, wander: 7000, approach: 1400, perch: 3200, leave: 2400 };
    const bfTotal = BF.enter + BF.wander + BF.approach + BF.perch + BF.leave;
    let bfStart = Math.max(storyMs + 9000, planeStart + 6500);
    if (done) finish();

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      // cap a frame at 64ms so a stalled tab doesn't jump the story; #story-test lifts it for testing
      const dt = Math.min(location.hash === "#story-test" ? 5000 : 64, now - prev); prev = now;
      if (!onScreen || document.hidden) return; // the story waits while nobody is looking
      clock += dt; sinceDraw += dt;
      if (!drawNow(dt)) return; // drawn on twos: every 5th screen frame at 60Hz, evenly spaced
      const step = sinceDraw; sinceDraw = 0;
      const fi = ++drawings;
      swingT += step;
      const t = clock;

      const s: Scene = { x: seatX(), y: G.lineY, face: 1, poses: [[sitPose((swingT / 1000) * 3.5, lean), 1]], reach: 0, pencil: false, date: null, newK: newDoneBefore ? 1 : 0, look: null };
      if (t < storyMs) {
        let acc = 0;
        for (const st of steps) { if (t < acc + st.ms) { st.run((t - acc) / st.ms, s); break; } acc += st.ms; }
      } else {
        if (!done) { done = true; finish(); }
        s.date = 0; s.newK = markNew || newDoneBefore ? 1 : 0;
        // seated: lean back now and then, sit up if the cursor comes close
        const near = cursor && Math.hypot(cursor[0] - s.x, cursor[1] - (s.y - 20)) < 70;
        if (t > nextLean && leanTarget === 0 && !near) { leanTarget = 1; leanUntil = t + 4000 + Math.random() * 3000; }
        if (leanTarget === 1 && (t > leanUntil || near)) { leanTarget = 0; nextLean = t + 9000 + Math.random() * 8000; }
        lean += (leanTarget - lean) * (1 - Math.exp(-step / 420));
        s.poses = [[sitPose((swingT / 1000) * 3.5, lean), 1]];
      }

      // the plane, after he has settled: in from the top right, down onto the line left of him
      const pp = (t - planeStart) / 2600;
      if (pp > 0) {
        const to: P = [seatX() - 120, G.lineY - 1.5], from: P = [G.colR + 30, G.lineY - 95];
        const pl = planeAt(Math.min(1, pp), from, to);
        set("plane", plane(pl.pos, pp >= 1 ? Math.PI : pl.ang));
        if (pp < 1) s.look = [pl.pos[0] - s.x, pl.pos[1] - (s.y - 20)];
      }

      // the butterfly
      let bf: { pos: P; flap: number; ang: number } | null = null;
      if (t >= storyMs && t > bfStart) {
        const bt = t - bfStart;
        if (bt > bfTotal) { bfStart = t + 45000 + Math.random() * 30000; set("bfly", ""); }
        else {
          const seated = mix(s.poses);
          const perch: P = [s.x + s.face * seated.head[0], s.y + seated.head[1] - 6]; // on top of his head
          const c: P = [seatX() - 40, G.lineY - 42];
          const wander = (u: number): P => [c[0] + 46 * Math.sin(u * 0.0009) + 14 * Math.sin(u * 0.0023), c[1] + 13 * Math.sin(u * 0.0013) + 6 * Math.sin(u * 0.0031)];
          const flying = fi % 2 === 0 ? 0 : 1; // a wingbeat every drawing: fast flutter on twos
          const flutter = (u: number): P => [Math.sin(u * 0.011) * 1.5, Math.sin(u * 0.017) * 2.5]; // small wobble in flight
          const add2 = (a: P, b: P): P => [a[0] + b[0], a[1] + b[1]];
          let pos: P, flap = flying, ang = 0.25 * Math.sin(bt * 0.004);
          if (bt < BF.enter) {
            const k = ease(bt / BF.enter), from: P = [seatX() - 240, G.lineY - 75];
            pos = add2([lerp(from[0], wander(bt)[0], k), lerp(from[1], wander(bt)[1], k)], flutter(bt));
          } else if (bt < BF.enter + BF.wander) {
            pos = add2(wander(bt), flutter(bt));
          } else if (bt < BF.enter + BF.wander + BF.approach) {
            const k = ease((bt - BF.enter - BF.wander) / BF.approach), w = wander(BF.enter + BF.wander);
            pos = add2([lerp(w[0], perch[0], k), lerp(w[1], perch[1], k)], flutter(bt).map((v) => v * (1 - k)) as P);
          } else if (bt < BF.enter + BF.wander + BF.approach + BF.perch) {
            pos = perch; ang = 0; flap = (bt % 1300) < 170 ? 0.3 : 0.85; // resting, wings up, an occasional slow flick
          } else {
            const k = (bt - BF.enter - BF.wander - BF.approach - BF.perch) / BF.leave, to: P = [G.colR + 70, G.lineY - 110];
            pos = add2([lerp(perch[0], to[0], ease(k)), lerp(perch[1], to[1], k * k)], flutter(bt));
          }
          bf = { pos, flap, ang };
          if (!(pp > 0 && pp < 1)) s.look = [pos[0] - s.x, pos[1] - (s.y - 20)]; // he watches it (the plane comes first)
        }
      }

      // gaze: what the scene asks for, else the cursor, else the page
      const target: P = s.look ?? (cursor ? [cursor[0] - s.x, cursor[1] - (s.y - 20)] : [40, -6]);
      const g = 1 - Math.exp(-step / 160);
      look = [look[0] + (target[0] * s.face - look[0]) * g, look[1] + (target[1] - look[1]) * g];

      if (s.date !== null || done) setDate(s.date ?? 0, s.date ? 16 * clamp01((s.date ?? 0) / 16) : 0);
      if (s.newK > 0 && !newDoneBefore) set("newWord", newPartial([G.newX, G.rowY], s.newK));

      seed = (fi % 997) * 7919 + 13; // the boil: a fresh, small wobble each drawing
      let j = mix(s.poses);
      if (s.reach > 0) { const st = standPose(0, false, s.reach); j = { ...j, hand: st.hand, elbow: st.elbow }; }
      const f = draw({ x: s.x, y: s.y, face: s.face, j, look, t, pencil: s.pencil });
      for (const [k, d] of Object.entries(f)) set(k, d);
      if (s.buried !== buried) { buried = !!s.buried; if (buried) body?.setAttribute("clip-path", "url(#lf-above)"); else body?.removeAttribute("clip-path"); }
      if (bf) set("bfly", butterfly(bf.pos, bf.flap, bf.ang));
    };

    if (reduced) {
      seed = 7;
      const f = draw({ x: seatX(), y: G.lineY, face: 1, j: sitPose(1.2, 0), look: [40, -6], t: 1000, pencil: false });
      for (const [k, d] of Object.entries(f)) set(k, d);
      setDate(0);
    } else {
      // draw the first frame now, so he is there even before the first animation frame
      raf = requestAnimationFrame(frame);
    }
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); window.removeEventListener("pointermove", onMove); main.removeEventListener("animationend", remeasure); clearTimeout(settle); };
  }, [today, newest]);

  return (
    <svg ref={svgRef} className="line-story" aria-hidden="true" focusable="false">
      <path data-p="newWord" className="lf-word" />
      <defs><clipPath id="lf-above"><rect /></clipPath></defs>
      <g data-g="body">
      <path data-p="farLeg" className="lf-limb" /><path data-p="farLegIn" className="lf-in" />
      <path data-p="farShoe" className="lf-limb" /><path data-p="farShoeIn" className="lf-in" />
      <path data-p="torso" className="lf-torso" /><path data-p="torsoIn" className="lf-torso-in" />
      <path data-p="nearLeg" className="lf-limb" /><path data-p="nearLegIn" className="lf-in" />
      <path data-p="nearShoe" className="lf-limb" /><path data-p="nearShoeIn" className="lf-in" />
      <path data-p="arm" className="lf-limb" /><path data-p="armIn" className="lf-in" />
      <path data-p="pencil" className="lf-pencil" />
      <path data-p="head" className="lf-head" />
      <path data-p="hair" className="lf-hair" />
      <path data-p="eyeA" className="lf-eye" /><path data-p="eyeB" className="lf-eye" />
      </g>
      <path data-p="plane" className="lf-plane" />
      <path data-p="bfly" className="lf-bfly" />
    </svg>
  );
}
