// The footer story as plain functions: the horse, the bot, the timeline and one frame of the scene.
// Used by the site (FooterStory.tsx, drawn live) and by the README renderer (scripts/readme), drawn
// ahead of time. Original drawing code, the same pencil as the header figure.
import { type J, type P, clamp01, crouchPose, ease, hangPose, lerp, loop, mix, scribble, sitPose, standPose } from "./HeaderStory";

// ---------- the horse ----------
// Local coordinates facing right, (0,0) = the ground under its middle. phase drives the gallop.
export function horse(x: number, y: number, face: number, phase: number, galloping: number, t: number) {
  const bounce = galloping ? -Math.abs(Math.sin(phase)) * 1.1 * galloping : 0;
  const o = (p: P): P => [x + face * p[0], y + p[1] + bounce];
  const leg = (hip: P, off: number) => {
    const s = Math.sin(phase + off) * 0.75 * galloping, lift = Math.max(0, Math.sin(phase + off + Math.PI / 2)) * galloping;
    const knee: P = [hip[0] + Math.sin(s) * 5.4, hip[1] + Math.cos(s) * 5.4];
    const s2 = s - lift * 1.1;
    const hoof: P = [knee[0] + Math.sin(s2) * 5.6, Math.min(-bounce, knee[1] + Math.cos(s2) * 5.6)];
    return scribble([hip, knee, hoof].map(o), 0.14, 2);
  };
  const body: P[] = [];
  for (let i = 0; i <= 12; i++) { const a = (i / 12) * Math.PI * 2; body.push([Math.cos(a) * 11, -14 + Math.sin(a) * 4.8]); }
  const sway = Math.sin(phase * 0.5 + t / 400) * 1.2 * (0.4 + galloping);
  return {
    hLegs: leg([-8, -11], 0) + leg([-6, -11], 0.7) + leg([8, -11], Math.PI) + leg([6, -11], Math.PI + 0.7),
    hBody: scribble(body.map(o), 0.12, 1),
    hNeck: scribble(([[8, -17], [12, -25], [17, -24.5], [18.5, -22.5], [14.5, -21.5], [11, -14]] as P[]).map(o), 0.12, 2),
    hDetail:
      scribble(([[12.6, -25.5], [13.4, -28.6], [14.4, -25.4]] as P[]).map(o), 0.1, 1) + // ear
      scribble(([[9, -18], [10.4, -21], [11.2, -24]] as P[]).map(o), 0.2, 1) + // mane
      scribble(([[-11, -16], [-15, -13 + sway], [-16.5, -8 + sway]] as P[]).map(o), 0.2, 2), // tail
    saddle: o([0, -19]) as P,
  };
}

// ---------- the bot ----------
// Orange, original. Local coordinates facing right, (0,0) = ground under it.
export function bot(x: number, y: number, face: number, run: number, carry: boolean, t: number, sulk: number) {
  const o = (p: P): P => [x + face * p[0], y + p[1]];
  const step = Math.sin(run) * 2 * (run ? 1 : 0);
  const tilt = sulk * 1.5;
  const head: P[] = [[-4.5, -13 + tilt], [4.5, -13 + tilt], [4.8, -6.4], [-4.8, -6.4], [-4.5, -13 + tilt]];
  const body: P[] = [[-3, -6.4], [3, -6.4], [3, -2.4], [-3, -2.4], [-3, -6.4]];
  const wob = Math.sin(t / 90) * 0.8;
  return {
    bShell: scribble(head.map(o), 0.1, 2) + scribble(body.map(o), 0.1, 2),
    bLines:
      scribble(([[-1.5, -2.4], [-1.5 + step, 0]] as P[]).map(o), 0.08, 1) + scribble(([[1.5, -2.4], [1.5 - step, 0]] as P[]).map(o), 0.08, 1) + // legs
      scribble(([[0, -13 + tilt], [wob * 0.4, -16 + tilt]] as P[]).map(o), 0.08, 1) + // antenna
      (carry
        ? scribble(([[-3, -5.5], [-4.6, -11], [-4, -15.5]] as P[]).map(o), 0.08, 1) + scribble(([[3, -5.5], [4.6, -11], [4, -15.5]] as P[]).map(o), 0.08, 1)
        : scribble(([[-3, -5.5], [-4.4, -3 - sulk]] as P[]).map(o), 0.08, 1) + scribble(([[3, -5.5], [4.4, -3 - sulk]] as P[]).map(o), 0.08, 1)),
    bBulb: loop(o([wob * 0.4, -16.8 + tilt]), 1.1, 0.05),
    bEyes: sulk > 0.5
      ? scribble(([[0.4, -9.6], [2.2, -9.2]] as P[]).map(o), 0.05, 1) + scribble(([[-2.4, -9.2], [-0.6, -9.6]] as P[]).map(o), 0.05, 1)
      : loop(o([1.6, -9.8]), 0.7, 0.04) + loop(o([-1.4, -9.8]), 0.7, 0.04),
  };
}

export const ellipse = (c: P, rx: number, ry: number, n = 14): P[] =>
  Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * Math.PI * 2; return [c[0] + Math.cos(a) * rx, c[1] + Math.sin(a) * ry] as P; });


/** The footer row, measured: width, the hairline, where the count sits and how wide it is. */
export type FootGeo = { W: number; lineY: number; slotL: number; slotMid: number; textW: number; baseline: number };
export type Ph = { name: string; ms: number };
const BOT_RUN = 95, HORSE_IN = 170, RIDE_BACK = 105;
export const seatX = (G: FootGeo) => G.slotL - 26;

/**
 * The timeline; durations depend on the row width. `intro`: "climb" has him climb out of the line
 * first (the site); "seated" starts with him getting up from his seat beside the count (the README).
 */
export function footerPhases(G: FootGeo, intro: "climb" | "seated" = "climb"): Ph[] {
  const botDist = Math.max(60, G.slotMid - 12);
  const opening: Ph[] = intro === "climb"
    ? [{ name: "buried", ms: 700 }, { name: "hands", ms: 1100 }, { name: "peek", ms: 900 }, { name: "pullout", ms: 1200 }, { name: "stand", ms: 450 }]
    : [{ name: "rise", ms: 650 }];
  return [
    ...opening,
    { name: "botPop", ms: 900 }, { name: "botGrab", ms: 650 },
    { name: "botRun", ms: (botDist / BOT_RUN) * 1000 }, // the horse comes in and he mounts during this
    { name: "throw", ms: 650 }, { name: "yank", ms: 700 }, { name: "turn", ms: 350 },
    { name: "rideBack", ms: (Math.max(40, seatX(G) + 6 - 70) / RIDE_BACK) * 1000 },
    { name: "release", ms: 1400 }, { name: "dismount", ms: 450 }, { name: "place", ms: 650 }, { name: "sit", ms: 650 },
  ];
}
export const phasesTotal = (P_: Ph[]) => P_.reduce((a, p) => a + p.ms, 0);

export type Fig = { x: number; y: number; face: number; j: J; buried: boolean; hand?: P };
export type Horse = { x: number; face: number; phase: number; gallop: number };
export type Bot = { x: number; y: number; face: number; run: number; carry: boolean; sulk: number; buried: boolean };
export type Scene = { fig: Fig | null; hz: Horse | null; bz: Bot | null; rope: string; lasso: string; countAt: P | null; real: boolean; gaze: P | null; done: boolean };

/**
 * Everything on the footer line at story time `t` (ms). `swingT` drives his idle legs. With
 * `active` false (story over, or never started) he is simply sitting beside the count.
 * Draw with a fixed setSeed per drawing: the scribbles inside are part of the frame.
 */
export function footerScene(t: number, swingT: number, G: FootGeo, P_: Ph[], active: boolean): Scene {
  const y = G.lineY;
  const startOf = (name: string) => { let a = 0; for (const p of P_) { if (p.name === name) return a; a += p.ms; } return a; };
  let done = false;
  // defaults: seated beside the count, the count in its place, nobody else around
  let fig: { x: number; y: number; face: number; j: J; buried: boolean; hand?: P } | null = { x: seatX(G), y, face: 1, j: sitPose((swingT / 1000) * 3.5, 0), buried: false };
  let hz: { x: number; face: number; phase: number; gallop: number } | null = null;
  let bz: { x: number; y: number; face: number; run: number; carry: boolean; sulk: number; buried: boolean } | null = null;
  let rope: string = "", lasso = "", countAt: P | null = null, real = true, gaze: P | null = null;

  if (active) {
    let acc = 0, ph = "done", k = 1;
    for (const p of P_) { if (t < acc + p.ms) { ph = p.name; k = (t - acc) / p.ms; break; } acc += p.ms; }
    if (ph === "done") { done = true; }
    const sx = seatX(G), hx0 = G.W + 60, ride = (dist: number) => dist * 0.16; // gallop phase per px
    const botRunStart = startOf("botRun"), botRunMs = P_.find((p) => p.name === "botRun")!.ms;
    const botStart: P = [G.slotMid, y];
    const botEnd = 12;
    const botXAt = (tt: number) => lerp(botStart[0], botEnd, clamp01((tt - botRunStart) / botRunMs));
    // the horse enters 0.4s into the bot's run, he mounts, then they chase until the throw
    const hIn = botRunStart + 400, hInMs = (Math.max(40, hx0 - (sx + 6)) / HORSE_IN) * 1000, mountAt = hIn + hInMs, mountMs = 450;
    const chaseStart = mountAt + mountMs, chaseEnd = startOf("throw");
    const lassoX = () => botEnd + 70;
    const throwAt = startOf("throw");

    switch (ph) {
      case "buried": fig = { x: sx, y: y + 45, face: 1, j: hangPose(swingT, 0), buried: true }; break;
      case "hands": fig = { x: sx, y: y + lerp(45, 0, ease(k)), face: 1, j: hangPose(swingT, 0.4), buried: true }; break;
      case "peek": fig = { x: sx, y: y - lerp(0, 3, ease(k * 2)) + Math.sin(k * Math.PI * 5) * 0.6 * (1 - k), face: 1, j: hangPose(swingT, 1), buried: true }; break;
      case "pullout": fig = { x: sx, y: y - 3 * (1 - ease(k)), face: 1, j: mix([[hangPose(swingT, 0.4), 1 - ease(k)], [crouchPose(), ease(k)]]), buried: k < 0.98 }; break;
      case "stand": fig = { x: sx, y, face: 1, j: mix([[crouchPose(), 1 - ease(k)], [standPose(0, false, 0), ease(k)]]), buried: false }; gaze = [40, -4]; break;
      case "botPop": {
        fig = { x: sx, y, face: 1, j: standPose(0, false, 0), buried: false };
        bz = { x: G.W - 4, y: y + lerp(18, 0, ease(k)), face: -1, run: 0, carry: false, sulk: 0, buried: true };
        gaze = [G.W - 4 - sx, -10]; break;
      }
      case "botGrab": {
        fig = { x: sx, y, face: 1, j: standPose(0, false, 0), buried: false };
        const bx = lerp(G.W - 4, G.slotMid, ease(k));
        bz = { x: bx, y, face: -1, run: k * 8, carry: k > 0.6, sulk: 0, buried: false };
        if (k > 0.6) { real = false; countAt = [bx, y - 17 - (1 - ease((k - 0.6) / 0.4)) * 2]; }
        gaze = [bx - sx, -10]; break;
      }
      default: break;
    }

    if (ph === "botRun" || ph === "throw" || ph === "yank" || ph === "turn" || ph === "rideBack" || ph === "release") real = false;

    if (ph === "botRun") {
      const bx = botXAt(t);
      bz = { x: bx, y, face: -1, run: (G.slotMid - bx) * 0.45, carry: true, sulk: 0, buried: false };
      countAt = [bx, y - 17 + Math.abs(Math.sin((G.slotMid - bx) * 0.22)) * -1];
      // the figure turns to watch, then the horse arrives and he hops on
      if (t < hIn + hInMs) {
        fig = { x: sx, y, face: -1, j: standPose(0, false, 0), buried: false };
        if (t > hIn) {
          const hk = clamp01((t - hIn) / hInMs), hx = lerp(hx0, sx + 6, 1 - (1 - hk) * (1 - hk)); // slows into the stop
          hz = { x: hx, face: -1, phase: ride(hx0 - hx), gallop: 1 - ease(clamp01((hk - 0.75) / 0.25)) };
        }
        gaze = [bx - sx, -6];
      } else if (t < chaseStart) {
        const mk = clamp01((t - mountAt) / mountMs);
        hz = { x: sx + 6, face: -1, phase: 0, gallop: 0 };
        const saddle = horse(sx + 6, y, -1, 0, 0, t).saddle;
        fig = { x: lerp(sx, saddle[0] + 1, ease(mk)), y: lerp(y, saddle[1], ease(mk)) - Math.sin(mk * Math.PI) * 9, face: -1, j: mix([[standPose(0, false, 0), 1 - mk], [sitPose(0, 0), mk]]), buried: false };
      } else {
        // the chase: he gains on the bot, swinging the lasso
        const ck = clamp01((t - chaseStart) / Math.max(1, chaseEnd - chaseStart));
        const hx = lerp(sx + 6, lassoX(), ck * ck * (3 - 2 * ck) * 0.4 + ck * 0.6);
        hz = { x: hx, face: -1, phase: ride(sx + 6 - hx) + t / 90, gallop: 1 };
        const hs = horse(hx, y, -1, hz.phase, 1, t);
        const a = t / 140;
        const c: P = [hs.saddle[0] - 2, hs.saddle[1] - 26];
        const hand: P = [c[0] + Math.cos(a) * 4, c[1] + 6 + Math.sin(a) * 1.4];
        fig = { x: hs.saddle[0] + 1, y: hs.saddle[1], face: -1, j: sitPose(0.6, 0), buried: false, hand };
        lasso = scribble(ellipse([c[0] + Math.cos(a) * 1.5, c[1]], 6.5, 2.2), 0.1, 1) + scribble([hand, [c[0] + Math.cos(a) * 6.5, c[1] + Math.sin(a) * 2.2]], 0.1, 2);
        gaze = [bx - hx, -4];
      }
    }

    if (ph === "throw" || ph === "yank" || ph === "turn" || ph === "rideBack" || ph === "release") {
      // after the chase the horse is at lassoX (then rides back)
      let hx = lassoX(), face = -1, gallop = 0, phase = 0;
      if (ph === "throw") { hx = lassoX() - 4 * ease(k); gallop = 1 - ease(k); phase = t / 90; }
      if (ph === "yank") { hx = lassoX() - 4 + Math.sin(k * Math.PI) * 2; }
      if (ph === "turn") { face = k < 0.5 ? -1 : 1; }
      if (ph === "rideBack") { face = 1; hx = lerp(lassoX() - 4, sx + 6, ease(k)); gallop = 0.75; phase = ride(hx - lassoX()); }
      if (ph === "release") { face = 1; hx = sx + 6; }
      hz = { x: hx, face, phase, gallop };
      const hs = horse(hx, y, face, phase, gallop, t);
      // rope hand: low and forward for the throw, raised overhead once the count is his
      // (held up clear of his head, which tops out about 25px above the saddle)
      const lift = ph === "throw" ? 0 : ph === "yank" ? ease(k) : 1;
      const hand: P = [hs.saddle[0] + face * lerp(6, 4, lift), hs.saddle[1] - lerp(10, 25, lift)];
      fig = { x: hs.saddle[0] - face * 1, y: hs.saddle[1], face, j: sitPose(0.6, 0), buried: false, hand };

      // the bot: caught, yanked, then dragged behind the horse on the rope, then let go
      let bx = botEnd, sulk = 0, botY = y;
      if (ph === "throw") { bx = botEnd; }
      if (ph === "yank") { bx = botEnd + 6 * ease(k); botY = y - Math.sin(k * Math.PI) * 4; }
      if (ph === "turn") { bx = botEnd + 6; }
      if (ph === "rideBack") { bx = hx - 30; botY = y - Math.abs(Math.sin(t / 120)) * 1.5; sulk = 0.3; }
      if (ph === "release") { bx = sx + 6 - 30; sulk = ease(clamp01((k - 0.2) / 0.3)); botY = y + (k > 0.6 ? ease((k - 0.6) / 0.4) * 18 : 0); }
      bz = { x: bx, y: botY, face: ph === "rideBack" || ph === "release" ? 1 : -1, run: ph === "rideBack" ? t / 40 : 0, carry: ph === "throw", sulk, buried: ph === "release" && k > 0.55 };

      // the lasso: flies out, closes around the bot, stays on it while it is dragged
      const ringAt: P = [bx, botY - 7];
      if (ph === "throw") {
        const fk = ease(k), from: P = [hand[0], hand[1] - 12], c: P = [lerp(from[0], ringAt[0], fk), lerp(from[1], ringAt[1], fk) - Math.sin(fk * Math.PI) * 14];
        const r = lerp(6.5, 5.6, fk);
        lasso = scribble(ellipse(c, r, lerp(2.2, 3.2, fk)), 0.1, 1);
        rope = scribble([hand, [(hand[0] + c[0]) / 2, (hand[1] + c[1]) / 2 - 4 * (1 - fk)], c], 0.1, 3);
        countAt = [bx, y - 17];
      } else if (ph !== "release" || k < 0.35) {
        lasso = scribble(ellipse(ringAt, 5.4, 2.8), 0.1, 1);
        const sag = ph === "rideBack" ? 3 : 2;
        rope = scribble([hand, [(hand[0] + ringAt[0]) / 2, (hand[1] + ringAt[1]) / 2 + sag], ringAt], 0.1, 3);
      } else if (k < 0.55) {
        lasso = scribble(ellipse([bx, botY - 1 - (k - 0.35) * 10], 5.4, 1.4), 0.1, 1); // shaken off, falls
      }

      // the count: pops out of the bot's hands into his on the yank, rides home with him
      if (ph === "yank") { const from: P = [bx, y - 17], to = hand; const yk = ease(k); countAt = [lerp(from[0], to[0], yk), lerp(from[1], to[1] - 3, yk) - Math.sin(yk * Math.PI) * 12]; }
      if (ph === "turn" || ph === "rideBack" || ph === "release") countAt = [hand[0], hand[1] - 3];
      gaze = ph === "rideBack" ? [24, -4] : [bx - hx, -2];
    }

    if (ph === "dismount" || ph === "place" || ph === "sit") {
      hz = { x: sx + 6 + (ph === "dismount" ? 0 : ((t - startOf("place")) / 1000) * 120), face: 1, phase: (t - startOf("place")) / 110, gallop: ph === "dismount" ? 0 : 0.55 };
      if (ph === "dismount") {
        const saddle = horse(sx + 6, y, 1, 0, 0, t).saddle;
        const fx = lerp(saddle[0] - 1, sx, ease(k)), fy = lerp(saddle[1], y, ease(k)) - Math.sin(k * Math.PI) * 7;
        const hand: P = [fx + 4, fy - lerp(25, 31, ease(k))]; // still holding it up, above his head
        fig = { x: fx, y: fy, face: 1, j: mix([[sitPose(0.6, 0), 1 - k], [standPose(0, false, 0), k]]), buried: false, hand };
        countAt = [hand[0], hand[1] - 3]; real = false;
      } else if (ph === "place") {
        // lowers it from overhead into its slot, arcing clear of his head
        const pk = ease(k);
        fig = { x: sx, y, face: 1, j: standPose(0, false, pk), buried: false };
        countAt = [lerp(sx + 4, G.slotMid, pk), lerp(y - 34, G.baseline, pk * pk)]; real = k > 0.97;
        if (k > 0.97) countAt = null;
      } else {
        fig = { x: sx, y, face: 1, j: mix([[standPose(0, false, 0), 1 - ease(k)], [sitPose(0, 0), ease(k)]]), buried: false };
      }
      if (hz.x > G.W + 60) hz = null;
    }
  }
  return { fig, hz, bz, rope, lasso, countAt, real, gaze, done };
}
