import { useEffect, useRef } from "react";
import "./line-figure.css";

// A small pencil figure living on the header hairline. Original drawing code, inspired by
// Benji Taylor's site (benji.org). Everything is computed live, so it behaves rather than replays:
//
// - he sits on the line, legs swinging below it, the pencil lines "boil" (re-jittered ~8x a second)
// - his eyes and head follow the cursor; a paper plane he watches overrides that
// - now and then he leans back on his arms, then sits up again
// - a few seconds after load a paper plane glides in from the top right and lands on the line
//
// Units are CSS pixels. The origin (0,0) is his seat, on top of the hairline; +y is down.
// Pauses off screen and in background tabs. Reduced motion: one still, seated drawing.

type P = [number, number];

// ---------- drawing helpers ----------
let seed = 1;
const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const jitter = (amp: number) => (rand() - 0.5) * 2 * amp;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => t * t * (3 - 2 * t);

/** A hand-drawn polyline through points: subdivided, each vertex nudged, so no two strokes match. */
function scribble(pts: P[], amp = 0.35, steps = 4): string {
  const out: P[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, b] = [pts[i], pts[i + 1]];
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      out.push([lerp(a[0], b[0], t) + jitter(amp), lerp(a[1], b[1], t) + jitter(amp)]);
    }
  }
  const z = pts[pts.length - 1];
  out.push([z[0] + jitter(amp), z[1] + jitter(amp)]);
  return "M" + out.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join("L");
}
function circle([cx, cy]: P, r: number, amp = 0.3): string {
  const pts: P[] = [];
  const start = rand() * Math.PI * 2;
  for (let i = 0; i <= 14; i++) {
    const a = start + (i / 14) * Math.PI * 2.08; // slight overshoot, like a pencil loop
    pts.push([cx + Math.cos(a) * (r + jitter(amp)), cy + Math.sin(a) * (r + jitter(amp))]);
  }
  return "M" + pts.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join("L");
}
const add = (a: P, b: P): P => [a[0] + b[0], a[1] + b[1]];
const polar = (len: number, ang: number): P => [Math.sin(ang) * len, Math.cos(ang) * len]; // ang 0 = straight down

// ---------- the pose ----------
type Pose = { lean: number; look: P; swing: number; t: number };

function drawFigure({ lean, look, swing, t }: Pose) {
  // torso: hip at the seat, tilting back as he leans (lean 0 upright → 1 propped on his arms)
  const torsoAng = Math.PI + lerp(-0.08, 0.5, lean); // pointing up, rotated back with lean
  const hip: P = [0.5, -1.5];
  const neck = add(hip, polar(14, torsoAng));
  const lookDx = Math.max(-1, Math.min(1, look[0] / 120));
  const lookDy = Math.max(-1, Math.min(1, look[1] / 120));
  const head: P = add(neck, [1.2 + lookDx * 0.8, -4.6 + lookDy * 0.4]);
  const shoulder = add(hip, polar(11.5, torsoAng));

  // arms: resting on his knees when upright, reaching back to the line when leaning
  const handUp: P = [7.5, -2.2];
  const handBack: P = [-7.5, -0.6];
  const hand: P = [lerp(handUp[0], handBack[0], lean), lerp(handUp[1], handBack[1], lean)];
  const elbow: P = [lerp((shoulder[0] + hand[0]) / 2 + 2.2, (shoulder[0] + hand[0]) / 2 - 1, lean), (shoulder[1] + hand[1]) / 2 + lerp(1.2, -0.6, lean)];

  // legs: thighs along the line to the edge of the "ledge", shins swinging below it
  const knee: P = [7.8, 0.6];
  const knee2: P = [7.0, 0.9];
  const shin = 10.5;
  const a1 = 0.18 + 0.32 * Math.sin(swing);
  const a2 = 0.18 + 0.32 * Math.sin(swing + 2.1);
  const foot1 = add(knee, polar(shin, -a1));
  const foot2 = add(knee2, polar(shin, -a2));

  // eyes: two dots that slide toward what he is looking at; a blink now and then
  const blink = (t % 4200) < 120;
  const eyeY = head[1] - 0.3 + lookDy * 0.9;
  const ex = head[0] + 0.6 + lookDx * 1.4;

  return {
    torso: scribble([hip, add(hip, polar(6, torsoAng)), neck], 0.32, 3),
    farLeg: scribble([[-0.5, -0.5], knee2, foot2], 0.3, 3),
    nearLeg: scribble([[0.5, -0.5], knee, foot1], 0.3, 3),
    farShoe: scribble([foot2, add(foot2, [2.8, 0.4])], 0.25, 2),
    nearShoe: scribble([foot1, add(foot1, [3.1, 0.3])], 0.25, 2),
    arm: scribble([shoulder, elbow, hand], 0.3, 3),
    head: circle(head, 4.1, 0.28),
    hair: scribble([add(head, [-3.6, -1.8]), add(head, [-1.4, -4.4]), add(head, [1.6, -4.2]), add(head, [3.8, -2.4])], 0.45, 2),
    eyeA: blink ? scribble([[ex - 1.4, eyeY], [ex - 0.4, eyeY]], 0.1, 1) : circle([ex - 0.9, eyeY], 0.38, 0.05),
    eyeB: blink ? scribble([[ex + 0.9, eyeY], [ex + 1.9, eyeY]], 0.1, 1) : circle([ex + 1.4, eyeY], 0.38, 0.05),
  };
}

// ---------- the paper plane ----------
const PLANE_START: P = [70, -110];
const PLANE_LAND: P = [-140, -1.5];
const PLANE_MS = 2600;
function planeAt(p: number): { pos: P; ang: number } {
  // a glide: drifts left, dips, flares, settles. Cubic bezier from start to landing.
  const c1: P = [10, -150];
  const c2: P = [-90, -10];
  const u = 1 - p;
  const pos: P = [
    u * u * u * PLANE_START[0] + 3 * u * u * p * c1[0] + 3 * u * p * p * c2[0] + p * p * p * PLANE_LAND[0],
    u * u * u * PLANE_START[1] + 3 * u * u * p * c1[1] + 3 * u * p * p * c2[1] + p * p * p * PLANE_LAND[1],
  ];
  const d: P = [
    3 * u * u * (c1[0] - PLANE_START[0]) + 6 * u * p * (c2[0] - c1[0]) + 3 * p * p * (PLANE_LAND[0] - c2[0]),
    3 * u * u * (c1[1] - PLANE_START[1]) + 6 * u * p * (c2[1] - c1[1]) + 3 * p * p * (PLANE_LAND[1] - c2[1]),
  ];
  return { pos, ang: Math.atan2(d[1], d[0]) };
}
function drawPlane({ pos, ang }: { pos: P; ang: number }, flat: boolean): string {
  // a folded paper plane seen from the side: nose, wing edge, keel
  const a = flat ? Math.PI : ang;
  const rot = (x: number, y: number): P => [pos[0] + x * Math.cos(a) - y * Math.sin(a), pos[1] + x * Math.sin(a) + y * Math.cos(a)];
  return scribble([rot(7, 0), rot(-6, -3.2), rot(-3.6, 0.2), rot(7, 0)], 0.2, 2) + scribble([rot(-3.6, 0.2), rot(-5.4, 2.2), rot(7, 0)], 0.2, 2);
}

// ---------- the component ----------
export function LineFigure() {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const parts = Object.fromEntries(Array.from(svg.querySelectorAll<SVGPathElement>("[data-p]")).map((p) => [p.dataset.p!, p]));
    // each outlined part has a paper-coloured inner pass with the same path ("<name>In")
    const set = (name: string, d: string) => { parts[name]?.setAttribute("d", d); parts[name + "In"]?.setAttribute("d", d); };
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

    // where the seat is on screen, to turn the cursor position into "where he looks"
    let cursor: P | null = null;
    const onMove = (e: PointerEvent) => {
      const r = svg.getBoundingClientRect();
      const seatX = r.right - 40, seatY = r.bottom - 20; // viewBox origin, see the svg below
      cursor = [e.clientX - seatX, e.clientY - seatY];
    };
    const onLeave = () => { cursor = null; };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);

    let onScreen = true;
    const io = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; });
    io.observe(svg);

    const t0 = performance.now();
    const planeAtMs = 3500 + Math.random() * 2500;
    let lean = 0, leanTarget = 0, nextLean = 7000 + Math.random() * 6000, leanUntil = 0;
    let look: P = [40, -10];
    let raf = 0, prev = t0;

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(64, now - prev); prev = now;
      if (!onScreen || document.hidden) return;
      const t = now - t0;

      // plane: before launch hidden, then gliding, then resting on the line
      const pp = (t - planeAtMs) / PLANE_MS;
      const planeFlying = pp > 0 && pp < 1;
      const planeState = pp <= 0 ? null : planeAt(Math.min(1, ease(Math.min(1, pp)) * 0.15 + Math.min(1, pp) * 0.85));

      // lean back every so often; sit up when the cursor comes close
      const near = cursor && Math.hypot(cursor[0], cursor[1]) < 60;
      if (t > nextLean && leanTarget === 0 && !near && !planeFlying) { leanTarget = 1; leanUntil = t + 4000 + Math.random() * 3000; }
      if (leanTarget === 1 && (t > leanUntil || near)) { leanTarget = 0; nextLean = t + 9000 + Math.random() * 8000; }
      lean += (leanTarget - lean) * (1 - Math.exp(-dt / 420));

      // where to look: the flying plane, else the cursor, else gaze drifts back to the page
      const target: P = planeFlying && planeState ? planeState.pos : cursor ?? [40, -6];
      look = [look[0] + (target[0] - look[0]) * (1 - Math.exp(-dt / 160)), look[1] + (target[1] - look[1]) * (1 - Math.exp(-dt / 160))];

      // re-draw the pencil lines ~8 times a second (the boil); the swing itself runs every frame
      const boil = Math.floor(t / 125);
      seed = (boil % 997) * 7919 + 13;
      {
        const swing = (t / 1000) * Math.PI * 2 * 0.55 * (1 - lean * 0.6);
        const f = drawFigure({ lean, look, swing, t });
        for (const [k, d] of Object.entries(f)) set(k, d);
        if (planeState) set("plane", drawPlane(planeState, pp >= 1));
      }
    };

    if (reduced) {
      seed = 7;
      const f = drawFigure({ lean: 0, look: [40, -6], swing: 1.2, t: 1000 });
      for (const [k, d] of Object.entries(f)) set(k, d);
    } else {
      raf = requestAnimationFrame(frame);
    }
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  // viewBox: the seat is at (0,0), 40px in from the right edge and 20px up from the bottom
  return (
    <svg ref={svgRef} className="line-figure" viewBox="-300 -130 340 150" width="340" height="150" aria-hidden="true" focusable="false">
      <g className="lf-body">
        <path data-p="farLeg" className="lf-limb" />
        <path data-p="farLegIn" className="lf-in" />
        <path data-p="farShoe" className="lf-limb" />
        <path data-p="farShoeIn" className="lf-in" />
        <path data-p="torso" className="lf-torso" />
        <path data-p="torsoIn" className="lf-torso-in" />
        <path data-p="nearLeg" className="lf-limb" />
        <path data-p="nearLegIn" className="lf-in" />
        <path data-p="nearShoe" className="lf-limb" />
        <path data-p="nearShoeIn" className="lf-in" />
        <path data-p="arm" className="lf-limb" />
        <path data-p="armIn" className="lf-in" />
        <path data-p="head" className="lf-head" />
        <path data-p="hair" className="lf-hair" />
        <path data-p="eyeA" className="lf-eye" />
        <path data-p="eyeB" className="lf-eye" />
      </g>
      <path data-p="plane" className="lf-plane" />
    </svg>
  );
}
