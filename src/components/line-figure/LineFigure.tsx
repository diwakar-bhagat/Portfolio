import { useEffect, useRef } from "react";
import "./line-figure.css";
import { BOIL, cadence, gaitFeet, knee } from "./gait";

// A small pencil figure living on a hairline, next to a piece of text he looks after
// (the date in the header, the visit count in the footer). Original drawing code.
//
// - he sits on the line, legs swinging below it; the pencil lines "boil" (re-jittered ~8x a second)
// - when his text is new (a new day, a new count, or a new session) it is not there yet: he stands,
//   walks off past the end of the line, and walks back pulling the text in from the edge, then sits
// - his eyes and head follow the cursor; now and then he leans back on his arms
// - optionally, a few seconds in, a paper plane glides down and lands on the line; he watches it
//
// Units are CSS pixels. The origin (0,0) is his seat, on top of the hairline; +y is down.
// Pauses off screen and in background tabs. Reduced motion: seated, text already in place.

type P = [number, number];
type Props = { text: string; storageKey: string; plane?: boolean; label?: string };

// ---------- drawing helpers ----------
let seed = 1;
const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const jitter = (amp: number) => (rand() - 0.5) * 2 * amp;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpP = (a: P, b: P, t: number): P => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const ease = (t: number) => { const c = clamp01(t); return c * c * (3 - 2 * c); };
const add = (a: P, b: P): P => [a[0] + b[0], a[1] + b[1]];
const polar = (len: number, ang: number): P => [Math.sin(ang) * len, Math.cos(ang) * len]; // 0 = straight down
const fmt = (pts: P[]) => "M" + pts.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join("L");

/** A hand-drawn polyline: subdivided, every vertex nudged, so no two strokes match. */
function scribble(pts: P[], amp = BOIL, steps = 3): string {
  const out: P[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      out.push([lerp(pts[i][0], pts[i + 1][0], t) + jitter(amp), lerp(pts[i][1], pts[i + 1][1], t) + jitter(amp)]);
    }
  }
  const z = pts[pts.length - 1];
  out.push([z[0] + jitter(amp), z[1] + jitter(amp)]);
  return fmt(out);
}
function loop([cx, cy]: P, r: number, amp = 0.12): string {
  const pts: P[] = [];
  const start = rand() * Math.PI * 2;
  for (let i = 0; i <= 14; i++) {
    const a = start + (i / 14) * Math.PI * 2.08; // a little overshoot, like a pencil loop
    pts.push([cx + Math.cos(a) * (r + jitter(amp)), cy + Math.sin(a) * (r + jitter(amp))]);
  }
  return fmt(pts);
}

// ---------- the figure ----------
// stand: 0 sitting on the line, 1 standing on it. walk: gait phase (radians). reach: 0 hands
// resting, 1 hands out to the right holding the text. lean: 0 upright, 1 propped back on his arms.
type Pose = { x: number; stand: number; walk: number; swing: number; reach: number; lean: number; look: P; t: number };

function figure({ x, stand, walk, swing, reach, lean, look, t }: Pose) {
  const o = (p: P): P => [p[0] + x, p[1]];
  const walking = stand > 0.99 && walk !== 0;

  // hips: on the line when sitting, a leg's length above it when standing
  const hip = lerpP([0.5, -1.5], [1, -13], ease(stand));
  const torsoAng = Math.PI + lerp(-0.08, 0.5, lean * (1 - stand));
  // walking: planted-foot gait over `walk` px walked (feet don't slide); knees by two-bone IK
  const [ga, gb] = walking ? gaitFeet(walk) : [{ dx: 1.8, lift: 0 }, { dx: -0.6, lift: 0 }];
  const neck = add(hip, polar(14, torsoAng));
  const shoulder = add(hip, polar(11.5, torsoAng));
  const lx = Math.max(-1, Math.min(1, look[0] / 120));
  const ly = Math.max(-1, Math.min(1, look[1] / 120));
  const head = add(neck, [1.2 + lx * 0.8, -4.6 + ly * 0.4]);

  // legs: sitting, thighs along the line and shins swinging below it; standing, straight down
  // with a walking stride. Blend between them while he gets up or sits down.
  const leg = (phase: number, sitKnee: P): P[] => {
    const sitFoot = add(sitKnee, polar(10.5, -(0.18 + 0.32 * Math.sin(swing + phase))));
    const g = phase === 0 ? ga : gb;
    const standFoot: P = [g.dx, -g.lift];
    const standKnee = knee([1, -13], standFoot);
    const k = ease(stand);
    return [lerpP([sitKnee[0] - 7.5, sitKnee[1] - 1.5], hip, k), lerpP(sitKnee, standKnee, k), lerpP(sitFoot, standFoot, k)];
  };
  const near = leg(0, [7.8, 0.6]);
  const far = leg(Math.PI, [7.0, 0.9]);
  const shoe = (foot: P): P[] => [foot, add(foot, [3, 0.35])];

  // arms: on the knees (sitting), at his sides (standing), out to the right holding the text
  // (reach), or back on the line (lean)
  const restHand = lerpP([7.5, -2.2], add(hip, [1.5, -1]), ease(stand));
  const reachHand: P = add(shoulder, [8.5, 4]);
  let hand = lerpP(restHand, reachHand, ease(reach));
  hand = lerpP(hand, [-7.5, -0.6], lean * (1 - stand));
  const elbow: P = [(shoulder[0] + hand[0]) / 2 + lerp(2.2, -0.4, reach), (shoulder[1] + hand[1]) / 2 + 1.2];

  const blink = t % 4200 < 120;
  const ex = head[0] + 0.6 + lx * 1.4;
  const ey = head[1] - 0.3 + ly * 0.9;

  return {
    farLeg: scribble(far.map(o)),
    farShoe: scribble(shoe(far[2]).map(o), 0.22, 2),
    torso: scribble([hip, add(hip, polar(6, torsoAng)), neck].map(o)),
    nearLeg: scribble(near.map(o)),
    nearShoe: scribble(shoe(near[2]).map(o), 0.22, 2),
    arm: scribble([shoulder, elbow, hand].map(o)),
    head: loop(o(head), 4.1),
    hair: scribble([add(head, [-3.6, -1.8]), add(head, [-1.4, -4.4]), add(head, [1.6, -4.2]), add(head, [3.8, -2.4])].map(o), 0.45, 2),
    eyeA: blink ? scribble([o([ex - 1.4, ey]), o([ex - 0.4, ey])], 0.1, 1) : loop(o([ex - 0.9, ey]), 0.38, 0.05),
    eyeB: blink ? scribble([o([ex + 0.9, ey]), o([ex + 1.9, ey])], 0.1, 1) : loop(o([ex + 1.4, ey]), 0.38, 0.05),
    handX: hand[0] + x,
  };
}

// ---------- the paper plane ----------
const PS: P = [70, -110], PC1: P = [10, -150], PC2: P = [-90, -10], PL: P = [-140, -1.5];
const PLANE_MS = 2600;
function planeAt(p: number): { pos: P; ang: number } {
  const u = 1 - p;
  const b = (a: number, c: number, d: number, e: number) => u * u * u * a + 3 * u * u * p * c + 3 * u * p * p * d + p * p * p * e;
  const db = (a: number, c: number, d: number, e: number) => 3 * u * u * (c - a) + 6 * u * p * (d - c) + 3 * p * p * (e - d);
  return { pos: [b(PS[0], PC1[0], PC2[0], PL[0]), b(PS[1], PC1[1], PC2[1], PL[1])], ang: Math.atan2(db(PS[1], PC1[1], PC2[1], PL[1]), db(PS[0], PC1[0], PC2[0], PL[0])) };
}
function plane({ pos, ang }: { pos: P; ang: number }, landed: boolean): string {
  const a = landed ? Math.PI : ang;
  const r = (x: number, y: number): P => [pos[0] + x * Math.cos(a) - y * Math.sin(a), pos[1] + x * Math.sin(a) + y * Math.cos(a)];
  return scribble([r(7, 0), r(-6, -3.2), r(-3.6, 0.2), r(7, 0)], 0.2, 2) + scribble([r(-3.6, 0.2), r(-5.4, 2.2), r(7, 0)], 0.2, 2);
}

// ---------- the delivery ----------
// He sits 26px before his text: seat at 0, the text's leading edge at +26.
const SLOT_X = 26;
const WALK_SPEED = 0.042; // px per ms, an unhurried stroll
const HANDS = 9.5; // how far in front of his seat his hands are when he reaches out

export function LineFigure({ text, storageKey, plane: withPlane = false, label }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const svg = svgRef.current, txt = textRef.current;
    if (!svg || !txt) return;
    const parts = Object.fromEntries(Array.from(svg.querySelectorAll<SVGPathElement>("[data-p]")).map((p) => [p.dataset.p!, p]));
    const set = (n: string, d: string) => { parts[n]?.setAttribute("d", d); parts[n + "In"]?.setAttribute("d", d); };
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Is this text new to this visitor? A new value, or the first look in this browser session.
    const store = (k: string, v?: string) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch { /* private mode */ } return null; };
    const session = (k: string, v?: string) => { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch { /* private mode */ } return null; };
    const deliver = !reduced && (store(storageKey) !== text || !session(storageKey));
    const remember = () => { store(storageKey, text); session(storageKey, "1"); };

    // Seat him on the hairline he lives on: the nearest ancestor with a bottom border. Measured,
    // not assumed, because line boxes differ between the header and the footer.
    const walkEl = svg.parentElement as HTMLElement;
    let line: HTMLElement | null = walkEl;
    while (line && parseFloat(getComputedStyle(line).borderBottomWidth) === 0) line = line.parentElement;
    const seat = () => {
      if (!line) return;
      const lineTop = line.getBoundingClientRect().bottom - parseFloat(getComputedStyle(line).borderBottomWidth);
      // the seat (y = 0) is 20px above the svg's bottom edge
      svg.style.bottom = `${(walkEl.getBoundingClientRect().bottom - (lineTop + 20)).toFixed(1)}px`;
    };
    seat();
    window.addEventListener("resize", seat);
    const settle = window.setTimeout(seat, 1200); // after the page intro has moved things into place
    document.fonts?.ready.then(seat);

    const W = txt.getBoundingClientRect().width;
    const farX = SLOT_X + W + 12; // just past the end of the line, where he picks the text up
    const setText = (dx: number | null) => {
      if (dx === null) { txt.style.visibility = "hidden"; return; }
      txt.style.visibility = "visible";
      txt.style.transform = dx ? `translateX(${dx.toFixed(1)}px)` : "";
    };

    let cursor: P | null = null;
    const onMove = (e: PointerEvent) => {
      const r = svg.getBoundingClientRect();
      cursor = [e.clientX - (r.right - 40), e.clientY - (r.bottom - 20)];
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    let onScreen = true;
    const io = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; });
    io.observe(svg);

    // the delivery as a timeline of phases
    const outMs = (farX / WALK_SPEED);
    const phases = [
      { name: "wait", ms: 900 },
      { name: "stand", ms: 650 },
      { name: "out", ms: outMs },
      { name: "grab", ms: 450 },
      { name: "pull", ms: outMs },
      { name: "sit", ms: 700 },
    ];
    const total = phases.reduce((a, p) => a + p.ms, 0);
    const phaseAt = (t: number) => {
      let acc = 0;
      for (const p of phases) { if (t < acc + p.ms) return { name: p.name, k: (t - acc) / p.ms }; acc += p.ms; }
      return { name: "done", k: 1 };
    };

    if (reduced) {
      seed = 7;
      const f = figure({ x: 0, stand: 0, walk: 0, swing: 1.2, reach: 0, lean: 0, look: [40, -6], t: 1000 });
      for (const [k, d] of Object.entries(f)) if (typeof d === "string") set(k, d);
      setText(0);
      return () => { window.removeEventListener("pointermove", onMove); window.removeEventListener("resize", seat); io.disconnect(); };
    }

    setText(deliver ? null : 0);
    // draw him seated right away, so he is never missing (e.g. in a tab opened in the background)
    seed = 7;
    for (const [k, d] of Object.entries(figure({ x: 0, stand: 0, walk: 0, swing: 1.2, reach: 0, lean: 0, look: [40, -6], t: 1000 })))
      if (typeof d === "string") set(k, d);
    const t0 = performance.now();
    const deliveryEnd = deliver ? total : 0;
    const planeAtMs = deliveryEnd + 2500 + Math.random() * 2500;
    let lean = 0, leanTarget = 0, nextLean = deliveryEnd + 8000 + Math.random() * 6000, leanUntil = 0;
    let look: P = [40, -10];
    let raf = 0, prev = t0, remembered = !deliver, clock = 0, sinceDraw = 0, drawings = 0;
    const drawNow = cadence();

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const elapsed = Math.min(64, now - prev); prev = now;
      if (!onScreen || document.hidden) return;
      clock += elapsed; sinceDraw += elapsed;
      if (!drawNow(elapsed)) return; // drawn on twos: every 5th screen frame at 60Hz, evenly spaced
      const dt = sinceDraw; sinceDraw = 0;
      const fi = ++drawings;
      const t = clock;

      // where he is in the delivery
      let x = 0, stand = 0, walk = 0, reach = 0;
      if (deliver && t < total) {
        const { name, k } = phaseAt(t);
        if (name === "stand") stand = ease(k);
        if (name === "out") { stand = 1; x = farX * k; walk = x; }
        if (name === "grab") { stand = 1; x = farX; reach = ease(k); }
        if (name === "pull") {
          stand = 1; reach = 1; x = farX * (1 - k); walk = farX * k;
          // the text rides in front of his hands until it reaches its place, then stays
          setText(Math.max(0, x + HANDS - SLOT_X));
        }
        if (name === "sit") { stand = 1 - ease(k); reach = 1 - ease(k); setText(0); } // let go: in place
      } else if (!remembered) { remembered = true; remember(); setText(0); }
      if (deliver && t >= total && txt.style.visibility === "hidden") setText(0);

      // plane
      const pp = withPlane ? (t - planeAtMs) / PLANE_MS : -1;
      const flying = pp > 0 && pp < 1;
      const ps = pp <= 0 ? null : planeAt(Math.min(1, pp));

      // lean back now and then (only when seated); sit up when the cursor comes close
      const nearCursor = cursor && Math.hypot(cursor[0], cursor[1]) < 60;
      const seated = !deliver || t >= total;
      if (seated && t > nextLean && leanTarget === 0 && !nearCursor && !flying) { leanTarget = 1; leanUntil = t + 4000 + Math.random() * 3000; }
      if (leanTarget === 1 && (t > leanUntil || nearCursor)) { leanTarget = 0; nextLean = t + 9000 + Math.random() * 8000; }
      lean += (leanTarget - lean) * (1 - Math.exp(-dt / 420));

      // gaze: the plane, else the text he is carrying, else the cursor, else the page
      const target: P = flying && ps ? ps.pos : reach > 0.5 ? [x + 30, -14] : cursor ?? [40, -6];
      const g = 1 - Math.exp(-dt / 160);
      look = [look[0] + (target[0] - look[0]) * g, look[1] + (target[1] - look[1]) * g];

      seed = (fi % 997) * 7919 + 13; // the boil: a fresh, small wobble each drawing
      const f = figure({ x, stand, walk, swing: (t / 1000) * Math.PI * 1.1 * (1 - lean * 0.6), reach, lean, look, t });
      for (const [k, d] of Object.entries(f)) if (typeof d === "string") set(k, d);
      if (ps) set("plane", plane(ps, pp >= 1));
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener("pointermove", onMove); window.removeEventListener("resize", seat); clearTimeout(settle); };
  }, [text, storageKey, withPlane]);

  return (
    <span className="lf-walk">
      <svg ref={svgRef} className="line-figure" viewBox="-300 -130 340 150" width="340" height="150" aria-hidden="true" focusable="false">
        <path data-p="farLeg" className="lf-limb" /><path data-p="farLegIn" className="lf-in" />
        <path data-p="farShoe" className="lf-limb" /><path data-p="farShoeIn" className="lf-in" />
        <path data-p="torso" className="lf-torso" /><path data-p="torsoIn" className="lf-torso-in" />
        <path data-p="nearLeg" className="lf-limb" /><path data-p="nearLegIn" className="lf-in" />
        <path data-p="nearShoe" className="lf-limb" /><path data-p="nearShoeIn" className="lf-in" />
        <path data-p="arm" className="lf-limb" /><path data-p="armIn" className="lf-in" />
        <path data-p="head" className="lf-head" />
        <path data-p="hair" className="lf-hair" />
        <path data-p="eyeA" className="lf-eye" /><path data-p="eyeB" className="lf-eye" />
        <path data-p="plane" className="lf-plane" />
      </svg>
      <span className="lf-slot" aria-label={label}>
        <span ref={textRef} className="lf-text">{text}</span>
      </span>
    </span>
  );
}
