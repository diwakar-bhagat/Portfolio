// The new pages of "The Secret Life of Diwakar Bhagat" (drafts/the-secret-life.md): the header,
// the cold open, the title card, the quiet page by the sea, the face, the answer, the credits and
// the post-credits cliffhanger. Same pencil, same kit as the four action chapters (scenes.ts).
import { type J, type P, crouchPose, ease, mix, sitPose, standPose } from "../../components/line-figure/HeaderStory";
import { mixPanda, pHang, pStand } from "../panda";
import { cup as cupParts } from "../panda";
import {
  type Lang, type Theme, PAL, botSvg, bubble, cinema, cloak, strip, ropeGear, coat, ellipse, hero, ironMask, lerp, loop, pandaSvg, pth, scribble, sfx, toPanel, tr,
} from "./kit";

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const seg = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const on = (t: number, a: number, b: number) => t >= a && t < b;
function cupSvg(p: P, t: number) { const d = cupParts(p, t, 1); return pth(d.steam, "kt") + pth(d.handle, "kf") + pth(d.cup, "kf"); }
const bowBot = (x: number, y: number, bow: number, t: number, k = 1.5) => // the bot, tipping forward from its feet
  `<g transform="translate(${x} ${y}) rotate(${(-bow * 28).toFixed(1)}) scale(${k}) translate(${-x} ${-y})">${botSvg(x, y, 1, 0, false, t, 0)}</g>`;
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
  const frame = (t: number) => {
    let sc = "";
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
  return cinema({ theme, lang: ln, W, H, lineY, S, cx: CX, action: 6900, hold: 3600, frame, backdrop: "",
    label: "Diwakar Bhagat, hand-lettered in pencil. A small sketched man climbs out of the line, pushes the crooked g upright and sits on the B." });
}

// =========================================================================================
// Page 0: the cold open (it begins at the end)
// =========================================================================================
export function coldOpen(theme: Theme, ln: Lang): string {
  const W = 830, H = 300, lineY = 262, S = 2.6, CX = 160;
  const px = toPanel(W, lineY, S, CX);
  const backdrop = `<g class="mv" style="animation:drift 40s ease-in-out infinite alternate">${pth(cloud(60, 90, 220) + cloud(330, 60, 300) + cloud(560, 120, 200) + cloud(140, 150, 160), "so")}</g>` +
    `<rect x="0" y="0" width="${W}" height="70" fill="url(#tone)" opacity=".5"/>` + grass(W, lineY, 90, 30);
  const front = grass(W, H - 2, 46, 46, true);
  const frame = (t: number) => {
    const shake = on(t, 1800, 2600) ? Math.sin(t / 45) * 0.5 : 0;
    const h = hero(150, lineY, 1, kneelPose(shake), [20, 30], t);
    const pp = pStand(); pp.hands = [pp.hands[0], [9, -17]]; pp.eyes = "shut"; pp.head = [pp.head[0] + 1.2, pp.head[1] + 1.4];
    const sc = h.svg + pandaSvg(172, lineY, -1, pp);
    const ov = t >= 2800 ? bubble(px([108, lineY - 58]), tr("…強くなりたい。", "…I want to be stronger."), px([156, lineY - 22]), seg(t, 2800, 3000), 14) : "";
    return { scene: sc, over: ov };
  };
  return cinema({ theme, lang: ln, W, H, lineY, S, cx: CX, action: 3400, hold: 4000, frame, backdrop, front, tc: 0, turn: true,
    label: "Under a huge sky, a sketched man kneels in tall grass, a panda's paw on his shoulder." });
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
    const big = ln === "ja" ? `<text x="${W / 2}" y="${H / 2 + 12}" text-anchor="middle" style="font:900 30px ${JPF};fill:${c.ink};letter-spacing:.04em">ディワカル・バガットの秘密</text>`
      : `<text x="${W / 2}" y="${H / 2 + 16}" text-anchor="middle" style="font:400 52px ${FRAK};fill:${c.ink}">𝕯𝖎𝖜𝖆𝖐𝖆𝖗 𝕭𝖍𝖆𝖌𝖆𝖙</text>`;
    const small = ln === "ja" ? `<text x="${W / 2}" y="${H / 2 - 36}" text-anchor="middle" style="font:400 22px ${FRAK};fill:${c.ink}">𝕿𝖍𝖊 𝕾𝖊𝖈𝖗𝖊𝖙 𝕷𝖎𝖋𝖊 𝖔𝖋 𝕯𝖎𝖜𝖆𝖐𝖆𝖗 𝕭𝖍𝖆𝖌𝖆𝖙</text>`
      : `<text x="${W / 2}" y="${H / 2 - 36}" text-anchor="middle" style="font:400 26px ${FRAK};fill:${c.ink}">𝕿𝖍𝖊 𝕾𝖊𝖈𝖗𝖊𝖙 𝕷𝖎𝖋𝖊 𝖔𝖋</text>`;
    const sub = `<text x="${W / 2}" y="${H / 2 + 46}" text-anchor="middle" style="font:700 14px ${JPF};fill:${c.ink};letter-spacing:.5em">${ln === "ja" ? "ＴＨＥ ＳＥＣＲＥＴ ＬＩＦＥ" : "ディワカル・バガットの秘密の人生"}</text>`;
    const ov = `<g opacity="${k.toFixed(2)}" transform="translate(${W / 2} ${H / 2}) scale(${(0.92 + 0.08 * k).toFixed(3)}) translate(${-W / 2} ${-H / 2})">${small}${big}${sub}</g>` +
      `<rect x="${W / 2 - 170}" y="18" width="340" height="24" style="fill:${c.ink}"/><text x="${W / 2}" y="34" text-anchor="middle" style="font:700 11px ${JPF};fill:${c.paper};letter-spacing:.42em;opacity:${(0.85 * k).toFixed(2)}">${tr("ディワカル・バガット・プロダクション 作品", "A DIWAKAR BHAGAT PRODUCTION")}</text>` +
      `<g opacity="${k2.toFixed(2)}"><rect x="${W / 2 - 110}" y="${H - 52}" width="220" height="28" style="fill:${c.paper}"/><text x="${W / 2}" y="${H - 33}" text-anchor="middle" style="font:800 13px ${JPF};fill:${c.ink};letter-spacing:.32em">${tr("７２時間前", "72 HOURS EARLIER")}</text></g>`;
    return { scene: "", over: ov };
  };
  return cinema({ theme, lang: ln, W, H, lineY, S, cx: CX, action: 3100, hold: 5000, holdDrawings: 1, frame, backdrop, tc: 7400, turn: true,
    label: "The Secret Life of Diwakar Bhagat. A Diwakar Bhagat Production. 72 hours earlier." });
}

// =========================================================================================
// Page 5: the quiet page by the sea
// =========================================================================================
export function seaPage(theme: Theme, ln: Lang): string {
  const W = 830, H = 280, lineY = 236, S = 2.4, CX = 210;
  const px = toPanel(W, lineY, S, CX);
  const sea = 150;
  const waves = [0, 1, 2, 3, 4].map((i) => `<g class="mv" style="animation:drift ${6 + i}s ease-in-out ${-i}s infinite alternate">${pth(scribble(Array.from({ length: 14 }, (_, k) => [k * 64 - 20, sea + 10 + i * 12 + Math.sin(k * 1.3 + i) * 2.5] as P), 0.4, 3), "so")}</g>`).join("");
  const sparkles = Array.from({ length: 14 }, (_, i) => { const x = 40 + ((i * 53) % 360), y = sea + 4 + ((i * 7) % 16);
    return `<g class="mv" style="animation:twinkle ${1.2 + (i % 4) * 0.4}s ease-in-out ${-(i % 3) * 0.5}s infinite alternate">${pth(scribble([[x - 3, y], [x + 3, y]], 0.1, 1) + scribble([[x, y - 3], [x, y + 3]], 0.1, 1), "k")}</g>`; }).join("");
  const rays = pth(Array.from({ length: 7 }, (_, i) => scribble([[0, 40 + i * 9], [260, 20 + i * 14]], 0.4, 3)).join(""), "fa");
  const backdrop = `<rect x="0" y="0" width="${W}" height="${sea}" fill="url(#tone)" opacity=".55"/>` + rays +
    `<g class="mv" style="animation:drift 46s ease-in-out infinite alternate">${pth(cloud(80, 70, 260) + cloud(420, 50, 340) + cloud(250, 110, 200), "so")}</g>` +
    pth(scribble([[0, sea], [W, sea]], 0.3, 8), "k") + waves + sparkles;
  const rock = (x: number) => scribble([[x - 22, lineY], [x - 18, lineY - 9], [x - 8, lineY - 13], [x + 6, lineY - 12], [x + 18, lineY - 7], [x + 24, lineY], [x - 22, lineY]], 0.4, 2);
  const frame = (t: number) => {
    const rx = 215;
    const h = hero(rx - 2, lineY - 12, 1, sitPose((t / 1000) * 1.2, 0.1), [60, 0], t);
    let sc = pth(rock(rx), "kf") + pth(Array.from({ length: 5 }, (_, i) => scribble([[rx - 16 + i * 8, lineY - 2], [rx - 12 + i * 8, lineY - 9]], 0.2, 1)).join(""), "kt");
    sc += coat(h.shoulder, h.hip, 1, 0.25 + Math.sin(t / 700) * 0.15, t) + h.svg;
    let ov = "";
    if (t >= 1200) ov += bubble(px([170, lineY - 56]), tr("もっと優しく…", "Kinder…"), px([rx - 2, lineY - 40]), seg(t, 1200, 1400), 14);
    if (t >= 2600) ov += bubble(px([156, lineY - 36]), tr("…もっと強く。", "…and stronger."), px([rx - 4, lineY - 36]), seg(t, 2600, 2800), 14);
    return { scene: sc, over: ov };
  };
  return cinema({ theme, lang: ln, W, H, lineY, S, cx: CX, action: 3200, hold: 5000, frame, backdrop, tc: 52300, turn: true,
    label: "Dusk. He sits alone on a rock by the sea, his coat moving in the wind, light sparkling on the water." });
}

// =========================================================================================
// Page 7: the face (the mask cracks; under it is him)
// =========================================================================================
export function facePage(theme: Theme, ln: Lang): string {
  const W = 830, H = 300, lineY = 300, S = 1, CX = W / 2;
  const c = PAL[theme];
  const cx = 415, cy = 150, R = 92;
  const frame = (t: number) => {
    const crack = seg(t, 600, 1400), fall = ease(seg(t, 1600, 2600));
    let ov = "";
    // his face, under the mask: half in heavy shadow, one eye catching the light
    const face = pth(scribble(ellipse([cx, cy], R, R * 1.05, 28), 0.8, 1), "kf") +
      `<path d="M${cx + 4} ${cy - R * 1.04} A${R} ${R * 1.05} 0 0 0 ${cx + 4} ${cy + R * 1.04} Q${cx - 6} ${cy} ${cx + 4} ${cy - R * 1.04} Z" style="fill:${c.ink};opacity:.9"/>` +
      pth(Array.from({ length: 22 }, (_, i) => scribble([[cx + 4 + i * 3.6, cy - R * 0.9 + (i % 4) * 6], [cx + 10 + i * 3.6, cy + R * 0.7]], 0.8, 2)).join(""), "kt") +
      pth(scribble([[cx + 22, cy - 6], [cx + 40, cy - 9], [cx + 52, cy - 4]], 0.4, 2), "k3") + pth(loop([cx + 38, cy - 3], t % 3000 < 160 ? 0.6 : 3.4, 0.2), "kk") +
      `<circle cx="${cx - 34}" cy="${cy - 4}" r="3" style="fill:${c.paper}"/>` + // the eye in the shadow, catching light
      pth(scribble([[cx + 14, cy + 46], [cx + 30, cy + 44]], 0.4, 2), "k2") + pth(scribble([[cx + 30, cy + 8], [cx + 36, cy + 26], [cx + 28, cy + 30]], 0.4, 2), "k") +
      pth(scribble([[cx - 70, cy - R * 0.85], [cx - 30, cy - R * 1.15], [cx + 20, cy - R * 1.1], [cx + 70, cy - R * 0.9], [cx + 90, cy - R * 0.5]], 1.2, 4), "k3"); // hair
    ov += face;
    // the mask over it, cracking then falling in two halves
    const mask = (side: number) => {
      const dx = side * fall * 60, dy = fall * fall * 260, rot = side * fall * 22;
      const m = ironMask([cx, cy], 1).replace(/<path /g, '<path vector-effect="non-scaling-stroke" style="stroke-width:2.4px" '); // scaled up 15x, lines stay pencil-thin
      return `<g transform="translate(${dx} ${dy}) rotate(${rot} ${cx} ${cy})"><g clip-path="url(#half${side > 0 ? "R" : "L"})"><g transform="translate(${cx} ${cy}) scale(15) translate(${-cx} ${-cy})">${m}</g></g></g>`;
    };
    ov += mask(-1) + mask(1);
    if (crack > 0) ov += pth(scribble(([[cx + 2, cy - R * 1.1], [cx - 6, cy - 50], [cx + 8, cy - 10], [cx - 4, cy + 30], [cx + 4, cy + R]] as P[]).slice(0, 2 + Math.floor(crack * 3)), 0.5, 3), "k3");
    if (on(t, 650, 1500)) ov += sfx([cx + 150, 70], "ピシッ", seg(t, 650, 760), -8, true, "CRACK");
    if (t >= 2900) ov += bubble([cx - 230, 90], tr("俺は…お前だ。", "I… am you."), [cx - 60, cy], seg(t, 2900, 3100), 16);
    return { scene: "", over: ov };
  };
  const halves = `<clipPath id="halfL"><rect x="0" y="0" width="${cx}" height="${H}"/></clipPath><clipPath id="halfR"><rect x="${cx}" y="0" width="${W - cx}" height="${H}"/></clipPath>`;
  return cinema({ theme, lang: ln, W, H, lineY, S, cx: CX, action: 3400, hold: 4000, frame, backdrop: `<defs>${halves}</defs><rect x="0" y="0" width="${W}" height="${H}" fill="url(#tone)" opacity=".6"/>`, tc: 84100, turn: true,
    label: "Close up: the iron mask cracks and falls in two halves. Under it is his own face, half in shadow." });
}

// =========================================================================================
// Page 8: the answer (he offers the pencil; the line redraws itself)
// =========================================================================================
export function answerPage(theme: Theme, ln: Lang): string {
  const W = 830, H = 240, lineY = 200, S = 2.6, CX = 160, paper = PAL[theme].paper;
  const px = toPanel(W, lineY, S, CX);
  const frame = (t: number) => {
    let sc = "", ov = "";
    // the erased line: a gap that heals from left to right once he lets go of the pencil
    const heal = ease(seg(t, 2600, 4200));
    const gapA = 40, gapB = 300;
    sc += `<rect x="${gapA + (gapB - gapA) * heal}" y="${lineY - 1.5}" width="${(gapB - gapA) * (1 - heal)}" height="3" fill="${paper}"/>`;
    // him, holding out the pencil
    const reach = ease(seg(t, 300, 1200));
    const h = hero(135, lineY, 1, standPose(0, false, reach), [40, 4], t, reach > 0 ? [lerp(3, 10, reach), lerp(-12, -16, reach)] : undefined);
    sc += h.svg;
    const given = t >= 1900;
    if (!given) sc += pth(scribble([[h.hand[0], h.hand[1] - 0.6], [h.hand[0] + 7, h.hand[1] - 1.4]], 0.05, 2), "k3");
    // the shadow-him: kneeling, smudged (drawn twice, faint), takes the pencil, fades into the line
    const fade = 1 - ease(seg(t, 2200, 3200)), sink = ease(seg(t, 2200, 3200)) * 18;
    if (fade > 0) {
      const sj = mix([[kneelPose(0), 1 - seg(t, 1200, 1900)], [standPose(0, false, 0.8), seg(t, 1200, 1900) * 0.6]]);
      const s1 = hero(166, lineY + sink, -1, sj, [-40, 0], t), s2 = hero(167.2, lineY + sink + 0.6, -1, sj, [-40, 0], t + 41);
      sc += `<g clip-path="url(#above)" opacity="${(0.55 * fade).toFixed(2)}">${s1.svg}<g opacity=".5">${s2.svg}</g>` +
        (given ? pth(scribble([[s1.hand[0], s1.hand[1] - 0.6], [s1.hand[0] - 7, s1.hand[1] - 1.4]], 0.05, 2), "k3") : "") + `</g>`;
    }
    // the pencil drawing the line back, a bright tip running along it
    if (heal > 0 && heal < 1) { const x = gapA + (gapB - gapA) * heal; sc += pth(scribble([[x, lineY], [x + 3, lineY - 8]], 0.05, 1), "k2"); }
    // the panda arrives with chai at the end
    if (t >= 4300) { const k = ease(seg(t, 4300, 4800)); const pp = mixPanda(pHang(4), pStand(), k); pp.eyes = "happy"; pp.hands = [pp.hands[0], [6.5, -13]];
      sc += `<g clip-path="url(#above)">${pandaSvg(198, lineY, -1, pp)}${cupSvg([198 - 6.8, lineY - 11.5 + (1 - k) * 20], t)}</g>`; }
    if (t >= 600 && t < 2400) ov += bubble(px([120, lineY - 58]), tr("一緒に描こう。", "Let's draw it\ntogether."), px([137, lineY - 30]), seg(t, 600, 800), 14);
    if (on(t, 2700, 4200)) ov += sfx(px([170, lineY - 30]), "シュッ", seg(t, 2700, 2850), -4, true, "SWISH");
    if (t >= 4900) ov += bubble(px([214, lineY - 60]), tr("お茶にしよう。", "Tea?"), px([198, lineY - 24]), seg(t, 4900, 5100), 14);
    return { scene: sc, over: ov };
  };
  return cinema({ theme, lang: ln, W, H, lineY, S, cx: CX, action: 5300, hold: 4000, frame, backdrop: "", tc: 91500, turn: true,
    label: "He holds out the pencil. His shadow self takes it and fades into the line, which redraws itself. A panda brings tea." });
}

// =========================================================================================
// Page 9: the credits (Diwakar Bhagat bows; Claude sensei bows)
// =========================================================================================
export function credits(theme: Theme, ln: Lang): string {
  const W = 830, H = 300, lineY = 300, S = 2.6, CX = W / 2 / 2.6;
  const c = PAL[theme];
  const rows: [string, string][] = [
    [tr("監督・脚本・主演", "DIRECTED, WRITTEN & STARRING"), "Diwakar Bhagat"],
    [tr("共同制作", "CO-CREATED WITH"), "Claude sensei"],
    [tr("パンダ", "THE PANDA"), tr("パンダ", "Panda")],
    [tr("縄", "THE ROPE"), tr("縄", "Rope")],
    [tr("鉄仮面", "IRON MASK"), tr("鉄仮面（？）", "Iron Mask (?)")],
    [tr("オレンジ団", "THE ORANGE GANG"), tr("オレンジ団", "The Orange Gang")],
  ];
  const ROLL = 12000, rowH = 120, top = H + 20, endY = -(rows.length * rowH + 40);
  // the two bowers: frames inside the rolling group, in panel px (each row's figure to the left of its name)
  type Who = "him" | "bot" | "panda" | "rope" | "mask" | "gang";
  // everyone in the cast takes a bow beside their credit (drawn in scene units, scaled 2.6)
  const bowFrames = (n: number, who: Who) => {
    const t = n * 83, k = ease((Math.sin((t / 2400) * Math.PI * 2 - Math.PI / 2) + 1) / 2); // bow, rise, bow
    const x = 250, y = 100, sx = x / 2.6, sy = y / 2.6; // inside the strip cell (0..rowH); the strip is shifted onto the credit line
    const big = (inner: string) => `<g transform="scale(2.6)">${inner}</g>`;
    if (who === "him") return big(hero(sx, sy, 1, bowPose(k), [40, 30], t).svg);
    if (who === "rope") { const h = hero(sx, sy, 1, bowPose(k), [40, 30], t, undefined, true); return big(h.svg + ropeGear(h.head, 1)); }
    if (who === "mask") { const h = hero(sx, sy, 1, bowPose(k), [40, 30], t, undefined, true); return big(cloak(h.shoulder, 1, t, 26) + h.svg + ironMask(h.head, 1)); }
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
    const who: Who[] = ["him", "bot", "panda", "rope", "mask", "gang"];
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
    if (t >= 4700) ov += `<text class="title" style="font-size:20px;letter-spacing:.2em" x="${W / 2}" y="${H - 14}" text-anchor="middle" opacity="${(0.4 + 0.6 * seg(t, 4700, 5200)).toFixed(2)}">${tr("つづく", "TO BE CONTINUED")}</text>`;
    if (on(t, 1700, 3000)) ov += bubble(toPanel(W, lineY, S, CX)([hx - 30, lineY - 24]), tr("まだ…終わってない。", "It's… not over."), toPanel(W, lineY, S, CX)([hx, lineY - 2]), seg(t, 1700, 1900), 13);
    return { scene: sc, over: ov };
  };
  return cinema({ theme, lang: ln, W, H, lineY, S, cx: CX, action: 6000, hold: 3000, frame, backdrop: "",
    label: "After the credits: two iron horns push up through the line again, and a new silhouette sketches itself on the horizon. To be continued." });
}

void botSvg; void sfx;
