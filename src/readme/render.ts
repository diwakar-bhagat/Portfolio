// Draws the pencil figure ahead of time into animated SVGs for the GitHub profile README.
// GitHub runs no JavaScript, but an SVG image keeps its own CSS animation: every drawing is one
// <g> frame and CSS shows one frame at a time, 12 drawings a second, like the site.
// The screenplay is drafts/readme-screenplay.md (Direction 1 header, Direction 3 footer).
//
// - header: he climbs out of the line under the name, looks at the reader, sits; then a loop.
// - footer: a template with "__COUNT__" where the visit count goes. The Pages Function
//   functions/readme/[file].js fills in the live number on each request.
import { type J, type P, crouchPose, draw, ease, hangPose, lerp, mix, setSeed, sitPose, standPose } from "../components/line-figure/HeaderStory";
import { bot, footerPhases, footerScene, horse, phasesTotal, type FootGeo } from "../components/line-figure/footerScene";

export type Theme = "light" | "dark";
// The paper is GitHub's own page colour, so his head and limbs cover the line like on the site.
const COLORS: Record<Theme, { ink: string; paper: string; text: string; muted: string; rule: string; bot: string; botInk: string }> = {
  light: { ink: "#4a494a", paper: "#ffffff", text: "#1f2328", muted: "#7a7a76", rule: "#d1d9e0", bot: "#d97757", botInk: "#a8492b" },
  dark: { ink: "#b4b4ae", paper: "#0d1117", text: "#e6edf3", muted: "#8c8c86", rule: "#3d444d", bot: "#d97757", botInk: "#a8492b" },
};
const DT = 83; // ms per drawing (12 a second, "on twos")
const SCALE = 1.5; // drawn heavier than on the site so he survives the shrink to phone width
const FONT = `-apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans", Helvetica, Arial, sans-serif`;

// ---------- one drawing to SVG ----------
const r1 = (d: string) => d.replace(/-?\d+\.\d+/g, (n) => (Math.round(parseFloat(n) * 10) / 10).toString());
const path = (d: string, cls: string) => (d ? `<path class="${cls}" d="${r1(d)}"/>` : "");

function figureSvg(f: ReturnType<typeof draw>) {
  return (
    path(f.farLeg, "l") + path(f.farLeg, "i") + path(f.farShoe, "l") + path(f.farShoe, "i") +
    path(f.torso, "t") + path(f.torso, "ti") +
    path(f.nearLeg, "l") + path(f.nearLeg, "i") + path(f.nearShoe, "l") + path(f.nearShoe, "i") +
    path(f.arm, "l") + path(f.arm, "i") +
    path(f.head, "h") + path(f.hair, "hr") + path(f.eyeA, "e") + path(f.eyeB, "e")
  );
}
// scale the figure about the point where he meets the line, so he stays on it
const scaled = (x: number, y: number, inner: string) =>
  `<g transform="translate(${x} ${y}) scale(${SCALE}) translate(${-x} ${-y})">${inner}</g>`;

function style(c: (typeof COLORS)[Theme]) {
  return `path{fill:none;stroke-linecap:round;stroke-linejoin:round}
.l{stroke:${c.ink};stroke-width:3.3}.i{stroke:${c.paper};stroke-width:1.5}
.t{stroke:${c.ink};stroke-width:6.4}.ti{stroke:${c.paper};stroke-width:4.4}
.h{stroke:${c.ink};stroke-width:1.1;fill:${c.paper}}.hr{stroke:${c.ink};stroke-width:1.6}.e{stroke:${c.ink};stroke-width:1.1}
.hs{stroke:${c.ink};stroke-width:1}.hf{stroke:${c.ink};stroke-width:1;fill:${c.paper}}
.b{stroke:${c.botInk};stroke-width:.9;fill:${c.bot}}.bl{stroke:${c.botInk};stroke-width:1.1}.be{stroke:${c.paper};stroke-width:1;fill:${c.paper}}
.rp{stroke:${c.ink};stroke-width:.8}
.name{font:500 20px ${FONT};fill:${c.text}}
.n{font:14px ${FONT};fill:${c.muted};font-variant-numeric:tabular-nums}
.f{visibility:hidden}
.st{visibility:hidden}
@keyframes show{0%,100%{visibility:visible}}
@media (prefers-reduced-motion:reduce){.f{animation:none!important;visibility:hidden!important}.st{visibility:visible}.grp{animation:none!important;opacity:1!important}}`;
}

// A frame shown once, for one drawing, starting at `at` ms.
const once = (at: number, inner: string) => `<g class="f" style="animation:show ${DT}ms ${at}ms">${inner}</g>`;
// A frame in a repeating cycle: shown for one drawing, every `period` ms, first at `at` ms.
function every(at: number, period: number, inner: string, kf: Map<string, string>) {
  period = Math.round(period); at = Math.round(at); // CSS names and times: whole milliseconds
  const pct = ((DT / period) * 100).toFixed(4);
  const name = `c${period}`;
  if (!kf.has(name)) kf.set(name, `@keyframes ${name}{0%{visibility:visible}${pct}%{visibility:hidden}100%{visibility:hidden}}`);
  return `<g class="f" style="animation:${name} ${period}ms ${at}ms infinite">${inner}</g>`;
}

// His idle loop: legs swinging out of phase, one blink. 43 drawings = two full swings, so it joins up.
const LOOP_N = 43;
function sittingLoop(x: number, y: number, look: P, seed0: number, wrap = (f: string) => scaled(x, y, f)): string[] {
  const out: string[] = [];
  for (let i = 0; i < LOOP_N; i++) {
    setSeed(seed0 + i * 7919);
    const swing = (i / LOOP_N) * Math.PI * 4; // two full swings across the loop
    const j = sitPose(swing, 0);
    const blinkT = i === 24 ? 50 : 1000; // draw() blinks when t % 4200 < 120
    out.push(wrap(figureSvg(draw({ x, y, face: 1, j, look, t: blinkT, pencil: false }))));
  }
  return out;
}

// ---------- Direction 1: the header ----------
export function renderHeader(theme: Theme, name: string): string {
  const c = COLORS[theme];
  const W = 830, H = 100, lineY = 76, sx = 742;
  const kf = new Map<string, string>();
  const clipId = "above";
  // the story, in ms (screenplay beats 1 to 6)
  const beats: { name: string; ms: number }[] = [
    { name: "still", ms: 600 }, { name: "hands", ms: 1000 }, { name: "peek", ms: 900 },
    { name: "pullout", ms: 1100 }, { name: "stand", ms: 450 }, { name: "look", ms: 800 }, { name: "sit", ms: 650 },
  ];
  const total = beats.reduce((a, b) => a + b.ms, 0);
  // hanging from the line: at README size his hands must clearly hook over it, so they sit higher
  // than on the site (hand 2.4 above the line, not 0.3)
  const grip = (j: J): J => ({ ...j, hand: [1.2, -2.4], elbow: [1.9, 3.2] });
  const frames: string[] = [];
  let look: P = [40, -6];
  for (let t = 0, i = 0; t < total; t += DT, i++) {
    let acc = 0, ph = beats[beats.length - 1].name, k = 1;
    for (const b of beats) { if (t < acc + b.ms) { ph = b.name; k = (t - acc) / b.ms; break; } acc += b.ms; }
    const swing = t;
    let y = lineY, j: J = standPose(0, false, 0), buried = false, target: P = [40, -6];
    switch (ph) {
      case "still": y = lineY + 45; j = hangPose(swing, 0); buried = true; break;
      case "hands": y = lineY + lerp(45, 0, ease(k)); j = grip(hangPose(swing, 0.4)); buried = true; target = [0, -20]; break;
      case "peek": y = lineY - lerp(0, 3, ease(Math.min(1, k * 2))) + Math.sin(k * Math.PI * 4) * 0.6 * (1 - k); j = grip(hangPose(swing, 1)); buried = true; target = [0, -20]; break;
      case "pullout": y = lineY - 3 * (1 - ease(k)); j = mix([[grip(hangPose(swing, 0.4)), 1 - ease(k)], [crouchPose(), ease(k)]]); buried = k < 0.98; break;
      case "stand": j = mix([[crouchPose(), 1 - ease(k)], [standPose(0, false, 0), ease(k)]]); break;
      case "look": j = standPose(0, false, 0); target = k < 0.5 ? [-200, -4] : [0, 30]; break; // at your name, then at the reader
      case "sit": j = mix([[standPose(0, false, 0), 1 - ease(k)], [sitPose(0, 0), ease(k)]]); target = [0, 30]; break;
    }
    const g = 1 - Math.exp(-DT / 160);
    look = [look[0] + (target[0] - look[0]) * g, look[1] + (target[1] - look[1]) * g];
    setSeed((i % 997) * 7919 + 101);
    const body = scaled(sx, lineY, figureSvg(draw({ x: sx, y, face: 1, j, look, t: 1000, pencil: false })));
    if (ph === "still") continue; // nothing to draw yet: he's under the line
    frames.push(once(t, buried ? `<g clip-path="url(#${clipId})">${body}</g>` : body));
  }
  const loopAt = total;
  const loop = sittingLoop(sx, lineY, [0, 30], 4242).map((f, i) => every(loopAt + i * DT, LOOP_N * DT, f, kf));
  const still = `<g class="st">${sittingLoop(sx, lineY, [0, 30], 4242)[0]}</g>`; // reduced motion
  return svgDoc(W, H, c, kf, `
<defs><clipPath id="${clipId}"><rect x="0" y="0" width="${W}" height="${lineY}"/></clipPath></defs>
<text class="name" x="0" y="${lineY - 12}">${esc(name)}</text>
${frames.join("\n")}
${loop.join("\n")}
${still}
<line x1="0" y1="${lineY + 0.5}" x2="${W}" y2="${lineY + 0.5}" stroke="${c.rule}" stroke-width="1"/>`,
  `${name}. A small pencil figure climbs out of the line and sits on it.`);
}

// ---------- Direction 3: the footer ----------
// The whole scene is drawn in the site's units and scaled up once, about the left end of the line,
// so the rope stays attached to his hand and to the bot.
export const COUNT = "__COUNT__";
export function renderFooter(theme: Theme, sampleCount = "1,234 visits"): string {
  const c = COLORS[theme];
  const W = 830, H = 104, lineY = 84;
  const w = W / SCALE; // scene width in site units
  const fs = 14 / SCALE; // the count is 14px once scaled
  const textW = sampleCount.length * 7.6 / SCALE; // 14px system sans, tabular digits
  const G: FootGeo = { W: w, lineY, slotL: w - textW, slotMid: w - textW / 2, textW, baseline: lineY - 8 / SCALE };
  const P_ = footerPhases(G, "seated");
  const chase = Math.ceil(phasesTotal(P_) / DT) * DT; // whole drawings, whole milliseconds
  const REST = 30000, LEAD = 2000; // still for 2s, the chase, then 30s of quiet, and again
  const cycle = LEAD + chase + REST;
  const kf = new Map<string, string>();
  const text = (x: number, y: number, anchor: string) =>
    `<text class="n" style="font-size:${fs.toFixed(2)}px" x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${anchor}">${COUNT}</text>`;
  const carried = (p: P) => text(Math.max(textW / 2, Math.min(w - textW / 2, p[0])), p[1], "middle");
  const resting = text(w, G.baseline, "end");
  const sx = G.slotL - 26;
  const scene = (inner: string) => `<g transform="translate(0 ${lineY}) scale(${SCALE}) translate(0 ${-lineY})">${inner}</g>`;

  const frames: string[] = [];
  let look: P = [40, -6], i = 0;
  for (let t = 0; t < chase; t += DT, i++) {
    const sc = footerScene(t, t, G, P_, true);
    const target: P = sc.gaze ?? [40, -6];
    const g = 1 - Math.exp(-DT / 160);
    look = [look[0] + (target[0] * (sc.fig?.face ?? 1) - look[0]) * g, look[1] + (target[1] - look[1]) * g];
    setSeed((i % 997) * 7919 + 101);
    let inner = "";
    if (sc.hz) {
      const h = horse(sc.hz.x, lineY, sc.hz.face, sc.hz.phase, sc.hz.gallop, t);
      inner += path(h.hLegs, "hs") + path(h.hBody, "hf") + path(h.hNeck, "hf") + path(h.hDetail, "hs");
    }
    if (sc.bz) {
      const b = bot(sc.bz.x, sc.bz.y, sc.bz.face, sc.bz.run, sc.bz.carry, t, sc.bz.sulk);
      const bs = path(b.bLines, "bl") + path(b.bShell, "b") + path(b.bBulb, "b") + path(b.bEyes, "be");
      inner += sc.bz.buried ? `<g clip-path="url(#fa)">${bs}</g>` : bs;
    }
    inner += path(sc.rope, "rp") + path(sc.lasso, "rp");
    if (sc.fig) {
      let jj = sc.fig.j;
      if (sc.fig.hand) {
        const sh = jj.shoulder, lx = (sc.fig.hand[0] - sc.fig.x) * sc.fig.face, ly = sc.fig.hand[1] - sc.fig.y;
        jj = { ...jj, hand: [lx, ly], elbow: [(sh[0] + lx) / 2 + 1.5, (sh[1] + ly) / 2 + 1] };
      }
      inner += figureSvg(draw({ x: sc.fig.x, y: sc.fig.y, face: sc.fig.face, j: jj, look, t: 1000, pencil: false }));
    }
    if (sc.real) inner += resting;
    else if (sc.countAt) inner += carried(sc.countAt);
    frames.push(every(LEAD + t, cycle, scene(inner), kf));
  }
  // the quiet part of the cycle: he sits beside the count, legs swinging (before and after the chase)
  const restStart = LEAD + chase;
  const pc = (a: number) => ((a / cycle) * 100).toFixed(4);
  kf.set("rest", `@keyframes rest{0%{opacity:1}${pc(LEAD)}%{opacity:0}${pc(restStart)}%{opacity:1}100%{opacity:1}}`);
  const sitting = sittingLoop(sx, lineY, [40, -6], 777, (f) => scene(f + resting));
  const loop = sitting.map((f, n) => every(n * DT, LOOP_N * DT, f, kf));
  return svgDoc(W, H, c, kf, `
<defs><clipPath id="fa"><rect x="-10" y="-200" width="${w + 20}" height="${lineY + 200}"/></clipPath></defs>
<g class="grp" style="animation:rest ${cycle}ms step-end infinite">${loop.join("\n")}</g>
${frames.join("\n")}
<g class="st">${sitting[0]}</g>
<line x1="0" y1="${lineY + 0.5}" x2="${W}" y2="${lineY + 0.5}" stroke="${c.rule}" stroke-width="1"/>`,
  `${COUNT}. A pencil cowboy chases a small orange bot that stole the visit count, lassos it and puts the count back.`);
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
function svgDoc(W: number, H: number, c: (typeof COLORS)[Theme], kf: Map<string, string>, body: string, title: string) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(title)}">
<title>${esc(title)}</title>
<style>${style(c)}
${[...kf.values()].join("\n")}</style>${body}
</svg>
`;
}
