// An original panda, drawn with the same pencil as the line figure (scribbled lines that boil a
// little on every drawing). Black limbs, ears and eye patches; paper-coloured head and body.
// Local coordinates face right; (0,0) is the ground under its middle; +y is down. Units are the
// site's px, before the README's scale.
import { type P, lerp, loop, scribble } from "../components/line-figure/HeaderStory";
import { ellipse } from "../components/line-figure/footerScene";

export type PandaPose = {
  body: P; // body centre
  head: P; // head centre
  shoulders: [P, P]; // back, front
  hands: [P, P];
  hips: [P, P];
  feet: [P, P];
  squash: number; // 1 = round; <1 squashed (landing), >1 stretched (jumping)
  eyes: "open" | "shut" | "happy";
  look: number; // -1 … 1, where the pupils sit in the patches
};

const add = (a: P, b: P): P => [a[0] + b[0], a[1] + b[1]];

export function pStand(): PandaPose {
  return {
    body: [0, -8], head: [1.2, -17.6], shoulders: [[-3.6, -12], [4.6, -12]], hands: [[-5.2, -5], [6.4, -5.6]],
    hips: [[-2.6, -3.2], [2.8, -3.2]], feet: [[-3, 0], [3.2, 0]], squash: 1, eyes: "open", look: 0.4,
  };
}
/** Waddling: `ph` is the gait phase in radians. */
export function pWalk(ph: number): PandaPose {
  const p = pStand();
  const s = Math.sin(ph), bob = -Math.abs(Math.cos(ph)) * 0.7;
  p.body = add(p.body, [0, bob]); p.head = add(p.head, [0, bob + Math.sin(ph * 2) * 0.2]);
  p.feet = [[-3 + s * 2.6, -Math.max(0, Math.cos(ph)) * 1.6], [3 - s * 2.6, -Math.max(0, -Math.cos(ph)) * 1.6]];
  p.hands = [[-5.2 - s * 1.4, -5 + bob], [6.4 + s * 1.4, -5.6 + bob]];
  p.shoulders = [add(p.shoulders[0], [0, bob]), add(p.shoulders[1], [0, bob])];
  p.hips = [add(p.hips[0], [0, bob]), add(p.hips[1], [0, bob])];
  return p;
}
/** Sitting on the line, legs over the edge towards +x, swinging with `swing` (radians). */
export function pSit(swing: number): PandaPose {
  const p = pStand();
  p.body = [0, -7.2]; p.head = [1.4, -16.6];
  p.shoulders = [[-3.4, -11], [4.4, -11]];
  p.hips = [[-1, -1.4], [2.6, -1.4]];
  p.feet = [[3.6 + Math.sin(swing) * 1.8, 6.4], [1.4 + Math.sin(swing + 2.2) * 1.8, 6.8]];
  p.hands = [[-4.6, -3.4], [5.8, -4]];
  return p;
}
/** Hanging from the line by its paws (the line at y = 0; the body below it). */
export function pHang(dy: number): PandaPose {
  const p = pStand();
  const d = (q: P): P => [q[0], q[1] + 20 + dy];
  p.body = d(p.body); p.head = d(p.head); p.hips = [d(p.hips[0]), d(p.hips[1])]; p.feet = [d(p.feet[0]), d(p.feet[1])];
  p.shoulders = [d(p.shoulders[0]), d(p.shoulders[1])];
  p.hands = [[-2.6, -1.6], [4, -1.6]]; // gripping the line, always above it
  return p;
}
export function mixPanda(a: PandaPose, b: PandaPose, k: number): PandaPose {
  const m = (x: P, y: P): P => [lerp(x[0], y[0], k), lerp(x[1], y[1], k)];
  return {
    body: m(a.body, b.body), head: m(a.head, b.head),
    shoulders: [m(a.shoulders[0], b.shoulders[0]), m(a.shoulders[1], b.shoulders[1])],
    hands: [m(a.hands[0], b.hands[0]), m(a.hands[1], b.hands[1])],
    hips: [m(a.hips[0], b.hips[0]), m(a.hips[1], b.hips[1])],
    feet: [m(a.feet[0], b.feet[0]), m(a.feet[1], b.feet[1])],
    squash: lerp(a.squash, b.squash, k), eyes: k < 0.5 ? a.eyes : b.eyes, look: lerp(a.look, b.look, k),
  };
}

/** The panda's paths, in drawing order. `x, y` place its ground point; `face` is 1 (right) or -1. */
export function panda(x: number, y: number, face: number, p: PandaPose) {
  const o = (q: P): P => [x + face * q[0], y + q[1]];
  const limb = (a: P, b: P) => {
    const mid: P = [(a[0] + b[0]) / 2 + 0.6, (a[1] + b[1]) / 2 + 0.5]; // a soft elbow or knee
    return scribble([a, mid, b].map(o), 0.12, 2);
  };
  const rx = 6.2 / Math.sqrt(p.squash), ry = 6.9 * p.squash;
  const bodyC: P = [p.body[0], p.body[1] + (6.9 - ry)]; // squashing keeps its bottom on the ground
  const h = p.head;
  const patch = (c: P, tilt: number) => {
    const pts = ellipse([0, 0], 1.25, 1.75, 10).map(([a, b]) => [c[0] + a * Math.cos(tilt) - b * Math.sin(tilt), c[1] + a * Math.sin(tilt) + b * Math.cos(tilt)] as P);
    return scribble(pts.map(o), 0.05, 1);
  };
  const eyeL: P = [h[0] - 1.9, h[1] - 0.2], eyeR: P = [h[0] + 2.1, h[1] - 0.2];
  const pupil = (c: P) => {
    if (p.eyes === "shut") return scribble([o([c[0] - 0.7, c[1] + 0.3]), o([c[0] + 0.7, c[1] + 0.3])], 0.04, 1);
    if (p.eyes === "happy") return scribble([o([c[0] - 0.7, c[1] + 0.4]), o([c[0], c[1] - 0.4]), o([c[0] + 0.7, c[1] + 0.4])], 0.04, 1);
    return loop(o([c[0] + p.look * 0.45, c[1] + 0.1]), 0.42, 0.03);
  };
  return {
    // behind: the back arm and leg, then the ears
    limbsBack: limb(p.shoulders[0], p.hands[0]) + limb(p.hips[0], p.feet[0]),
    ears: loop(o([h[0] - 3.6, h[1] - 4.2]), 1.7, 0.08) + loop(o([h[0] + 4.2, h[1] - 4.1]), 1.7, 0.08),
    body: scribble(ellipse(bodyC, rx, ry, 14).map(o), 0.1, 1),
    limbsFront: limb(p.hips[1], p.feet[1]) + limb(p.shoulders[1], p.hands[1]),
    head: loop(o(h), 5.7, 0.12),
    patches: patch(eyeL, 0.35) + patch(eyeR, -0.35),
    eyes: pupil(eyeL) + pupil(eyeR),
    nose: loop(o([h[0] + 0.2, h[1] + 2.2]), 0.65, 0.03),
    mouth: scribble([o([h[0] - 0.6, h[1] + 3.3]), o([h[0] + 0.2, h[1] + 3.8]), o([h[0] + 1, h[1] + 3.3])], 0.05, 1),
  };
}

/** A chai cup (handle and a wisp of steam), its base centred at `p`. */
export function cup(p: P, t: number, steam = 1) {
  const o = (q: P): P => [p[0] + q[0], p[1] + q[1]];
  const wisp = (dx: number, ph: number) => {
    const pts: P[] = [];
    for (let i = 0; i <= 6; i++) pts.push(o([dx + Math.sin(t / 260 + ph + i * 0.9) * 0.9 * steam, -4.6 - i * 1.15 * steam]));
    return scribble(pts, 0.04, 1);
  };
  return {
    cup: scribble(([[-2.1, -4.2], [2.1, -4.2], [1.6, 0], [-1.6, 0], [-2.1, -4.2]] as P[]).map(o), 0.06, 2),
    handle: loop(o([2.6, -2.4]), 1.05, 0.04),
    steam: steam > 0 ? wisp(-0.6, 0) + wisp(0.8, 1.7) : "",
  };
}
