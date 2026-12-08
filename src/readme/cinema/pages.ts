// The new pages of "The Secret Life of Diwakar Bhagat" (drafts/the-secret-life.md): the header,
// the cold open, the title card, the quiet page by the sea, the face, the answer, the credits and
// the post-credits cliffhanger. Same pencil, same kit as the four action chapters (scenes.ts).
import { type J, type P, butterfly, crouchPose, ease, mix, plane, setSeed, sitPose, standPose } from "../../components/line-figure/HeaderStory";
import { mixPanda, pHang, pStand } from "../panda";
import { CHALK, chalkFilter } from "./chalk";
import { cup as cupParts } from "../panda";
import {
  type Lang, type Theme, DT, PAL, trLine, katana, r1, botSvg, bubble, cinema, cloak, strip, ropeGear, coat, ellipse, hero, ironMask, lerp, loop, pandaSvg, pth, scribble, sfx, toPanel, tr,
} from "./kit";

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const seg = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const on = (t: number, a: number, b: number) => t >= a && t < b;
function cupSvg(p: P, t: number) { const d = cupParts(p, t, 1); return pth(d.steam, "kt") + pth(d.handle, "kf") + pth(d.cup, "kf"); }
const bowBot = (x: number, y: number, bow: number, t: number, k = 1.5) => // the bot, tipping forward from its feet
  `<g transform="translate(${x} ${y}) rotate(${(-bow * 28).toFixed(1)}) scale(${k}) translate(${-x} ${-y})">${botSvg(x, y, 1, 0, false, t, 0)}</g>`;
/**
 * Mr Mac, keeper of the AI source model: a little retro computer (scene units, ground at (x, y)).
 * A screen with a face, a floppy slot and a dial on the base. `tilt` bows him forward (radians).
 */
export function macSvg(x: number, y: number, t: number, tilt = 0, k = 1) {
  const blink = t % 3300 < 140;
  const o = (q: P): P => { const c = Math.cos(tilt), sn = Math.sin(tilt); const qx = q[0] * k, qy = q[1] * k; return [x + qx * c - qy * sn, y + qx * sn + qy * c]; };
  const rect = (x0: number, y0: number, x1: number, y1: number) => scribble(([[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]] as P[]).map(o), 0.12, 2);
  const eyes = blink ? scribble([o([-3.4, -14.6]), o([-1.8, -14.6])], 0.05, 1) + scribble([o([1.8, -14.6]), o([3.4, -14.6])], 0.05, 1)
    : loop(o([-2.6, -14.8]), 0.7 * k, 0.04) + loop(o([2.6, -14.8]), 0.7 * k, 0.04);
  return pth(rect(-12, -5, 12, 0), "kf") + pth(rect(-10.5, -22, 10.5, -5), "kf") + pth(rect(-7.5, -19.5, 7.5, -8.5), "kf") + // base, case, screen (boxy, like an old desktop)
    pth(eyes, "kk") + pth(scribble([o([-2.6, -12.2]), o([0, -11]), o([2.6, -12.2])], 0.05, 2), "k") + // a smile
    pth(scribble([o([-8, -2.6]), o([-1, -2.6])], 0.05, 1), "k2") + pth(loop(o([8, -2.6]), 1.3 * k, 0.05), "k") + pth(scribble([o([4, -3.4]), o([4.6, -1.8])], 0.05, 1), "k") +
    pth(scribble([o([-9.4, -21]), o([-8, -20.2]), o([-9.4, -19.4])], 0.05, 1), "k"); // a little play mark in the corner
}

/** Kneeling, head bowed, a hand to the face. */
function kneelPose(shake: number): J {
  return { hip: [0, -8.5], neck: [4.6, -19 + shake], head: [7.2, -21.5 + shake], shoulder: [4, -17 + shake], elbow: [7.4, -13.5], hand: [7.6, -19 + shake],
    k1: [4, -0.6], f1: [-3.2, 0], k2: [2.8, -0.8], f2: [-4.4, -0.3] };
}
/** A bow from standing: `k` 0 upright … 1 bowed. */
function bowPose(k: number): J {
  const j = standPose(0, false, 0);
  return { ...j, neck: [j.neck[0] + 5 * k, j.neck[1] + 3 * k], shoulder: [j.shoulder[0] + 4.2 * k, j.shoulder[1] + 2.6 * k], head: [j.head[0] + 7 * k, j.head[1] + 4.4 * k],
    elbow: [j.elbow[0] + 2 * k, j.elbow[1] + 1.4 * k], hand: [j.hand[0] + 0.6 * k, j.hand[1] + 0.6 * k] };
}
// a cloud: a chain of scribbled bumps (panel px)
const cloud = (x: number, y: number, w: number) => {
  let d = scribble([[x, y], [x + w, y]], 0.5, 6);
  const n = 5;
  for (let i = 0; i < n; i++) {
    const cxp = x + w * (0.12 + 0.76 * (i / (n - 1))), r = w * (0.11 + 0.08 * Math.abs(Math.sin(i * 1.9 + w)));
    const pts: P[] = []; for (let k = 0; k <= 10; k++) { const a = Math.PI + (k / 10) * Math.PI; pts.push([cxp + Math.cos(a) * r, y + Math.sin(a) * r * 0.9]); }
    d += scribble(pts, 0.5, 2);
  }
  return d;
};
// tall grass in the foreground, swaying (CSS only, panel px)
function grass(W: number, base: number, n: number, h0: number, front = false): string {
  const groups = ["", "", "", ""];
  for (let i = 0; i < n; i++) {
    const x = (i / n) * W + Math.sin(i * 12.7) * 8, h = h0 * (0.7 + 0.5 * Math.abs(Math.sin(i * 3.3))), lean = Math.sin(i * 5.1) * 6;
    groups[i % 4] += scribble([[x, base + 4], [x + lean * 0.4, base - h * 0.5], [x + lean, base - h]], 0.4, 3) + (i % 3 === 0 ? scribble([[x + lean * 0.4, base - h * 0.5], [x + lean * 0.4 + 7, base - h * 0.75]], 0.3, 2) : "");
  }
  // one shear per group, anchored at the ground, each group out of step with the others
  return groups.map((d, g) => `<g class="mv" style="transform-origin:0 ${base}px;animation:shear ${(2.8 + g * 0.45).toFixed(2)}s ease-in-out ${(-g * 0.7).toFixed(1)}s infinite alternate">${pth(d, front ? "k" : "so")}</g>`).join("");
}
// =========================================================================================
// The header: the name, hand-lettered in pencil; he straightens the "g" and sits on the "B"
// =========================================================================================
// A tiny single-stroke pencil alphabet: strokes on a 10-unit cap height, baseline at 10.
const GLYPHS: Record<string, { w: number; s: P[][]; dot?: P }> = {
  D: { w: 8, s: [[[0, 0], [0, 10]], [[0, 0], [4, 0], [7, 2], [8, 5], [7, 8], [4, 10], [0, 10]]] },
  i: { w: 1, s: [[[0.5, 4], [0.5, 10]]], dot: [0.5, 1.8] },
  w: { w: 6.4, s: [[[0, 4], [1.6, 10], [3.2, 6], [4.8, 10], [6.4, 4]]] },
  a: { w: 5.2, s: [[[5, 5], [3, 4], [1, 5], [0, 7.5], [1, 9.6], [3, 10], [5, 8.5]], [[5.2, 4], [5.2, 10]]] },
  k: { w: 5, s: [[[0, 0], [0, 10]], [[4.6, 4], [0, 7.4]], [[1.7, 6.3], [5, 10]]] },
  r: { w: 3.8, s: [[[0, 4], [0, 10]], [[0, 6.2], [1.6, 4.4], [3.8, 4.1]]] },
  B: { w: 7, s: [[[0, 0], [0, 10]], [[0, 0], [4, 0], [6, 1.2], [6, 3.6], [4, 4.8], [0, 4.8]], [[4, 4.8], [6.6, 6], [6.9, 8.6], [4.6, 10], [0, 10]]] },
  h: { w: 5, s: [[[0, 0], [0, 10]], [[0, 6], [1.6, 4.3], [3.8, 4.2], [5, 5.5], [5, 10]]] },
  g: { w: 5.2, s: [[[5, 5], [3, 4], [1, 5], [0, 7], [1, 8.8], [3, 9], [5, 8]], [[5.2, 4], [5.2, 12], [4.2, 13.6], [2, 14], [0, 13]]] },
  t: { w: 4, s: [[[1.5, 1.4], [1.5, 9], [2.4, 10], [4, 9.6]], [[0, 4.2], [3.7, 4.2]]] },
};
export function header(theme: Theme, ln: Lang): string {
  const W = 830, H = 190, lineY = 150, S = 2.2, CX = W / 2 / S;
  const K = 2.05, GAP = 1.7, SPACE = 4.5; // glyph units → scene units
  const name = "Diwakar Bhagat";
  // lay out the letters on the line
  let x = 0; const placed: { ch: string; x: number }[] = [];
  for (const ch of name) { if (ch === " ") { x += SPACE; continue; } placed.push({ ch, x }); x += GLYPHS[ch].w + GAP; }
  const total = (x - GAP) * K, x0 = CX - total / 2;
  const gIdx = placed.findIndex((p) => p.ch === "g"), bIdx = placed.findIndex((p) => p.ch === "B");
  const at = (i: number) => x0 + placed[i].x * K;
  const gX = at(gIdx), bX = at(bIdx), bTop = lineY - 10 * K;
  const strokeLen = (s: P[]) => s.reduce((a, p, i) => (i ? a + Math.hypot(p[0] - s[i - 1][0], p[1] - s[i - 1][1]) : 0), 0);
  const partial = (s: P[], len: number): P[] => { const out: P[] = [s[0]]; let left = len; for (let i = 1; i < s.length && left > 0; i++) { const d = Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]); if (d <= left) { out.push(s[i]); left -= d; } else { const f = left / d; out.push([lerp(s[i - 1][0], s[i][0], f), lerp(s[i - 1][1], s[i][1], f)]); left = 0; } } return out; };
  const totalLen = placed.reduce((a, p) => a + GLYPHS[p.ch].s.reduce((b, s) => b + strokeLen(s), 0), 0);
  const WRITE = 2400;
  const lettering = (t: number, gTilt: number) => {
    let budget = totalLen * seg(t, 0, WRITE), d = "", tip: P | null = null, dots = "";
    for (let i = 0; i < placed.length; i++) {
      const { ch, x: gx } = placed[i], gl = GLYPHS[ch];
      const map = (p: P): P => {
        let px = x0 + (gx + p[0]) * K, py = lineY - (10 - p[1]) * K;
        if (i === gIdx && gTilt) { const cx = gX + 2.6 * K, cy = lineY; const dx = px - cx, dy = py - cy; px = cx + dx * Math.cos(gTilt) - dy * Math.sin(gTilt); py = cy + dx * Math.sin(gTilt) + dy * Math.cos(gTilt); }
        return [px, py];
      };
      for (const s of gl.s) { if (budget <= 0) break; const L = strokeLen(s); const pts = budget >= L ? s : partial(s, budget); budget -= L; d += scribble(pts.map(map), 0.12, 2); tip = map(pts[pts.length - 1]); }
      if (gl.dot && budget > 0) dots += loop(map(gl.dot), 0.7, 0.05);
    }
    return { svg: pth(d, "k3") + pth(dots, "kk"), tip };
  };
  const swordX = x0 - 20;
  const frame = (t: number) => {
    let sc = "";
    // a katana planted in the line, the blade going in at a slant
    sc += `<g clip-path="url(#above)">${katana([swordX, lineY - 20], Math.PI / 2 + 0.28, 26)}</g>` + pth(scribble([[swordX - 3, lineY - 1], [swordX + 6, lineY - 1]], 0.2, 2), "kt");
    // the "g" is written crooked; he shoulders it upright (with an overshoot) at 4400-5000
    const fix = seg(t, 4400, 5000), tilt = t < 4400 ? 0.42 : 0.42 * (1 - ease(fix)) - Math.sin(fix * Math.PI) * 0.12;
    const L = lettering(t, tilt);
    sc += L.svg;
    if (t < WRITE && L.tip) sc += pth(scribble([L.tip, [L.tip[0] + 3, L.tip[1] - 7]], 0.05, 1), "k2"); // the pencil, writing
    // the figure: climbs out of the line right of the name, walks to the g, pushes it, walks to the B, hops up, sits
    const startX = x0 + total + 16;
    let fx = startX, fy = lineY, face = -1, j: J = standPose(0, false, 0), clip = false, look: P = [-40, -4];
    if (t < WRITE) return { scene: sc };
    if (t < 3400) { const k = seg(t, WRITE, 3400); fy = lineY + lerp(30, 0, ease(k)); j = mix([[crouchPose(), 1 - k], [standPose(0, false, 0), k]]); clip = k < 0.9; }
    else if (t < 4400) { const k = ease(seg(t, 3400, 4400)); fx = lerp(startX, gX + 5.2 * K + 6, k); j = standPose((startX - fx), true, 0); look = k > 0.7 ? [-20, 8] : [-40, -4]; }
    else if (t < 5000) { fx = gX + 5.2 * K + 6 - ease(fix) * 2; const lean = Math.sin(fix * Math.PI); j = { ...standPose(0, false, 0.6), neck: [3 * lean, -27 + lean] , head: [4.4 * lean + 1, -32 + lean * 1.5] } as J; }
    else if (t < 6200) { const k = ease(seg(t, 5000, 6000)); fx = lerp(gX + 5.2 * K + 4, bX + 3.5 * K, k); j = standPose(Math.abs(fx - gX) , true, 0);
      if (t >= 5700) { const h = seg(t, 5700, 6200); fy = lerp(lineY, bTop, ease(h)) - Math.sin(h * Math.PI) * 10; j = mix([[standPose(0, false, 0), 1 - h], [crouchPose(), Math.sin(h * Math.PI)]]); } }
    else { const k = seg(t, 6200, 6800); fx = bX + 3.5 * K; fy = bTop + 0.6; face = 1; j = mix([[standPose(0, false, 0), 1 - ease(k)], [sitPose((t / 1000) * 3.5, 0), ease(k)]]); look = [40, -6]; }
    const h = hero(fx, fy, face, j, look, t);
    sc += clip ? `<g clip-path="url(#above)">${h.svg}</g>` : h.svg;
    return { scene: sc };
  };
  // the butterfly: four drawings of its wings on a small strip, wandering over the name
  const bfly = Array.from({ length: 4 }, (_, n) => pth(butterfly([0, 0], [0, 0.55, 1, 0.55][n], -0.2), "kf"));
  const flap = `<style>@keyframes bfw{to{transform:translateX(-160px)}}</style><g style="animation:bfw 340ms steps(4) infinite">${bfly.map((d, n) => `<g transform="translate(${n * 40} 0)">${d}</g>`).join("")}</g>`;
  const path = [[650, 70], [560, 40], [470, 78], [380, 46], [300, 64], [ (x0 + 3.5 * K) * S - CX * S + W / 2 + 0, lineY - 10 * K * S - 46 ], [640, 30], [650, 70]];
  const kfB = `@keyframes wander{${path.map(([x, y], i) => `${Math.round((i / (path.length - 1)) * 100)}%{transform:translate(${x.toFixed(0)}px,${y.toFixed(0)}px)}`).join("")}}`;
  const butterflyLayer = `<style>${kfB}</style><g class="mv" style="animation:wander 16s ease-in-out infinite"><svg x="-28" y="-28" width="56" height="56" viewBox="-28 -28 56 56" overflow="hidden"><g transform="scale(3.2)">${flap}</g></svg></g>`;
  // the paper plane glides across now and then
  const planeLayer = `<style>@keyframes glide{0%{transform:translate(900px,22px);opacity:0}5%{opacity:1}45%{transform:translate(-80px,64px);opacity:1}46%,100%{transform:translate(-80px,64px);opacity:0}}</style>` +
    `<g class="mv" style="animation:glide 14s cubic-bezier(.45,.05,.55,.95) 2s infinite"><g transform="scale(2.2)">${pth(plane([0, 0], Math.PI + 0.12), "kf")}</g></g>`;
  // spring: pink petals blowing across on the wind
  let petals = "";
  for (let i = 0; i < 18; i++) {
    const y = 20 + ((i * 41) % 150), dur = 7 + (i % 6) * 0.9, d = -((i * 1.37) % dur), sc = 1.6 + (i % 3) * 0.5;
    petals += `<g class="mv" style="animation:blowx ${dur.toFixed(1)}s linear ${d.toFixed(1)}s infinite"><g transform="translate(${W + 30} ${y}) scale(${sc})">` +
      `<g class="mv" style="transform-box:fill-box;transform-origin:center;animation:spinp ${(1.6 + (i % 4) * 0.5).toFixed(1)}s linear infinite">` +
      `<path d="M0 0 C1.6 -1.6 3.6 -1.2 4.4 0 C3.6 1.2 1.6 1.6 0 0 Z" style="fill:${PAL[theme].petal};stroke:${PAL[theme].petal};stroke-width:.4"/></g></g></g>`;
  }
  return cinema({ theme, lang: ln, W, H, lineY, S, cx: CX, action: 6900, hold: 3600, frame, backdrop: "", front: butterflyLayer + planeLayer + petals,
    label: "Diwakar Bhagat, hand-lettered in pencil. A small sketched man climbs out of the line, pushes the crooked g upright and sits on the B." });
}

// =========================================================================================
// Page 0: the cold open (it begins at the end)
// =========================================================================================
export function coldOpen(theme: Theme, ln: Lang): string {
  const W = 830, H = 300, lineY = 262, S = 2.6, CX = 160;
  const px = toPanel(W, lineY, S, CX);
  const P = PAL[theme];
  const storm = theme === "dark" ? { sky: "#1b2028", cloud: "#3a414c", cloudDark: "#262c35", rain: "#8a96a8", bolt: "#f4f7ff" } : { sky: "#d9dde2", cloud: "#9aa1aa", cloudDark: "#6f7680", rain: "#5d6673", bolt: "#ffffff" };
  setSeed(424);
  // storm clouds: heavy grey masses, hatched underneath like screentone, rolling slowly
  const mass = (x: number, y: number, w: number, h: number, fill: string) => {
    const pts: P[] = [];
    for (let i = 0; i <= 18; i++) { const a = Math.PI + (i / 18) * Math.PI; const bump = 0.75 + 0.25 * Math.abs(Math.sin(i * 1.7 + x)); pts.push([x + w / 2 + Math.cos(a) * w / 2, y + Math.sin(a) * h * bump]); }
    pts.push([x + w * 0.9, y + h * 0.18], [x + w * 0.1, y + h * 0.2], pts[0]);
    const hatch = Array.from({ length: Math.floor(w / 9) }, (_, i) => scribble([[x + 8 + i * 9, y + h * 0.05], [x + 2 + i * 9, y + h * 0.24]], 0.4, 1)).join("");
    return `<path d="${r1(scribble(pts, 1.2, 2))}" style="fill:${fill};stroke:${P.ink};stroke-width:1.4;stroke-opacity:.55"/>` + pth(hatch, "kt");
  };
  const clouds = `<rect x="0" y="0" width="${W}" height="${H}" style="fill:${storm.sky}"/>` +
    `<g class="mv" style="animation:drift 30s ease-in-out infinite alternate">${mass(-40, 92, 360, 70, storm.cloudDark)}${mass(260, 70, 420, 84, storm.cloud)}${mass(600, 104, 300, 66, storm.cloudDark)}</g>` +
    `<g class="mv" style="animation:drift2 22s ease-in-out infinite alternate">${mass(120, 128, 300, 48, storm.cloud)}${mass(470, 140, 280, 44, storm.cloudDark)}</g>`;
  // lightning: a bolt from the clouds and a white flash, every 7 seconds (CSS, so it keeps striking in the hold)
  const bolt = scribble([[560, 92], [540, 140], [562, 146], [530, 206], [552, 210], [512, lineY]], 0.6, 2);
  const lightning = `<style>@keyframes strike{0%,86%,100%{opacity:0}87%,89%{opacity:1}88%{opacity:.2}90.5%{opacity:.9}92%{opacity:0}}` +
    `@keyframes flashsky{0%,86%,100%{opacity:0}87%{opacity:.75}88%{opacity:.1}90.5%{opacity:.55}93%{opacity:0}}</style>` +
    `<rect class="mv" width="${W}" height="${H}" style="fill:${storm.bolt};opacity:0;animation:flashsky 7s linear 1.2s infinite"/>` +
    `<g class="mv" style="opacity:0;animation:strike 7s linear 1.2s infinite"><path d="${r1(bolt)}" style="fill:none;stroke:${storm.bolt};stroke-width:7;stroke-linecap:round;stroke-linejoin:round;opacity:.6"/>` +
    `<path d="${r1(bolt)}" style="fill:none;stroke:${P.ink};stroke-width:2.4;stroke-linejoin:round"/></g>`;
  // rain: three depths of slanted streaks, each layer one moving pattern
  const rainLayer = (n: number, len: number, w: number, dur: number, op: number, seed: number) => {
    setSeed(seed); let d = "";
    for (let i = 0; i < n; i++) { const x = (i * 97 + seed * 13) % (W + 200) - 100, y = (i * 53 + seed * 7) % (H + 80) - 80; d += `M${x} ${y} l${(-len * 0.28).toFixed(1)} ${len}`; }
    return `<g class="mv" style="animation:rain${seed} ${dur}s linear infinite"><path d="${d}" style="fill:none;stroke:${storm.rain};stroke-width:${w};stroke-linecap:round;opacity:${op}"/><path d="${d}" transform="translate(${(H + 80) * 0.28} ${-(H + 80)})" style="fill:none;stroke:${storm.rain};stroke-width:${w};stroke-linecap:round;opacity:${op}"/></g>` +
      `<style>@keyframes rain${seed}{to{transform:translate(${(-(H + 80) * 0.28).toFixed(1)}px,${H + 80}px)}}</style>`;
  };
  const backdrop = clouds + lightning + grass(W, lineY, 90, 30) + rainLayer(70, 16, 1, 1.4, 0.35, 1);
  const front = rainLayer(60, 26, 1.4, 0.9, 0.55, 2) + rainLayer(26, 40, 1.8, 0.65, 0.5, 3) + grass(W, H - 2, 46, 46, true);
  const line = tr("なおせるよ。", "I can fix you.");
  const frame = (t: number) => {
    const shake = on(t, 1800, 2600) ? Math.sin(t / 45) * 0.5 : 0;
    const h = hero(150, lineY, 1, kneelPose(shake), [20, 30], t);
    const pp = pStand(); pp.hands = [pp.hands[0], [9, -17]]; pp.eyes = "shut"; pp.head = [pp.head[0] + 1.2, pp.head[1] + 1.4];
    const sc = h.svg + pandaSvg(172, lineY, -1, pp);
    let ov = "";
    if (on(t, 1250, 2300)) ov += sfx([660, 70], "ゴロゴロ", seg(t, 1250, 1400), -6, true, "RUMBLE");
    if (t >= 2600) ov += bubble(px([108, lineY - 58]), tr("…強くなりたい。", "…I want to be stronger."), px([156, lineY - 22]), seg(t, 2600, 2800), 14);
    // the answer, typed out at the bottom like a film subtitle in the rain
    if (t >= 3600) {
      const parts = line.split("\n§"), ja = parts[0], en = parts[1] ?? "";
      const k = seg(t, 3600, 5200), nJa = Math.ceil(k * 1.6 * [...ja].length), nEn = Math.max(0, Math.ceil((k * 1.6 - 0.6) * en.length));
      const cursor = k < 1 && Math.floor(t / 250) % 2 ? "▍" : "";
      const mono = `ui-monospace,'SF Mono',Menlo,Consolas,monospace`;
      const sx = 610; // the right third, clear of the two of them
      ov += `<rect x="${sx - 130}" y="${H - 62}" width="260" height="${en ? 46 : 30}" style="fill:#000;opacity:.62"/>` +
        `<text x="${sx}" y="${H - 42}" text-anchor="middle" style="font:700 16px 'Hiragino Sans','Yu Gothic','Noto Sans CJK JP',sans-serif;fill:#fff;letter-spacing:.08em">${[...ja].slice(0, nJa).join("")}${nEn ? "" : cursor}</text>` +
        (en ? `<text x="${sx}" y="${H - 24}" text-anchor="middle" style="font:600 13px ${mono};fill:#fff;letter-spacing:.06em">${en.slice(0, nEn)}${nEn ? cursor : ""}</text>` : "");
    }
    return { scene: sc, over: ov };
  };
  return cinema({ theme, lang: ln, W, H, lineY, S, cx: CX, action: 5600, hold: 4000, frame, backdrop, front, tc: 0, turn: true,
    label: "A thunderstorm. Grey clouds, rain, lightning. A sketched man kneels in tall grass: I want to be stronger. Beside him the panda answers: I can fix you." });
}

// =========================================================================================
// Page 1: the title card, then "72 hours earlier"
// =========================================================================================
export function titleCard(theme: Theme, ln: Lang): string {
  const W = 830, H = 300, lineY = 300, S = 1, CX = W / 2;
  const c = PAL[theme];
  const FRAK = `'STIX Two Math','Cambria Math','Noto Sans Math','Apple Symbols','Segoe UI Symbol',serif`; // inside style="", so single quotes
  const JPF = `'Hiragino Mincho ProN','Yu Mincho','Noto Serif CJK JP','Noto Serif JP',serif`;
  // 集中線: manga focus lines rushing at the title, ink on ink-black, slowly turning
  let lines = "";
  for (let i = 0; i < 96; i++) {
    const a = (i / 96) * Math.PI * 2 + Math.sin(i * 7.7) * 0.02, r0 = 120 + Math.abs(Math.sin(i * 3.1)) * 70, w = 0.6 + Math.abs(Math.sin(i * 5.3)) * 2.6;
    const p0: P = [W / 2 + Math.cos(a) * r0, H / 2 + Math.sin(a) * r0 * 0.55], p1: P = [W / 2 + Math.cos(a) * 700, H / 2 + Math.sin(a) * 700 * 0.55];
    lines += `<path d="M${p0[0].toFixed(1)} ${p0[1].toFixed(1)} L${p1[0].toFixed(1)} ${p1[1].toFixed(1)}" style="stroke:${c.paper};stroke-width:${w.toFixed(2)};stroke-linecap:round;opacity:.9"/>`;
  }
  // ink splatter around the edges
  let ink = "";
  for (let i = 0; i < 26; i++) { const a = i * 2.39996, r = 300 + (i % 5) * 40, x = W / 2 + Math.cos(a) * r, y = H / 2 + Math.sin(a) * r * 0.45, rr = 2 + (i % 4) * 2.5;
    ink += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${rr}" style="fill:${c.paper}"/>`; }
  const backdrop = `<rect width="${W}" height="${H}" style="fill:${c.ink}"/>` +
    `<g class="mv" style="transform-origin:${W / 2}px ${H / 2}px;animation:spin 90s linear infinite">${lines}</g>${ink}` +
    `<ellipse cx="${W / 2}" cy="${H / 2}" rx="250" ry="88" style="fill:${c.paper}"/>`;
  const frame = (t: number) => {
    const k = ease(seg(t, 300, 1400)), k2 = ease(seg(t, 2300, 3000));
    // the title leads in bold blackletter; the name follows light (it already has its moment in the header)
    const big = `<text x="${W / 2}" y="${H / 2 + 2}" text-anchor="middle" style="font:400 56px ${FRAK};fill:${c.ink}">𝕿𝖍𝖊 𝕾𝖊𝖈𝖗𝖊𝖙 𝕷𝖎𝖋𝖊</text>`;
    const small = `<text x="${W / 2}" y="${H / 2 + 34}" text-anchor="middle" style="font:400 22px ${FRAK};fill:${c.ink};opacity:.72">𝔬𝔣 𝔇𝔦𝔴𝔞𝔨𝔞𝔯 𝔅𝔥𝔞𝔤𝔞𝔱</text>`;
    const sub = `<text x="${W / 2}" y="${H / 2 + 58}" text-anchor="middle" style="font:700 12px ${JPF};fill:${c.ink};letter-spacing:.5em;opacity:.8">ディワカル・バガットの秘密の人生</text>`;
    const ov = `<g opacity="${k.toFixed(2)}" transform="translate(${W / 2} ${H / 2}) scale(${(0.92 + 0.08 * k).toFixed(3)}) translate(${-W / 2} ${-H / 2})">${small}${big}${sub}</g>` +
      `<rect x="${W / 2 - 280}" y="18" width="560" height="24" style="fill:${c.ink}"/><text x="${W / 2}" y="34" text-anchor="middle" style="font:700 11px ${JPF};fill:${c.paper};letter-spacing:.42em;opacity:${(0.85 * k).toFixed(2)}">${trLine("ディワカル・バガット・プロダクション", "A DIWAKAR BHAGAT PRODUCTION")}</text>` +
      `<g opacity="${k2.toFixed(2)}"><rect x="${W / 2 - 150}" y="${H - 52}" width="300" height="28" style="fill:${c.paper}"/><text x="${W / 2}" y="${H - 33}" text-anchor="middle" style="font:800 13px ${JPF};fill:${c.ink};letter-spacing:.32em">${trLine("７２時間前", "72 HOURS EARLIER")}</text></g>`;
    return { scene: "", over: ov };
  };
  return cinema({ theme, lang: ln, W, H, lineY, S, cx: CX, action: 3100, hold: 5000, holdDrawings: 1, frame, backdrop, tc: 7400, turn: true,
    label: "The Secret Life of Diwakar Bhagat. A Diwakar Bhagat Production. 72 hours earlier." });
}

// =========================================================================================
// Page 5: the quiet page by the sea
// =========================================================================================
export function seaPage(theme: Theme, ln: Lang): string {
  const W = 830, H = 280, lineY = 236, S = 2.4, CX = 200;
  const px = toPanel(W, lineY, S, CX);
  const P = PAL[theme];
  const cliff = theme === "dark" ? { sky: "#161a1f", cloud: "#2c333c", cloudDark: "#20262d", gold: "#a8874a", sea: "#1f2a33", foam: "#c9d3dc", basalt: "#0d0f11", grass: "#7fae6c", field: "#1a231b" }
    : { sky: "#e3e6e2", cloud: "#a7aeb4", cloudDark: "#7f878f", gold: "#f3c86a", sea: "#7f8d99", foam: "#ffffff", basalt: "#2e2f31", grass: "#4f8a3f", field: "#e4eedd" };
  setSeed(1013);
  const edge = px([70, lineY])[0]; // where the plateau ends and the cliff drops to the sea
  // storm clouds breaking apart, gold light coming through the gaps
  const mass = (x: number, y: number, w: number, h: number, fill: string) => {
    const pts: P[] = [];
    for (let i = 0; i <= 14; i++) { const a = (i / 14) * Math.PI; pts.push([x + w / 2 + Math.cos(a) * w / 2, y + Math.sin(a) * h * (0.7 + 0.3 * Math.abs(Math.sin(i * 2.1 + x)))]); }
    pts.push([x, y - h * 0.15], [x + w, y - h * 0.18], pts[0]);
    return `<path d="${r1(scribble(pts, 1, 2))}" style="fill:${fill};stroke:${P.ink};stroke-width:1.2;stroke-opacity:.35"/>`;
  };
  const sky = `<rect x="0" y="0" width="${W}" height="${H}" style="fill:${cliff.sky}"/>` +
    `<g class="mv" style="animation:drift 34s ease-in-out infinite alternate">${mass(-40, 20, 360, 54, cliff.cloudDark)}${mass(380, 12, 300, 48, cliff.cloud)}${mass(640, 26, 260, 50, cliff.cloudDark)}</g>` +
    `<style>@keyframes rays{0%,100%{opacity:.45}50%{opacity:.8}}@keyframes gull{from{transform:translate(-60px,0)}to{transform:translate(900px,-30px)}}@keyframes foam{0%,60%,100%{opacity:0;transform:scaleY(.4)}70%{opacity:.95;transform:scaleY(1)}88%{opacity:0;transform:scaleY(1.3)}}</style>` +
    `<g class="mv" style="animation:rays 6s ease-in-out infinite">${[[330, 340, 420, 560], [350, 372, 520, 680], [660, 676, 600, 740]].map(([x0, x1, b0, b1]) =>
      `<path d="M${x0} 40 L${x1} 40 L${b1} ${lineY} L${b0} ${lineY} Z" style="fill:${cliff.gold};opacity:.38"/>`).join("")}</g>`;
  // the sea: far out behind the plateau, and churning far below the cliff on the left, foam on the sea stacks
  const seaBand = `<rect x="0" y="150" width="${W}" height="${lineY - 150}" style="fill:${cliff.sea}"/>` +
    [0, 1, 2].map((i) => `<g class="mv" style="animation:drift ${6 + i * 2}s ease-in-out ${-i}s infinite alternate">${pth(Array.from({ length: 14 }, (_, k) => scribble([[k * 64 - 20 + i * 12, 162 + i * 22], [k * 64 + 12 + i * 12, 159 + i * 22], [k * 64 + 42 + i * 12, 162 + i * 22]], 0.3, 2)).join(""), "so")}</g>`).join("");
  const below = `<rect x="0" y="${lineY}" width="${edge}" height="${H - lineY}" style="fill:${cliff.sea}"/>` +
    [[18, 252, 14, 28], [60, 262, 10, 20]].map(([x, y, w, h]) => `<path d="${r1(scribble([[x - w / 2, y + h], [x - w / 2 + 2, y], [x + w / 2 - 2, y - 2], [x + w / 2, y + h]], 0.4, 2))}" style="fill:${cliff.basalt}"/>` +
      `<g class="mv" style="transform-origin:${x}px ${y}px;animation:foam 3.6s ease-out ${(x % 3) * 0.8}s infinite">${pth(scribble([[x - w, y + 2], [x - w / 2, y - 10], [x, y - 3], [x + w / 2, y - 12], [x + w, y + 2]], 0.6, 2), "kf")}</g>`).join("") +
    `<path d="M${edge - 2} ${lineY} L${edge + 6} ${lineY} L${edge + 2} ${H} L${edge - 26} ${H} Z" style="fill:${cliff.basalt}"/>` +
    pth(Array.from({ length: 5 }, (_, i) => scribble([[edge - 20 + i * 5, lineY + 4], [edge - 22 + i * 5, H]], 0.3, 2)).join(""), "so"); // basalt columns
  // the plateau: green field, tall wild grass rippling in waves
  const field = `<rect x="${edge}" y="${lineY}" width="${W - edge}" height="${H - lineY}" style="fill:${cliff.field}"/>`;
  const grassLayer = (y0: number, n: number, h0: number, dur: number, op: number) => {
    const groups = ["", "", ""];
    for (let i = 0; i < n; i++) { const x = edge + 6 + (i / n) * (W - edge - 6) + Math.sin(i * 9.1) * 5, h = h0 * (0.7 + 0.5 * Math.abs(Math.sin(i * 2.7))), lean = 3 + Math.sin(i * 4.3) * 3;
      groups[i % 3] += scribble([[x, y0 + 3], [x + lean * 0.4, y0 - h * 0.5], [x + lean, y0 - h]], 0.3, 3); }
    return groups.map((d, g) => `<g class="mv" style="transform-origin:0 ${y0}px;animation:shear ${(dur + g * 0.4).toFixed(1)}s ease-in-out ${(-g * 0.5).toFixed(1)}s infinite alternate"><path d="${r1(d)}" style="fill:none;stroke:${cliff.grass};stroke-width:1.2;stroke-linecap:round;opacity:${op}"/></g>`).join("");
  };
  const gull = `<g class="mv" style="animation:gull 13s linear 2s infinite"><g transform="translate(0 70)">${pth(scribble([[0, 0], [7, -4], [12, 0]], 0.2, 2) + scribble([[12, 0], [17, -4], [24, 0]], 0.2, 2), "k")}</g></g>`;
  const backdrop = sky + seaBand + below + field + grassLayer(lineY, 70, 22, 2.2, 0.55);
  const front = grassLayer(H - 2, 46, 34, 1.8, 0.9) + gull;
  // the gang's weapons
  const axe = (hand: P, a: number) => { const dx = Math.cos(a), dy = Math.sin(a), top: P = [hand[0] + dx * 11, hand[1] + dy * 11];
    return pth(scribble([[hand[0] - dx * 2, hand[1] - dy * 2], top], 0.06, 2), "k2") + `<path d="${r1(scribble([[top[0] - dy * 1, top[1] + dx * 1], [top[0] + dy * 4.6 - dx * 2, top[1] - dx * 4.6 - dy * 2], [top[0] + dy * 4.2 + dx * 2.4, top[1] - dx * 4.2 + dy * 2.4], [top[0] - dy * 1 + dx * 1.6, top[1] + dx * 1 + dy * 1.6]], 0.08, 2))}" class="kf"/>`; };
  const gang = [{ x: 232, w: "axe" }, { x: 252, w: "sword" }, { x: 270, w: "axe" }, { x: 288, w: "sword" }];
  const frame = (t: number) => {
    let sc = "", ov = "";
    // he stands at the edge, hands open at his sides; he never raises them
    const h = hero(120, lineY, 1, standPose(0, false, 0), [60, -4], t, [3.4, -6.4]);
    sc += coat(h.shoulder, h.hip, 1, 0.3 + Math.sin(t / 500) * 0.15, t) + h.svg +
      pth(scribble([[h.hand[0], h.hand[1]], [h.hand[0] + 1.6, h.hand[1] + 2.4]], 0.04, 1) + scribble([[h.hand[0], h.hand[1]], [h.hand[0] + 2.2, h.hand[1] + 1.4]], 0.04, 1), "k"); // open fingers
    // the gang advances, weapons up; then the lead one hesitates, its axe trembling, and lowers it
    const adv = ease(seg(t, 0, 2600)), lower = ease(seg(t, 4700, 5300));
    gang.forEach((g, i) => {
      const x = g.x + 90 * (1 - adv) + (i === 0 ? 0 : 0), y = lineY - (adv < 1 ? Math.abs(Math.sin((t + i * 90) / 140)) * 1.4 : 0);
      const k = 1.45, hesitate = i === 0 && on(t, 4100, 4800) ? Math.sin(t / 30) * 0.6 : 0;
      const down = i === 0 ? lower : ease(seg(t, 5000 + i * 120, 5500 + i * 120));
      sc += `<g transform="translate(${x} ${y}) scale(${k}) translate(${-x} ${-y})">${botSvg(x, y, -1, adv < 1 ? (t + i * 70) / 60 : 0, down < 0.5, t, down * 0.6)}</g>`;
      const hand: P = [x - 4 * k, y - lerp(15.5, 6, down) * k];
      sc += g.w === "axe" ? axe([hand[0] + hesitate, hand[1]], lerp(-1.9, 1.2, down)) : katana([hand[0] + hesitate, hand[1]], lerp(-1.7, 1.4, down), 14);
    });
    // close on his open hands
    if (on(t, 2700, 3500)) {
      const k = seg(t, 2700, 2850);
      const palm = (cx: number, mir: number) => pth(scribble([[cx - 16 * mir, 58], [cx - 18 * mir, 30], [cx - 6 * mir, 22], [cx + 8 * mir, 24], [cx + 14 * mir, 40], [cx + 10 * mir, 58]], 0.4, 2), "kf") +
        pth([-12, -5, 2, 9].map((f, i) => scribble([[cx + f * mir, 24 + (i === 0 ? 2 : 0)], [cx + (f - 1) * mir, 4 + i * 1.4]], 0.3, 2)).join("") + scribble([[cx + 14 * mir, 40], [cx + 24 * mir, 30]], 0.3, 2), "k2") +
        pth(scribble([[cx - 10 * mir, 44], [cx + 6 * mir, 40]], 0.3, 2), "kt");
      ov += `<g transform="translate(${W / 2 - 150} 18)">${`<rect width="300" height="72" style="fill:${P.paper}"/>`}${palm(100, 1)}${palm(200, -1)}${pth(scribble([[0, 0], [300, 0], [300, 72], [0, 72], [0, 0]], 0.4, 3), "panel")}</g>`.replace(`translate(${W / 2 - 150} 18)`, `translate(${W / 2 - 150} 18) scale(${(0.85 + 0.15 * k).toFixed(3)})`);
    }
    if (t >= 3600) ov += bubble(px([150, lineY - 64]), tr("もう、誰も傷つけない。", "I'm done hurting anyone."), px([123, lineY - 32]), seg(t, 3600, 3800), 14);
    if (on(t, 4300, 5200)) ov += bubble(px([250, lineY - 56]), "…？", px([234, lineY - 26]), seg(t, 4300, 4450), 14);
    if (on(t, 4700, 5600)) ov += sfx(px([250, lineY - 26]), "カラン", seg(t, 4700, 4820), 6, true, "CLANG");
    return { scene: sc, over: ov };
  };
  return cinema({ theme, lang: ln, W, H, lineY, S, cx: CX, action: 5800, hold: 3200, frame, backdrop, front, tc: 52300, turn: true,
    label: "A wind-swept sea cliff in breaking storm light. The orange gang advances with axes and swords; he stands at the edge with open, empty hands: I'm done hurting anyone. The lead robot hesitates and lowers its axe." });
}

// =========================================================================================
// Page 7: the face (the mask cracks; under it is him)
// =========================================================================================
export function facePage(theme: Theme, ln: Lang): string {
  const W = 830, H = 300, lineY = 300, S = 1, CX = W / 2;
  const c = PAL[theme];
  const cx = 415, cy = 150, R = 92;
  const M = (pts: [number, number][], dx = 0, dy = 0): P[] => pts.map(([x, y]) => [cx + x + dx, cy + y + dy] as P);
  // the helmet, in panel px around the face's centre (original: samurai kuwagata blades, not a crest)
  const shell: [number, number][] = [[-58, -98], [58, -98], [84, -62], [92, -12], [74, 40], [44, 92], [-44, 92], [-74, 40], [-92, -12], [-84, -62], [-58, -98]];
  const hornL: [number, number][] = [[-46, -84], [-108, -122], [-142, -136], [-100, -100], [-62, -92]];
  const hornR: [number, number][] = hornL.map(([x, y]) => [-x, y]);
  const crackPts: [number, number][] = [[2, -98], [-6, -62], [9, -28], [-5, 8], [7, 44], [-3, 92]];
  const crackLen = (k: number) => { const n = 1 + (crackPts.length - 1) * k; const pts = crackPts.slice(0, Math.floor(n) + 1); const f = n - Math.floor(n);
    if (f > 0 && Math.floor(n) + 1 < crackPts.length) { const a = crackPts[Math.floor(n)], b2 = crackPts[Math.floor(n) + 1]; pts.push([lerp(a[0], b2[0], f), lerp(a[1], b2[1], f)]); } return pts; };
  // the halves: clip along the jagged crack
  const leftPoly = [...crackPts.map(([x, y]) => [cx + x, cy + y]), [cx - 400, cy + 400], [cx - 400, cy - 400]].map((p) => p.join(",")).join(" ");
  const rightPoly = [...crackPts.map(([x, y]) => [cx + x, cy + y]), [cx + 400, cy + 400], [cx + 400, cy - 400]].map((p) => p.join(",")).join(" ");
  const halves = `<clipPath id="halfL"><polygon points="${leftPoly}"/></clipPath><clipPath id="halfR"><polygon points="${rightPoly}"/></clipPath>`;
  const plate = (glow: number) => {
    const sticker = `<path d="${scribble(M(shell), 0.6, 2)}" style="fill:${CHALK.chalk};stroke:${CHALK.chalk};stroke-width:16;stroke-linejoin:round"/>` +
      [hornL, hornR].map((h) => `<path d="${scribble(M(h), 0.5, 2)}" style="fill:${CHALK.chalk};stroke:${CHALK.chalk};stroke-width:12;stroke-linejoin:round"/>`).join("");
    const dark = `<path d="${scribble(M(shell), 0.6, 2)}" style="fill:#262626;stroke:#111;stroke-width:2"/>` +
      [hornL, hornR].map((h) => `<path d="${scribble(M(h), 0.5, 2)}" style="fill:#262626;stroke:#111;stroke-width:2"/>`).join("");
    const lines = (pts: [number, number][]) => `<path d="${scribble(M(pts), 0.4, 3)}" style="fill:none;stroke:${CHALK.chalk};stroke-width:2.2;stroke-linecap:round"/>`;
    const eye = (sgn: number) => `<path d="${scribble(M([[-52 * sgn, -12], [-12 * sgn, -2], [-16 * sgn, 9], [-50 * sgn, 1], [-52 * sgn, -12]]), 0.3, 2)}" style="fill:${CHALK.chalk};opacity:${glow.toFixed(2)};stroke:${CHALK.chalk};stroke-width:1.5"/>`;
    const detail = lines([[-58, -98], [-30, -70], [30, -70], [58, -98]]) + lines([[0, -70], [0, -40]]) + // brow plate and the seam
      `<path d="${scribble(M([[0, -88], [7, -79], [0, -70], [-7, -79], [0, -88]]), 0.2, 2)}" style="fill:${c.acc};stroke:${CHALK.chalk};stroke-width:1.6"/>` + // the gem
      eye(1) + eye(-1) +
      [24, 33, 42].map((y) => lines([[-64, y], [-36, y + 3]]) + lines([[64, y], [36, y + 3]])).join("") + // cheek vents
      lines([[-22, 58], [22, 58], [16, 90], [-16, 90], [-22, 58]]) + // chin plate
      `<path d="${loop([cx - 96, cy - 18], 15, 0.4)}" style="fill:#262626;stroke:${CHALK.chalk};stroke-width:2.4"/><path d="${loop([cx + 96, cy - 18], 15, 0.4)}" style="fill:#262626;stroke:${CHALK.chalk};stroke-width:2.4"/>` +
      lines([[-110, -124], [-70, -98]]) + lines([[110, -124], [70, -98]]);
    // chalk grain only on the cream (the sticker edge and the drawn details); the faceplate stays solid
    return `<g filter="url(#chalk)">${sticker}</g>${dark}<g filter="url(#chalk)">${detail}</g>`;
  };
  // his face under the mask: half in heavy shadow, one eye catching the light
  const faceUnder = (t: number) => pth(scribble(ellipse([cx, cy], R, R * 1.05, 28), 0.8, 1), "kf") +
    `<path d="M${cx + 4} ${cy - R * 1.04} A${R} ${R * 1.05} 0 0 0 ${cx + 4} ${cy + R * 1.04} Q${cx - 6} ${cy} ${cx + 4} ${cy - R * 1.04} Z" style="fill:${c.ink};opacity:.9"/>` +
    pth(Array.from({ length: 22 }, (_, i) => scribble([[cx + 4 + i * 3.6, cy - R * 0.9 + (i % 4) * 6], [cx + 10 + i * 3.6, cy + R * 0.7]], 0.8, 2)).join(""), "kt") +
    pth(scribble([[cx + 22, cy - 6], [cx + 40, cy - 9], [cx + 52, cy - 4]], 0.4, 2), "k3") + pth(loop([cx + 38, cy - 3], t % 3000 < 160 ? 0.6 : 3.4, 0.2), "kk") +
    `<circle cx="${cx - 34}" cy="${cy - 4}" r="3" style="fill:${c.paper}"/>` +
    pth(scribble([[cx + 14, cy + 46], [cx + 30, cy + 44]], 0.4, 2), "k2") + pth(scribble([[cx + 30, cy + 8], [cx + 36, cy + 26], [cx + 28, cy + 30]], 0.4, 2), "k") +
    pth(scribble([[cx - 70, cy - R * 0.85], [cx - 30, cy - R * 1.15], [cx + 20, cy - R * 1.1], [cx + 70, cy - R * 0.9], [cx + 90, cy - R * 0.5]], 1.2, 4), "k3");
  const frame = (t: number) => {
    let ov = faceUnder(t);
    const crackK = ease(seg(t, 500, 1350)), split = ease(seg(t, 1750, 2050)), fall = seg(t, 2000, 2900);
    const shake = on(t, 900, 1750) ? Math.sin(t / 23) * 2.2 * (1 - seg(t, 900, 1750)) : 0;
    const glow = t < 1450 ? 0.85 + Math.sin(t / 90) * 0.15 : on(t, 1450, 1700) ? (Math.floor(t / 70) % 2 ? 0.9 : 0.1) : 0.05; // the eyes flicker out
    // the two halves: apart along the crack, then falling with a turn
    const half = (side: number) => {
      const dx = side * (split * 22 + fall * 70) + shake, dy = fall * fall * 330, rot = side * (split * 4 + fall * 28);
      return `<g transform="translate(${dx.toFixed(1)} ${dy.toFixed(1)}) rotate(${rot.toFixed(1)} ${cx} ${cy + 92})"><g clip-path="url(#half${side > 0 ? "R" : "L"})">${plate(glow)}</g></g>`;
    };
    if (fall < 1) ov += half(-1) + half(1);
    // the crack: ink edges with light bleeding through
    if (crackK > 0 && split < 0.5) {
      const pts = M(crackLen(crackK));
      ov += `<path d="${scribble(pts, 0.5, 3)}" style="fill:none;stroke:${c.glow};stroke-width:${(5 + crackK * 3).toFixed(1)};stroke-linecap:round;opacity:.85"/>` +
        `<path d="${scribble(pts, 0.6, 3)}" style="fill:none;stroke:#fff;stroke-width:2;stroke-linecap:round"/>`;
      if (crackK > 0.4) ov += `<path d="${scribble(M([[9, -28], [34, -40], [46, -36]]), 0.6, 2) + scribble(M([[-5, 8], [-30, 18], [-40, 30]]), 0.6, 2)}" style="fill:none;stroke:#fff;stroke-width:1.6;stroke-linecap:round"/>`;
    }
    // chips flying off the crack
    if (on(t, 1000, 2000)) for (let i = 0; i < 7; i++) {
      const k = seg(t, 1000 + i * 60, 1800 + i * 60), o0 = crackPts[1 + (i % 4)], dir = i % 2 ? 1 : -1;
      const px0 = cx + o0[0] + dir * (20 + k * (50 + i * 9)), py0 = cy + o0[1] - 20 * Math.sin(k * Math.PI) + k * k * 120;
      if (k > 0 && k < 1) ov += `<path d="M${px0} ${py0} l${4 + (i % 3) * 2} -3 l-2 ${5 + (i % 2) * 2} z" transform="rotate(${(k * 400 * dir).toFixed(0)} ${px0} ${py0})" style="fill:#262626;stroke:${CHALK.chalk};stroke-width:1.2"/>`;
    }
    // dust where the halves land
    if (on(t, 2500, 3400)) { const k = seg(t, 2500, 3400); for (const sgn of [-1, 1]) ov += pth(loop([cx + sgn * (90 + k * 60), H - 10 - k * 14], 6 + k * 14, 1.2), "so"); }
    if (on(t, 560, 1300)) ov += sfx([cx + 160, 70], "ピシッ", seg(t, 560, 680), -8, true, "CRACK");
    if (on(t, 1480, 2100)) ov += sfx([cx - 170, 90], "バキッ", seg(t, 1480, 1600), 8, false, "SNAP");
    if (t >= 3000) ov += bubble([cx - 230, 90], tr("俺は…お前だ。", "I… am you."), [cx - 60, cy], seg(t, 3000, 3200), 16);
    return { scene: "", over: ov };
  };
  return cinema({ theme, lang: ln, W, H, lineY, S, cx: CX, action: 3500, hold: 4000, frame,
    backdrop: `<defs>${halves}${chalkFilter()}</defs><rect x="0" y="0" width="${W}" height="${H}" fill="url(#tone)" opacity=".6"/>`, tc: 84100, turn: true,
    label: "Close up: a dark samurai-mecha helmet cracks down the middle, light bleeding through; the halves fall away. Under it is his own face, half in shadow." });
}

// =========================================================================================
// Page 8: the answer (he offers the pencil; the line redraws itself)
// =========================================================================================
export function answerPage(theme: Theme, ln: Lang): string {
  const W = 830, H = 240, lineY = 200, S = 2.6, CX = 160, paper = PAL[theme].paper;
  const px = toPanel(W, lineY, S, CX);
  const P = PAL[theme];
  const RED = "#d7263d";
  const JPS = `'Hiragino Mincho ProN','Yu Mincho','Noto Serif CJK JP','Noto Serif JP',serif`;
  const BOOM = 3400, NEG0 = 2300; // the negative impact frame runs NEG0..BOOM; the stroke lands at BOOM
  // the clouds overhead: drawn once, closed until the stroke lands, then parting in step with the
  // film (same clock, same cycle). Left alone (reduced motion) they rest parted, like the last frame.
  const clouds = (() => {
    setSeed(77);
    // puffs drawn twice: outlined first, then filled on top, so only the outer silhouette keeps a line
    const mass = (x: number, w: number) => {
      const puffs: string[] = [];
      for (let px0 = x; px0 <= x + w; px0 += 34) { const r = 22 + 12 * Math.abs(Math.sin(px0 * 0.37)); puffs.push(loop([px0, 4 + 8 * Math.abs(Math.cos(px0 * 0.21))], r, 0.05)); }
      const d = r1(puffs.join(" "));
      return `<path d="${d}" style="fill:${P.soft};stroke:${P.ink};stroke-width:2.2;stroke-opacity:.5"/><path d="${d}" style="fill:${P.soft};stroke:none"/>`;
    };
    const cyc = Math.round((5600 + 3600) / DT) * DT, at = (ms: number) => ((Math.ceil(ms / DT) * DT) / cyc * 100).toFixed(2);
    const kf = (name: string, dx: number) => `@keyframes ${name}{0%,${at(BOOM)}%{transform:translateX(0);animation-timing-function:cubic-bezier(.2,.7,.2,1)}${at(BOOM + 900)}%,100%{transform:translateX(${dx}px)}}`;
    return `<style>${kf("cpl", -300)}${kf("cpr", 300)}</style>` +
      `<g class="mv" style="transform:translateX(-300px);animation:cpl ${cyc}ms linear infinite">${mass(-30, 450)}</g>` +
      `<g class="mv" style="transform:translateX(300px);animation:cpr ${cyc}ms linear infinite">${mass(420, 440)}</g>`;
  })();
  // panel px from scene units, for drawing a copy of a figure on top of everything
  const sceneT = `translate(${W / 2} ${lineY}) scale(${S}) translate(${-CX} ${-lineY})`;
  const frame = (t: number) => {
    let sc = "", ov = "";
    const neg = t >= NEG0 && t < BOOM;
    // inside the negative the frame needs its own paper and ground line, so the inversion has
    // something to invert (the strip is its own compositing group)
    if (neg) sc += `<rect x="${CX - W}" y="${lineY - H * 2}" width="${W * 2}" height="${H * 3}" fill="${paper}"/><line x1="${CX - W}" y1="${lineY + 0.5 / S}" x2="${CX + W}" y2="${lineY + 0.5 / S}" stroke="${P.ink}" stroke-width="${(1.2 / S).toFixed(2)}" opacity=".55"/>`;
    // the erased line: a gap until the stroke lands, then redrawn in one sweep
    const heal = ease(seg(t, BOOM, BOOM + 260));
    const gapA = 40, gapB = 300;
    sc += `<rect x="${gapA + (gapB - gapA) * heal}" y="${lineY - 1.5}" width="${(gapB - gapA) * (1 - heal)}" height="3" fill="${paper}"/>`;
    // him: he offers the pencil, then the two of them hold it and draw it back
    const reach = ease(seg(t, 300, 1200)) * (1 - ease(seg(t, BOOM + 700, BOOM + 1500))), windup = ease(seg(t, 2400, 2900)) * (1 - seg(t, BOOM - 60, BOOM));
    const hand: P = [lerp(3, 10, reach) - windup * 3, lerp(-12, -16, reach) + windup * 1.5];
    const h = hero(135, lineY, 1, standPose(0, false, reach), [40, 4], t, reach > 0 ? hand : undefined);
    sc += h.svg;
    const pencilTip: P = [h.hand[0] + 9, h.hand[1] - 1.6];
    if (t < BOOM + 200) sc += pth(scribble([[h.hand[0], h.hand[1] - 0.6], pencilTip], 0.05, 2), "k3") + pth(scribble([pencilTip, [pencilTip[0] + 1.6, pencilTip[1] - 0.2]], 0.03, 1), "kk");
    // his shadow self: kneeling, smudged, rises to grip the pencil with him, and is gone in the flash
    const fade = 1 - ease(seg(t, BOOM, BOOM + 300));
    let s1svg = "";
    if (fade > 0) {
      const sj = mix([[kneelPose(0), 1 - seg(t, 1200, 1900)], [standPose(0, false, 0.8), seg(t, 1200, 1900) * 0.6]]);
      const s1 = hero(166, lineY, -1, sj, [-40, 0], t, t >= 1900 ? [166 - (pencilTip[0] - 2), pencilTip[1] - lineY + 0.6] : undefined);
      const s2 = hero(167.2, lineY + 0.6, -1, sj, [-40, 0], t + 41);
      s1svg = s1.svg;
      sc += `<g clip-path="url(#above)" opacity="${(0.55 * fade).toFixed(2)}">${s1.svg}<g opacity=".5">${s2.svg}</g></g>`;
    }
    // Mr Mac watches from the end of the line
    sc += macSvg(232, lineY, t, Math.sin(t / 600) * 0.03);
    // the panda pops up with chai: the deadpan after the storm
    if (t >= 4300) { const k = ease(seg(t, 4300, 4800)); const pp = mixPanda(pHang(4), pStand(), k); pp.eyes = "happy"; pp.hands = [pp.hands[0], [6.5, -13]];
      sc += `<g clip-path="url(#above)">${pandaSvg(198, lineY, -1, pp)}${cupSvg([198 - 6.8, lineY - 11.5 + (1 - k) * 20], t)}</g>`; }

    // ---------- the impact frame ----------
    const vp = px(pencilTip); // everything rushes at the pencil's point
    // light through the gap as the clouds part
    const open = ease(seg(t, BOOM + 150, BOOM + 1100));
    if (open > 0) { let rays = ""; for (let i = 0; i < 9; i++) { const x0 = 415 + (i - 4) * 9, x1 = 415 + (i - 4) * 70; rays += `M${x0} 0 L${x1} ${H} `; }
      ov += `<path d="${rays}" style="fill:none;stroke:${P.ink};stroke-width:.8;stroke-dasharray:2 5;opacity:${(0.22 * open).toFixed(2)}"/>`; }
    if (neg) {
      // drawn before the inversion, so they come out as light marks on the dark negative
      ov += Array.from({ length: 46 }, (_, i) => `<circle cx="${(i * 97 + 31) % W}" cy="${18 + (i * 53) % (H - 36)}" r="${(0.7 + (i % 3) * 0.55).toFixed(2)}" style="fill:${P.ink};opacity:.7"/>`).join(""); // dust, frozen
      if (t >= 2750) { setSeed(2750);
        let cracks = "";
        for (let i = 0; i < 11; i++) { const a = (i / 11) * Math.PI * 2 + 0.25; const pts: P[] = [vp]; let x = vp[0], y = vp[1];
          for (let k = 1; k <= 5; k++) { const L = 16 + k * 5; x += Math.cos(a + (k % 2 ? 0.35 : -0.35)) * L; y += Math.sin(a + (k % 2 ? 0.35 : -0.35)) * L * 0.7; pts.push([x, y]); }
          cracks += scribble(pts, 0.4, 1); }
        ov += `<path d="${r1(cracks)}" style="fill:none;stroke:${P.ink};stroke-width:2.4;stroke-linejoin:miter"/>`;
      }
      if (t >= 3000) ov += sfx([vp[0] + 92, vp[1] - 92], "キーン", seg(t, 3000, 3100), -4, true, "RING");
      // the world turns to a negative
      ov += `<rect width="${W}" height="${H}" style="fill:#fff;mix-blend-mode:difference"/>`;
      // red perspective lines: a tunnel to the pencil's point, pulling in as they draw it back
      const g = seg(t, NEG0, NEG0 + 250), bend = 1 - windup * 0.3;
      let grid = "";
      for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2; grid += `M${vp[0].toFixed(1)} ${vp[1].toFixed(1)} L${(vp[0] + Math.cos(a) * 900).toFixed(1)} ${(vp[1] + Math.sin(a) * 900).toFixed(1)} `; }
      for (const r of [0.08, 0.17, 0.3, 0.47, 0.7, 1.0, 1.4]) { const w = W * r * bend, hh = H * r * bend * 1.5; grid += `M${(vp[0] - w / 2).toFixed(1)} ${(vp[1] - hh / 2).toFixed(1)} h${w.toFixed(1)} v${hh.toFixed(1)} h${(-w).toFixed(1)} Z `; }
      ov += `<path d="${grid}" style="fill:none;stroke:${RED};stroke-width:1.1;opacity:${(g * 0.8).toFixed(2)}"/>`;
      // the crimson sketch flash: both of them, misregistered in red, and a red border
      if (t >= 2750 && t < 2950) ov += `<style>.rc path,.rc circle,.rc ellipse{stroke:${RED}!important;fill:none!important}</style><g class="rc" transform="translate(3 -2)"><g transform="${sceneT}">${h.svg}${s1svg}</g></g>` +
        `<rect x="6" y="6" width="${W - 12}" height="${H - 12}" style="fill:none;stroke:${RED};stroke-width:6"/>`;
      // 描 (draw): a giant red brush kanji slams in behind them
      if (t >= 2900) { const k = seg(t, 2900, 2980), shake = t < 3150 ? Math.sin(t / 14) * 5 * (1 - seg(t, 2980, 3150)) : 0, sz = 230 * (1.6 - 0.6 * k);
        ov += `<text x="${(650 + shake).toFixed(1)}" y="${(122 + sz * 0.36).toFixed(1)}" text-anchor="middle" transform="rotate(-6 650 122)" style="font:900 ${sz.toFixed(0)}px ${JPS};fill:${RED};stroke:${paper};stroke-width:4;paint-order:stroke;opacity:${k.toFixed(2)}">描</text>`; }
    }
    // the stroke lands: white flash, a shockwave ring, the line redrawn
    if (on(t, BOOM, BOOM + 500)) { const k = seg(t, BOOM, BOOM + 500);
      ov += `<rect width="${W}" height="${H}" style="fill:${paper};opacity:${(1 - ease(k)).toFixed(2)}"/>` +
        `<ellipse cx="${vp[0].toFixed(1)}" cy="${(vp[1] + 10).toFixed(1)}" rx="${(30 + ease(k) * 560).toFixed(0)}" ry="${(10 + ease(k) * 110).toFixed(0)}" style="fill:none;stroke:${P.ink};stroke-width:${(7 * (1 - k) + 0.8).toFixed(1)};opacity:${(1 - k).toFixed(2)}"/>`; }
    if (on(t, BOOM, BOOM + 1000)) ov += sfx([vp[0] + 150, 92], "ドォン！", seg(t, BOOM, BOOM + 100), -8, false, "BOOM");
    if (t >= 600 && t < NEG0) ov += bubble(px([120, lineY - 58]), tr("一緒に描こう。", "Let's draw it\ntogether."), px([137, lineY - 30]), seg(t, 600, 800), 14);
    if (t >= 4900) ov += bubble(px([214, lineY - 60]), tr("お茶にしよう。", "Tea?"), px([198, lineY - 24]), seg(t, 4900, 5100), 14);
    return { scene: sc, over: ov };
  };
  return cinema({ theme, lang: ln, W, H, lineY, S, cx: CX, action: 5600, hold: 3600, frame, backdrop: clouds, tc: 91500, turn: true,
    label: "He and his shadow self hold the pencil together. The world flips to a negative, red lines rush at the pencil's point, a giant red 描 (draw) slams in, and the stroke lands: a white flash, a shockwave, the line redrawn, the clouds parting. Then a panda brings tea." });
}

// =========================================================================================
// Page 9: the credits (Diwakar Bhagat bows; Claude sensei bows)
// =========================================================================================
export function credits(theme: Theme, ln: Lang): string {
  const W = 830, H = 300, lineY = 300, S = 2.6, CX = W / 2 / 2.6;
  const c = PAL[theme];
  const rows: [string, string][] = [
    [trLine("監督・脚本・主演", "DIRECTED, WRITTEN & STARRING"), "Diwakar Bhagat"],
    [trLine("共同制作", "CO-CREATED WITH"), "Claude sensei"],
    [trLine("ＡＩモデルの守り手", "AI SOURCE MODEL HOLDER"), trLine("ミスター・マック", "Mr Mac")],
    [trLine("パンダ", "THE PANDA"), trLine("パンダ", "Panda")],
    [trLine("縄", "THE ROPE"), trLine("縄", "Rope")],
    [trLine("鉄仮面", "IRON MASK"), trLine("鉄仮面（？）", "Iron Mask (?)")],
    [trLine("オレンジ団", "THE ORANGE GANG"), trLine("オレンジ団", "The Orange Gang")],
  ];
  const ROLL = 12000, rowH = 120, top = H + 20, endY = -(rows.length * rowH + 40);
  // the two bowers: frames inside the rolling group, in panel px (each row's figure to the left of its name)
  type Who = "him" | "bot" | "mac" | "panda" | "rope" | "mask" | "gang";
  // everyone in the cast takes a bow beside their credit (drawn in scene units, scaled 2.6)
  const bowFrames = (n: number, who: Who) => {
    const t = n * 83, k = ease((Math.sin((t / 2400) * Math.PI * 2 - Math.PI / 2) + 1) / 2); // bow, rise, bow
    const x = 250, y = 100, sx = x / 2.6, sy = y / 2.6; // inside the strip cell (0..rowH); the strip is shifted onto the credit line
    const big = (inner: string) => `<g transform="scale(2.6)">${inner}</g>`;
    if (who === "him") return big(hero(sx, sy, 1, bowPose(k), [40, 30], t).svg);
    if (who === "rope") { const h = hero(sx, sy, 1, bowPose(k), [40, 30], t, undefined, true); return big(h.svg + ropeGear(h.head, 1)); }
    if (who === "mask") { const h = hero(sx, sy, 1, bowPose(k), [40, 30], t, undefined, true); return big(cloak(h.shoulder, 1, t, 26) + h.svg + ironMask(h.head, 1)); }
    if (who === "mac") return big(macSvg(sx, sy, t + 900, -0.38 * k, 1.25));
    if (who === "panda") { const pp = pStand(); pp.eyes = "happy"; pp.head = [pp.head[0] + 4 * k, pp.head[1] + 3.4 * k]; pp.body = [pp.body[0] + 1.4 * k, pp.body[1] + 0.6 * k];
      pp.shoulders = [[pp.shoulders[0][0] + 2 * k, pp.shoulders[0][1] + 2 * k], [pp.shoulders[1][0] + 2 * k, pp.shoulders[1][1] + 2 * k]];
      return big(pandaSvg(sx, sy, 1, pp)); }
    if (who === "gang") return [-34, 0, 34].map((dx, i) => bowBot(x + dx, y, ease((Math.sin((t / 2400) * Math.PI * 2 - Math.PI / 2 - i * 0.5) + 1) / 2), t, 1.9)).join("");
    return bowBot(x, y, k, t, 2.6);
  };
  const kf = new Set<string>();
  const loopFrames = (who: Who) => strip(Array.from({ length: 29 }, (_, n) => bowFrames(n, who)), W, rowH, 29 * 83);
  const body = rows.map(([role, nm], i) => {
    const y = i * rowH;
    const who: Who[] = ["him", "bot", "mac", "panda", "rope", "mask", "gang"];
    const fig = `<g transform="translate(0 ${y - 48})">${loopFrames(who[i])}</g>`;
    const xml = (v: string) => v.replace(/&/g, "&amp;").replace(/</g, "&lt;");
    return fig + `<text class="creds" x="${W / 2 + 10}" y="${y + 20}">${xml(role)}</text><text class="cred" x="${W / 2 + 10}" y="${y + 44}">${xml(nm)}</text>`;
  }).join("");
  const backdrop = `<rect x="0" y="0" width="${W}" height="${H}" fill="url(#tone)" opacity=".35"/>` +
    `<style>${[...kf].join("")}.cred{fill:${c.ink}}.creds{fill:${c.ink}}</style>` +
    `<g class="mv" style="--roll:${endY - top}px;transform:translateY(0);animation:roll ${ROLL}ms linear 400ms infinite"><g transform="translate(0 ${top})">${body}</g></g>`;
  return cinema({ theme, lang: ln, W, H, lineY, S, cx: CX, action: 83, hold: 83, holdDrawings: 1, frame: () => ({ scene: "" }), backdrop, tc: 101000,
    label: "Credits. Diwakar Bhagat, the sketched man, bows. Claude sensei, the orange robot, bows. Then the panda, Rope, Iron Mask and the Orange Gang each take a bow." });
}

// =========================================================================================
// The footer: post-credits cliffhanger (つづく)
// =========================================================================================
export function footer(theme: Theme, ln: Lang): string {
  const W = 830, H = 170, lineY = 128, S = 2.4, CX = W / 2 / 2.4;
  const frame = (t: number) => {
    let sc = "", ov = "";
    // the horn tips push up through the line, twitch, sink, push up again
    const rise = ease(seg(t, 800, 1600)) * (1 - ease(seg(t, 5200, 5800)));
    const hx = 300, twitch = on(t, 2000, 2400) ? Math.sin(t / 40) * 0.6 : 0;
    sc += `<g clip-path="url(#above)">${ironMask([hx + twitch, lineY + 9 - rise * 4], -1)}</g>`;
    // a new silhouette sketches itself in on the horizon (wide hat, long scarf): the next villain
    const draw = seg(t, 2600, 4600);
    if (draw > 0) {
      const sx = 80, sy = lineY;
      const parts = [
        scribble([[sx - 3, sy], [sx - 2, sy - 14], [sx, sy - 24], [sx + 2, sy - 14], [sx + 3, sy]], 0.2, 3),
        scribble([[sx - 11, sy - 27], [sx + 11, sy - 27]], 0.2, 2), scribble([[sx - 4, sy - 27], [sx - 3, sy - 33], [sx + 3, sy - 33], [sx + 4, sy - 27]], 0.2, 2),
        scribble([[sx + 1, sy - 22], [sx + 9, sy - 21 + Math.sin(t / 200)], [sx + 16, sy - 19 + Math.sin(t / 180) * 1.5]], 0.2, 2),
      ];
      const n = Math.ceil(draw * parts.length);
      sc += `<g opacity=".8">${pth(parts.slice(0, n).join(""), "k2")}</g>`;
    }
    if (t >= 4700) ov += `<text class="title" style="font-size:20px;letter-spacing:.2em" x="${W / 2}" y="${H - 14}" text-anchor="middle" opacity="${(0.4 + 0.6 * seg(t, 4700, 5200)).toFixed(2)}">${trLine("つづく", "TO BE CONTINUED")}</text>`;
    if (on(t, 1700, 3000)) ov += bubble(toPanel(W, lineY, S, CX)([hx - 30, lineY - 24]), tr("まだ…終わってない。", "It's… not over."), toPanel(W, lineY, S, CX)([hx, lineY - 2]), seg(t, 1700, 1900), 13);
    return { scene: sc, over: ov };
  };
  return cinema({ theme, lang: ln, W, H, lineY, S, cx: CX, action: 6000, hold: 3000, frame, backdrop: "",
    label: "After the credits: two iron horns push up through the line again, and a new silhouette sketches itself on the horizon. To be continued." });
}

void botSvg; void sfx;
