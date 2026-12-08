// 鉛筆劇場 (Pencil Theatre): the kit shared by the four README scenes (drafts/readme-cinema.md).
// Everything is drawn by code with the site's pencil (scribbled lines that boil a little on every
// drawing), frame by frame, into an SVG that CSS plays at 12 drawings a second. No JavaScript.
//
// A scene is drawn in "scene units" (the site's px) and scaled up S times about the left end of
// its ground line. Speech bubbles, sound effects, flashes and inset panels are drawn on top in
// panel pixels, so their text stays crisp.
import { type J, type P, draw, lerp, loop, scribble, setSeed } from "../../components/line-figure/HeaderStory";
import { bot, ellipse } from "../../components/line-figure/footerScene";
import { panda, type PandaPose } from "../panda";

export type Theme = "light" | "dark";
export type Lang = "en" | "ja" | "both";
let LANG: Lang = "both";
/**
 * The line for the edition being drawn (set by cinema()). "both" (the README): Japanese first, the
 * English under it in smaller type, as in a translated manga ("§" marks the smaller line).
 */
export const tr = (ja: string, en: string) => (LANG === "en" ? en : LANG === "ja" ? ja : `${ja}\n§${en.replace(/\n/g, " ")}`);
/** For one-line places (titles, credits): both languages side by side. */
export const trLine = (ja: string, en: string) => (LANG === "en" ? en : LANG === "ja" ? ja : `${ja}  ${en}`);
export const lang = () => LANG;
export const DT = 83;
export const PAL: Record<Theme, Record<string, string>> = {
  light: { ink: "#3d3c3d", paper: "#ffffff", soft: "#c9cdd2", faint: "#e4e7ea", rule: "#d1d9e0", acc: "#d97757", accInk: "#a8492b", vio: "#7b5ea7", petal: "#f2b8c6", glow: "#ffd2b8", tone: "#d6d9dd", night: "#eef0f4" },
  dark: { ink: "#c4c4be", paper: "#0d1117", soft: "#3a4049", faint: "#21262d", rule: "#3d444d", acc: "#e08a6a", accInk: "#b85a3a", vio: "#a58bd0", petal: "#c98a9b", glow: "#5a3426", tone: "#2a3038", night: "#161b22" },
};
const JP = `"Hiragino Sans","Hiragino Kaku Gothic ProN","Yu Gothic","YuGothic","Meiryo","Noto Sans CJK JP","Noto Sans JP",sans-serif`;

export const r1 = (d: string) => d.replace(/-?\d+\.\d+/g, (n) => (Math.round(parseFloat(n) * 10) / 10).toString());
export const pth = (d: string, cls: string, extra = "") => (d ? `<path class="${cls}" d="${r1(d)}"${extra}/>` : "");

export function css(c: Record<string, string>) {
  return `path{fill:none;stroke-linecap:round;stroke-linejoin:round}
.l{stroke:${c.ink};stroke-width:3.3}.i{stroke:${c.paper};stroke-width:1.5}.t{stroke:${c.ink};stroke-width:6.4}.ti{stroke:${c.paper};stroke-width:4.4}
.h{stroke:${c.ink};stroke-width:1.1;fill:${c.paper}}.hr{stroke:${c.ink};stroke-width:1.6}.e{stroke:${c.ink};stroke-width:1.1}
.pl{stroke:${c.ink};stroke-width:3.4}.pe{stroke:${c.ink};stroke-width:.9;fill:${c.ink}}.pb{stroke:${c.ink};stroke-width:1.05;fill:${c.paper}}
.pp{stroke:${c.ink};stroke-width:.8;fill:${c.ink}}.py{stroke:${c.paper};stroke-width:.7;fill:${c.paper}}.pm{stroke:${c.ink};stroke-width:.6}
.b{stroke:${c.accInk};stroke-width:.9;fill:${c.acc}}.bl{stroke:${c.accInk};stroke-width:1.1}.be{stroke:${c.paper};stroke-width:1;fill:${c.paper}}
.k{stroke:${c.ink};stroke-width:1}.k2{stroke:${c.ink};stroke-width:1.6}.k3{stroke:${c.ink};stroke-width:2.6}.kt{stroke:${c.ink};stroke-width:.6}
.kf{stroke:${c.ink};stroke-width:.9;fill:${c.paper}}.kk{stroke:${c.ink};stroke-width:.8;fill:${c.ink}}
.so{stroke:${c.soft};stroke-width:1}.fa{stroke:${c.faint};stroke-width:1}
.ac{stroke:${c.accInk};stroke-width:.9;fill:${c.acc}}.acl{stroke:${c.acc};stroke-width:1.4}.beam{stroke:${c.acc};stroke-width:3.2}.beamc{stroke:${c.glow};stroke-width:1.2}
.vi{stroke:${c.ink};stroke-width:.9;fill:${c.vio}}
.bb{stroke:#2f6fc0;stroke-width:.9;fill:#4a9eff}.bbl{stroke:#4a9eff;stroke-width:1.4}.beamB{stroke:#4a9eff;stroke-width:3.2}.beamBc{stroke:#d9ecff;stroke-width:1.2}
.gg{stroke:#24864a;stroke-width:.9;fill:#3fbf6a}.ggl{stroke:#3fbf6a;stroke-width:1.4}.beamG{stroke:#3fbf6a;stroke-width:3.2}.beamGc{stroke:#dcf7e4;stroke-width:1.2}.pt{stroke:${c.petal};stroke-width:.7;fill:${c.petal}}
.sp{stroke:${c.ink};stroke-width:1;opacity:.5}.gh{opacity:.22}
.jp{font:700 15px ${JP};fill:${c.ink}}
.sfx{font:900 34px ${JP};fill:${c.ink};stroke:${c.paper};stroke-width:5px;paint-order:stroke;font-style:italic}
.sfxs{font:900 22px ${JP};fill:${c.ink};stroke:${c.paper};stroke-width:4px;paint-order:stroke}
.gloss{font:800 11px ${JP};fill:${c.ink};stroke:${c.paper};stroke-width:3px;paint-order:stroke;letter-spacing:.06em}
.tc{font:600 11px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;fill:${c.ink};opacity:.62}
.title{font:900 30px ${JP};fill:${c.ink};letter-spacing:.04em}.titles{font:700 13px ${JP};fill:${c.ink};letter-spacing:.32em}
.cred{font:700 15px ${JP};fill:${c.paper}}.creds{font:600 10px ${JP};fill:${c.paper};opacity:.7;letter-spacing:.24em}
.bub{stroke:${c.ink};stroke-width:1.4;fill:${c.paper}}.flash{fill:${c.paper}}.panel{stroke:${c.ink};stroke-width:1.8}
.inset{stroke:${c.ink};stroke-width:1.6;fill:${c.paper}}
.f{visibility:hidden}.st{visibility:hidden}
@keyframes show{0%,100%{visibility:visible}}
@keyframes drift{from{transform:translateX(0)}to{transform:translateX(-18px)}}
@keyframes fall{from{transform:translate(0,-30px) rotate(0deg)}to{transform:translate(-60px,270px) rotate(340deg)}}
@keyframes blow{0%{transform:translate(0,0) rotate(0deg);opacity:0}8%{opacity:1}50%{transform:translate(-460px,26px) rotate(260deg)}92%{opacity:1}100%{transform:translate(-940px,6px) rotate(560deg);opacity:0}}
@keyframes bobs{50%{transform:translateY(-9px)}}
@keyframes blowx{0%{transform:translate(0,0);opacity:0}8%{opacity:1}50%{transform:translate(-460px,26px)}92%{opacity:1}100%{transform:translate(-940px,6px);opacity:0}}
@keyframes spinp{to{transform:rotate(360deg)}}
@keyframes wind{from{transform:translateX(40px);opacity:0}30%{opacity:.6}to{transform:translateX(-260px);opacity:0}}
@keyframes twinkle{from{opacity:.25}to{opacity:.9}}
@keyframes turn{from{transform:translateX(0)}to{transform:translateX(-112%)}}
@keyframes sway{from{transform:rotate(-4deg)}to{transform:rotate(4deg)}}
@keyframes shear{from{transform:skewX(-4deg)}to{transform:skewX(4deg)}}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes roll{from{transform:translateY(0)}to{transform:translateY(var(--roll))}}
.strip .st{visibility:hidden}
@media (prefers-reduced-motion:reduce){.f,.mv,.tcd{animation:none!important}.f,.strip{visibility:hidden!important}.st{visibility:visible}.turn{display:none}}`;
}
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

export type Shot = { scene: string; over?: string };
export type CinemaSpec = {
  theme: Theme; W: number; H: number; lineY: number; S: number;
  cx: number; // the scene x that sits at the middle of the panel (the camera)
  action: number; // ms of the action; then the hold
  hold: number; // ms the held pose stays before the scene starts again
  holdDrawings?: number; // how many distinct drawings the hold boils through
  frame: (t: number) => Shot;
  backdrop: string; // static and CSS-animated layers behind the action (panel px)
  front?: string; // CSS-animated layers in front (panel px), e.g. falling petals
  label: string;
  lang?: Lang;
  tc?: number; // film timecode at the start of this page (ms); omitted: no timecode
  frameH?: number; // the outer frame height (default FRAME_H, letterboxed); a panel outside the film sets its own
  turn?: boolean; // arrive with a page turn (once, at load)
};
/** Map a scene point to panel pixels: the camera centres scene x `cx` and scales S about the line. */
export const toPanel = (W: number, lineY: number, S: number, cx: number) => (p: P): P => [W / 2 + (p[0] - cx) * S, lineY + (p[1] - lineY) * S];

/** Every page is framed the same: 830 x FRAME_H, the picture letterboxed between black bars. */
export const FRAME_H = 320;
const BAR = "#0b0b0b";
let stripN = 0;
/**
 * A film strip: the drawings side by side, one cell per drawing, and ONE CSS animation that steps
 * the strip along a cell at a time. Hundreds of separately animated frames made browsers
 * recalculate every one of them on every tick (the lag); one stepped transform costs almost nothing.
 * Each cell is clipped to the panel so nothing bleeds into its neighbours.
 */
export function strip(cells: string[], W: number, H: number, period: number, delay = 0): string {
  const id = `s${stripN++}`, n = cells.length;
  return `<style>@keyframes ${id}{to{transform:translateX(${-n * W}px)}}</style>` +
    `<g class="strip mv" style="animation:${id} ${Math.round(period)}ms steps(${n}) ${Math.round(delay)}ms infinite">` +
    cells.map((cell, k) => `<g transform="translate(${k * W} 0)" clip-path="url(#cell)">${cell}</g>`).join("") + `</g>`;
}

export function cinema(spec: CinemaSpec): string {
  const { W, H, lineY, S, action, hold, cx } = spec;
  LANG = spec.lang ?? "both";
  stripN = 0;
  const c = PAL[spec.theme];
  const cycle = Math.round((action + hold) / DT) * DT;
  const holdN = spec.holdDrawings ?? 6;
  const wrap = (s: Shot) => `<g transform="translate(${W / 2} ${lineY}) scale(${S}) translate(${-cx} ${-lineY})">${s.scene}</g>${s.over ?? ""}`;
  const cells: string[] = [];
  const defs: string[] = [];
  let i = 0;
  for (let t = 0; t < action; t += DT, i++) {
    setSeed((i % 997) * 7919 + 101);
    cells.push(wrap(spec.frame(t)));
  }
  // the hold: a few drawings of the final pose, defined once and repeated, so it keeps boiling
  for (let n = 0; n < holdN; n++) {
    setSeed(424242 + n * 7919);
    defs.push(`<g id="h${n}">${wrap(spec.frame(action + n * DT))}</g>`);
  }
  for (let t = action, n = 0; t < cycle; t += DT, n++) cells.push(`<use href="#h${n % holdN}"/>`);
  setSeed(7);
  const border = pth(scribble([[3, 3], [W - 3, 3], [W - 3, H - 3], [3, H - 3], [3, 3]], 0.5, 4), "panel");
  const TH = Math.max(spec.frameH ?? FRAME_H, H), oy = (TH - H) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${W} ${TH}" width="${W}" height="${TH}" role="img" aria-label="${esc(spec.label)}">
<title>${esc(spec.label)}</title>
<style>${css(c)}</style>
<defs>${defs.join("\n")}
<clipPath id="pc"><rect x="4" y="4" width="${W - 8}" height="${H - 8}"/></clipPath>
<clipPath id="cell"><rect x="0" y="0" width="${W}" height="${H}"/></clipPath>
<clipPath id="above"><rect x="-500" y="-500" width="${W + 1000}" height="${lineY + 500}"/></clipPath>
<pattern id="tone" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r="1" fill="${c.tone}"/></pattern></defs>
<rect width="${W}" height="${TH}" fill="${BAR}"/>
<g transform="translate(0 ${oy})">
<rect width="${W}" height="${H}" fill="${c.paper}"/>
<g clip-path="url(#pc)">
${spec.backdrop}
<line x1="0" y1="${lineY + 0.5}" x2="${W}" y2="${lineY + 0.5}" stroke="${c.ink}" stroke-width="1.2" opacity=".55"/>
${strip(cells, W, H, cycle)}
<g class="st"><use href="#h0"/></g>
${spec.front ?? ""}
${spec.tc !== undefined ? timecode(W, H, spec.tc) : ""}
</g>
${spec.turn ? pageTurn(W, H, c) : ""}
${border}
</g>
</svg>
`;
}

// ---------- film grammar ----------
/**
 * A film timecode (HH:MM:SS:FF, 24 frames a second) in the bottom-right corner, ticking with CSS
 * only: each digit is a column of numbers that steps upward. Starts at `start` ms.
 */
function timecode(W: number, H: number, start: number): string {
  const x = W - 16, y = H - 12, cw = 7, lh = 13;
  const col = (vals: string[], periodS: number, cx: number, widthCh = 1) => {
    const n = vals.length, delay = -((start / 1000) % periodS);
    const items = vals.map((v, i) => `<text class="tc" x="${cx}" y="${y + i * lh}" text-anchor="end">${v}</text>`).join("");
    return `<g clip-path="url(#tcclip${widthCh}-${cx})"><g class="tcd mv" style="animation:tcs${n} ${periodS}s steps(${n}) ${delay.toFixed(3)}s infinite">${items}</g></g>` +
      `<clipPath id="tcclip${widthCh}-${cx}"><rect x="${cx - cw * widthCh - 1}" y="${y - lh + 3}" width="${cw * widthCh + 2}" height="${lh}"/></clipPath>`;
  };
  const digits = (n: number) => Array.from({ length: n }, (_, i) => String(i));
  const ff = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0"));
  const kf = [24, 10, 6].map((n) => `@keyframes tcs${n}{to{transform:translateY(${-n * lh}px)}}`).join("");
  const mm = Math.floor(start / 60000);
  return `<style>${kf}</style><g>` +
    `<text class="tc" x="${x - cw * 9.6}" y="${y}" text-anchor="end">00:0${Math.min(9, mm)}:</text>` +
    col(digits(6), 60, x - cw * 7.4) + col(digits(10), 10, x - cw * 6.4) +
    `<text class="tc" x="${x - cw * 5.2}" y="${y}" text-anchor="end">:</text>` +
    col(ff, 1, x, 2) + `</g>`;
}
/** A page turn at load: a sheet of paper with a curled, shadowed edge slides off to the left. */
function pageTurn(W: number, H: number, c: Record<string, string>): string {
  return `<defs><linearGradient id="curl" x1="0" x2="1"><stop offset="0" stop-color="${c.ink}" stop-opacity=".22"/><stop offset=".55" stop-color="${c.paper}"/><stop offset="1" stop-color="${c.soft}"/></linearGradient>` +
    `<linearGradient id="shade" x1="0" x2="1"><stop offset="0" stop-color="${c.ink}" stop-opacity="0"/><stop offset="1" stop-color="${c.ink}" stop-opacity=".25"/></linearGradient></defs>` +
    `<g class="turn mv" style="animation:turn 1100ms cubic-bezier(.6,.05,.3,1) 250ms both">` +
    `<rect x="0" y="0" width="${W}" height="${H}" fill="${c.paper}"/>` +
    `<rect x="${W - 60}" y="0" width="60" height="${H}" fill="url(#shade)"/>` +
    `<path d="M${W} 0 L${W + 70} 0 Q${W + 30} ${H * 0.5} ${W + 6} ${H} L${W} ${H} Z" style="fill:url(#curl);stroke:${c.ink};stroke-width:1;stroke-opacity:.4"/></g>`;
}

// ---------- manga effects (panel px) ----------
/** A scribbled speech bubble with a tail pointing at `to`; Japanese text inside. `pop` 0..1 scales it in. */
export function bubble(at: P, text: string, to: P, pop = 1, size = 15): string {
  if (pop <= 0 || !text) return "";
  setSeed([...text].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) % 100003, 17)); // a bubble keeps its outline: no boil
  const isCJK = (ch: string) => /[\u3000-\u9fff\uff00-\uffef]/.test(ch);
  const lines = text.split("\n").map((l) => (l.startsWith("§") ? { t: l.slice(1), z: Math.round(size * 0.7) } : { t: l, z: size }));
  const lineW = (l: { t: string; z: number }) => [...l.t].reduce((a, ch) => a + (isCJK(ch) ? l.z * 1.02 : l.z * 0.56), 0);
  const w = Math.max(...lines.map(lineW)) + 24, lhs = lines.map((l) => l.z * 1.2), h = lhs.reduce((a, b) => a + b, 0) + 14;
  const s = pop < 1 ? 0.6 + 0.4 * pop + Math.sin(pop * Math.PI) * 0.12 : 1; // a little overshoot
  const pts = ellipse([0, 0], w / 2 + 2, h / 2 + 2, 18);
  const ang = Math.atan2(to[1] - at[1], to[0] - at[0]);
  const e1: P = [Math.cos(ang - 0.25) * w / 2 * 0.9, Math.sin(ang - 0.25) * h / 2 * 0.9];
  const e2: P = [Math.cos(ang + 0.25) * w / 2 * 0.9, Math.sin(ang + 0.25) * h / 2 * 0.9];
  const tipD = Math.min(26, Math.hypot(to[0] - at[0], to[1] - at[1]) - Math.max(w, h) / 2);
  const tip: P = [Math.cos(ang) * (Math.max(w, h) / 2 * 0.55 + tipD), Math.sin(ang) * (Math.max(w, h) / 2 * 0.55 + tipD)];
  let yy = -h / 2 + 7;
  return `<g transform="translate(${at[0].toFixed(1)} ${at[1].toFixed(1)}) scale(${s.toFixed(3)})">` +
    pth(scribble([e1, tip, e2], 0.3, 2), "bub") + pth(scribble(pts, 0.35, 1), "bub") +
    lines.map((l, i) => { const y = yy + lhs[i] / 2; yy += lhs[i]; return `<text class="jp" style="font-size:${l.z}px${l.z < size ? ";font-weight:600;opacity:.82" : ""}" text-anchor="middle" dominant-baseline="central" y="${(y + 1).toFixed(1)}">${esc(l.t)}</text>`; }).join("") + `</g>`;
}
/** A sound effect in bold, tilted, with a paper outline (manga onomatopoeia). */
export function sfx(at: P, text: string, k = 1, rot = -8, small = false, gloss = ""): string {
  if (k <= 0) return "";
  const s = k < 1 ? 0.5 + k * 0.6 : 1;
  const g = LANG !== "ja" && gloss ? `<text class="gloss" text-anchor="middle" y="${small ? 15 : 20}">${esc(gloss)}</text>` : "";
  return `<g transform="translate(${at[0].toFixed(1)} ${at[1].toFixed(1)}) rotate(${rot}) scale(${s.toFixed(2)})"><text class="${small ? "sfxs" : "sfx"}" text-anchor="middle">${esc(text)}</text>${g}</g>`;
}
/** Speed lines radiating from `c` (panel px), leaving a clear hole of radius r0. */
export function burst(c: P, r0: number, r1: number, n = 36): string {
  let d = "";
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + Math.sin(i * 12.9) * 0.08;
    const a0 = r0 * (0.85 + 0.3 * Math.abs(Math.sin(i * 7.3)));
    d += scribble([[c[0] + Math.cos(a) * a0, c[1] + Math.sin(a) * a0], [c[0] + Math.cos(a) * r1, c[1] + Math.sin(a) * r1]], 0.3, 1);
  }
  return pth(d, "sp");
}
/** Horizontal speed lines across a band (dashes). */
export function streaks(x0: number, x1: number, y0: number, y1: number, n = 18): string {
  let d = "";
  for (let i = 0; i < n; i++) {
    const y = lerp(y0, y1, (i + 0.5) / n) + Math.sin(i * 3.7) * 2, a = lerp(x0, x1, Math.abs(Math.sin(i * 5.1)) * 0.4), b = a + (x1 - x0) * (0.35 + 0.4 * Math.abs(Math.sin(i * 2.3)));
    d += scribble([[a, y], [b, y]], 0.4, 2);
  }
  return pth(d, "sp");
}
export const flash = (W: number, H: number, o = 0.92) => `<rect class="flash" width="${W}" height="${H}" opacity="${o}"/>`;
/** An inset panel (panel px) with paper fill and a scribbled border; `inner` drawn in its local px. */
export function inset(x: number, y: number, w: number, h: number, inner: string, k = 1): string {
  if (k <= 0) return "";
  setSeed(Math.round(x * 7 + y * 13 + w)); // the inset's border stays put
  const s = k < 1 ? 0.85 + 0.15 * k : 1;
  return `<g transform="translate(${x + w / 2} ${y + h / 2}) scale(${s.toFixed(3)}) translate(${-w / 2} ${-h / 2})">` +
    pth(scribble([[0, 0], [w, 0], [w, h], [0, h], [0, 0]], 0.4, 3), "inset") + inner + `</g>`;
}

// ---------- cast ----------
export function figureSvg(f: ReturnType<typeof draw>) {
  return pth(f.farLeg, "l") + pth(f.farLeg, "i") + pth(f.farShoe, "l") + pth(f.farShoe, "i") + pth(f.torso, "t") + pth(f.torso, "ti") +
    pth(f.nearLeg, "l") + pth(f.nearLeg, "i") + pth(f.nearShoe, "l") + pth(f.nearShoe, "i") + pth(f.arm, "l") + pth(f.arm, "i") +
    pth(f.head, "h") + pth(f.hair, "hr") + pth(f.eyeA, "e") + pth(f.eyeB, "e");
}
/** The figure, with the hand moved to `hand` (local) if given. Returns its svg and where its head is. */
export function hero(x: number, y: number, face: number, j: J, look: P, t: number, hand?: P, noHair = false) {
  if (hand) { const sh = j.shoulder; j = { ...j, hand, elbow: [(sh[0] + hand[0]) / 2 + 1.4, (sh[1] + hand[1]) / 2 + 1.3] }; }
  const f = draw({ x, y, face, j, look, t, pencil: false });
  if (noHair) f.hair = "";
  const o = (q: P): P => [x + face * q[0], y + q[1]];
  return { svg: figureSvg(f), head: o(j.head), hand: o(j.hand), shoulder: o(j.shoulder), hip: o(j.hip), neck: o(j.neck), j };
}
export function pandaSvg(x: number, y: number, face: number, p: PandaPose) {
  const d = panda(x, y, face, p);
  return pth(d.limbsBack, "pl") + pth(d.ears, "pe") + pth(d.body, "pb") + pth(d.limbsFront, "pl") + pth(d.head, "pb") +
    pth(d.patches, "pp") + pth(d.eyes, p.eyes === "open" ? "py" : "pm") + pth(d.nose, "pe") + pth(d.mouth, "pm");
}
export function botSvg(x: number, y: number, face: number, run: number, carry: boolean, t: number, sulk = 0) {
  const b = bot(x, y, face, run, carry, t, sulk);
  return pth(b.bLines, "bl") + pth(b.bShell, "b") + pth(b.bBulb, "b") + pth(b.bEyes, "be");
}

// ---------- props (scene units) ----------
/** A wide-brimmed hat on a head centre. */
export function hat(head: P, face: number, tilt = 0, small = false): string {
  const k = small ? 0.62 : 1;
  const o = (q: P): P => { const c = Math.cos(tilt), s = Math.sin(tilt); return [head[0] + face * (q[0] * c - q[1] * s) * k, head[1] + (q[0] * s + q[1] * c) * k]; };
  return pth(scribble(([[-8, -3], [-4, -4.2], [4, -4.2], [8, -3]] as P[]).map(o), 0.12, 2), "k2") +
    pth(scribble(([[-4, -4], [-3.4, -8.6], [-1, -9.4], [0.6, -8.2], [2.4, -9.4], [3.8, -8.6], [4.2, -4]] as P[]).map(o), 0.1, 2), "kf");
}
/** A poncho over the shoulders (paper, with two orange stripes). */
export function poncho(neck: P, hip: P, face: number, sway = 0): string {
  const w = 7.5, bot: P = [hip[0], hip[1] - 2];
  const L: P = [bot[0] - w + sway, bot[1] + 1], R: P = [bot[0] + w + sway, bot[1] + 1];
  return pth(scribble([[neck[0] - 1.5, neck[1] + 1], L, R, [neck[0] + 1.5, neck[1] + 1], [neck[0] - 1.5, neck[1] + 1]], 0.12, 2), "kf") +
    pth(scribble([[lerp(neck[0], L[0], 0.55), lerp(neck[1], L[1], 0.55)], [lerp(neck[0], R[0], 0.55), lerp(neck[1], R[1], 0.55)]], 0.1, 2), "acl") +
    pth(scribble([[lerp(neck[0], L[0], 0.75), lerp(neck[1], L[1], 0.75)], [lerp(neck[0], R[0], 0.75), lerp(neck[1], R[1], 0.75)]], 0.1, 2), "acl") + (face ? "" : "");
}
/** A long coat flaring behind the body: `flare` 0 (hanging) … 1 (flying back). */
export function coat(shoulder: P, hip: P, face: number, flare: number, t: number): string {
  const back = -face;
  const wv = Math.sin(t / 120) * 1.5 * flare;
  // hanging (flare 0) the hem spans the hips, back to front; flying (flare 1) it streams behind
  const tail1: P = [hip[0] + back * (5 + flare * 11), hip[1] + 9 - flare * 8 + wv];
  const tail2: P = [hip[0] + back * (-3 + flare * 11), hip[1] + 9.5 - flare * 5 - wv];
  return pth(scribble([[shoulder[0] + back * 1.2, shoulder[1]], [lerp(shoulder[0], tail1[0], 0.5) + back * 1.5, lerp(shoulder[1], tail1[1], 0.5)], tail1, tail2, [hip[0] - back * 1.5, hip[1] + 7.5]], 0.15, 3), "kk") ;
}
/** A katana from the hand along angle `a` (radians), blade length `len`. */
export function katana(hand: P, a: number, len = 17): string {
  const dx = Math.cos(a), dy = Math.sin(a);
  const tip: P = [hand[0] + dx * len, hand[1] + dy * len], hilt: P = [hand[0] - dx * 3.6, hand[1] - dy * 3.6];
  const g1: P = [hand[0] + dx * 0.8 - dy * 1.4, hand[1] + dy * 0.8 + dx * 1.4], g2: P = [hand[0] + dx * 0.8 + dy * 1.4, hand[1] + dy * 0.8 - dx * 1.4];
  const mid: P = [lerp(hand[0], tip[0], 0.5) - dy * 0.6, lerp(hand[1], tip[1], 0.5) + dx * 0.6]; // the curve of the blade
  return pth(scribble([hand, mid, tip], 0.06, 3), "k") + pth(scribble([hilt, hand], 0.06, 2), "k3") + pth(scribble([g1, g2], 0.05, 1), "k2");
}
/** A sheathed sword at the hip, pointing back. */
export function scabbard(hip: P, face: number): string {
  return pth(scribble([[hip[0] + face * 4, hip[1] - 1.5], [hip[0] - face * 13, hip[1] + 3]], 0.08, 3), "k2");
}
/** A topknot on a head. */
export const topknot = (head: P, face: number) => pth(loop([head[0] - face * 1.2, head[1] - 6.2], 1.5, 0.08), "kk");
/** A headband with two tails blowing back. */
export function headband(head: P, face: number, t: number, color = "ac"): string {
  const back = -face, w = Math.sin(t / 140) * 1.2;
  return pth(scribble([[head[0] - 5.4, head[1] - 2.2], [head[0] + 5.4, head[1] - 2.4]], 0.08, 2), "acl") +
    pth(scribble([[head[0] + back * 5.2, head[1] - 2.3], [head[0] + back * 9, head[1] - 1 + w], [head[0] + back * 12, head[1] + w * 1.6]], 0.1, 2), "acl") + (color ? "" : "");
}
/** A tumbleweed: a tangle of loops, rotating with `rot`. */
export function tumbleweed(c: P, r: number, rot: number): string {
  let d = "";
  for (let k = 0; k < 4; k++) {
    const pts: P[] = [];
    for (let i = 0; i <= 12; i++) { const a = rot + k * 1.3 + (i / 12) * Math.PI * 2; const rr = r * (0.55 + 0.45 * Math.abs(Math.sin(a * 2 + k))); pts.push([c[0] + Math.cos(a) * rr, c[1] + Math.sin(a) * rr]); }
    d += scribble(pts, 0.2, 1);
  }
  return pth(d, "k");
}
/** Iron Mask's mask: a paper mask with eye slits and two horns. */
export function ironMask(head: P, face: number): string {
  const o = (q: P): P => [head[0] + face * q[0], head[1] + q[1]];
  return pth(scribble(([[-4.8, -4.6], [4.8, -4.6], [5.2, 2.2], [2, 5.6], [-2, 5.6], [-5.2, 2.2], [-4.8, -4.6]] as P[]).map(o), 0.1, 2), "kf") +
    pth(scribble(([[-3.4, -0.6], [-0.8, 0.2]] as P[]).map(o), 0.05, 1) + scribble(([[1.2, 0.2], [3.8, -0.6]] as P[]).map(o), 0.05, 1), "k2") +
    pth(scribble(([[-4, -4.6], [-7.5, -11], [-2.2, -4.6]] as P[]).map(o), 0.08, 2) + scribble(([[2.2, -4.6], [7.5, -11], [4, -4.6]] as P[]).map(o), 0.08, 2), "kf");
}
/** A tattered cloak from the shoulders, waving. */
export function cloak(shoulder: P, face: number, t: number, len = 22): string {
  const back = -face, w = (k: number) => Math.sin(t / 150 + k) * 2;
  const pts: P[] = [[shoulder[0] + face * 2, shoulder[1] - 1], [shoulder[0] + back * 9 + w(0), shoulder[1] + len * 0.5],
    [shoulder[0] + back * 13 + w(1), shoulder[1] + len], [shoulder[0] + back * 9 + w(2), shoulder[1] + len - 4], [shoulder[0] + back * 6 + w(3), shoulder[1] + len + 1],
    [shoulder[0] + back * 1 + w(4), shoulder[1] + len - 2], [shoulder[0] + face * 1.5, shoulder[1] + len * 0.55], [shoulder[0] + face * 2, shoulder[1] - 1]];
  return pth(scribble(pts, 0.15, 2), "vi");
}
/** Armour: a chest plate with a glowing core, a helmet with a visor. */
export function armour(neck: P, hip: P, head: P, face: number, t: number, glow = 1): string {
  const cx = lerp(neck[0], hip[0], 0.35), cy = lerp(neck[1], hip[1], 0.35);
  const plate = scribble(ellipse([cx, cy + 1], 4.2, 5.6, 12), 0.1, 1);
  const helm = scribble(ellipse(head, 5.1, 5.3, 14), 0.1, 1);
  const visor = scribble([[head[0] + face * 0.5, head[1] - 0.6], [head[0] + face * 4.6, head[1] - 0.2]], 0.05, 1);
  const pulse = 1 + Math.sin(t / 160) * 0.15 * glow;
  return pth(plate, "kf") + pth(helm, "kf") + pth(visor, "k3") + pth(loop([cx, cy - 0.5], 1.6 * pulse, 0.04), "ac") + pth(loop([cx, cy - 0.5], 2.8 * pulse, 0.1), "acl");
}
/** The rope acrobat's hood, scarf and goggles. */
export function ropeGear(head: P, face: number): string {
  const o = (q: P): P => [head[0] + face * q[0], head[1] + q[1]];
  return pth(scribble(ellipse(o([-0.4, -0.4]), 5.8, 6, 14), 0.12, 1), "kk") + pth(scribble(ellipse(o([0.6, 0.6]), 4.2, 4.4, 12), 0.08, 1), "kf") +
    pth(loop(o([1.2, -0.4]), 1.3, 0.04) + loop(o([3.6, -0.4]), 1.3, 0.04), "k2") +
    pth(scribble(([[-3.6, 2.4], [4.6, 2.2], [4, 4.4], [-3, 4.6], [-3.6, 2.4]] as P[]).map(o), 0.06, 2), "ac");
}
/** A small gun in the hand, pointing along `face`. */
export const gun = (hand: P, face: number) => pth(scribble([[hand[0], hand[1] + 1.6], [hand[0], hand[1] - 0.4], [hand[0] + face * 4.2, hand[1] - 0.4], [hand[0] + face * 4.2, hand[1] + 0.6], [hand[0] + face * 1.2, hand[1] + 0.6]], 0.05, 2), "kk");
export { lerp, scribble, loop, ellipse };
