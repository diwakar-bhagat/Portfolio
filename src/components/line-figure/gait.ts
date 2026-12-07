// Walking without foot-sliding, for the pencil figures.
//
// Planted-foot gait: each foot stays fixed on the line while the body passes over it (stance),
// then lifts and swings forward to its next plant in a small arc (swing). The two feet are half a
// cycle apart. Knees come from two-bone inverse kinematics between hip and foot, so the legs bend
// naturally instead of scissoring. Units are px; +y is down; local x is relative to the body.

export type P = [number, number];

/** Feet for a body that has walked `dist` px: local x offset and lift for the near and far foot. */
export function gaitFeet(dist: number, half = 3.5): { dx: number; lift: number }[] {
  const foot = (offset: number) => {
    const c = (dist / half - 2 * offset) / 2; // one cycle = 2 * half px of body travel per foot... x2
    const k = Math.floor(c), f = c - k;
    const plant = (n: number) => half * (2 * n + 2 * offset) + half * 0.5;
    if (f < 0.5) return { dx: plant(k) - dist, lift: 0 }; // stance: the foot stays where it landed
    const s = (f - 0.5) * 2, e = s * s * (3 - 2 * s); // swing: eases from one plant to the next
    return { dx: plant(k) + (plant(k + 1) - plant(k)) * e - dist, lift: Math.sin(Math.PI * s) * 2.2 };
  };
  return [foot(0), foot(0.5)];
}

/** Knee for a two-bone leg (thigh l1, shin l2) from hip to foot, bending forward (+x). */
export function knee(hip: P, foot: P, l1 = 6.6, l2 = 6.8): P {
  const dx = foot[0] - hip[0], dy = foot[1] - hip[1];
  const d = Math.min(Math.hypot(dx, dy), l1 + l2 - 0.05);
  const a = Math.atan2(dy, dx);
  const cos = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d);
  const ang = a - Math.acos(Math.max(-1, Math.min(1, cos)));
  return [hip[0] + Math.cos(ang) * l1, hip[1] + Math.sin(ang) * l1];
}

/** Drawn "on twos": the figure is redrawn 12 times a second, like hand-drawn animation. */
export const FRAME_MS = 83;

/**
 * An even drawing cadence. Redrawing every 83ms by the clock lands on 4, 5 or 6 screen frames,
 * an uneven rhythm that reads as judder. Counting screen frames instead (every 5th at 60Hz,
 * every 10th at 120Hz) keeps every drawing exactly the same length on screen.
 */
export function cadence() {
  let avg = 1000 / 60, count = 0, every = 5;
  return (frameDt: number) => {
    if (frameDt > 0 && frameDt < 50) avg += (frameDt - avg) * 0.05; // the display's refresh interval
    every = Math.max(1, Math.round(FRAME_MS / avg));
    count = (count + 1) % every;
    return count === 0; // true: draw this frame
  };
}
/** How far each pencil vertex may wander between drawings. Small: a calm boil, not a shiver. */
export const BOIL = 0.12;
