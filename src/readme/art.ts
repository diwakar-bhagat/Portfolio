// The GitHub profile README, as art (no text): two animated SVGs drawn ahead of time.
//
// 1. The chai scene (renderScene). The line figure sits on the line sipping chai. A panda climbs
//    out of the line, sniffs, winds up and grabs the cup; a tug of war; then they sit together
//    and pass the chai back and forth for ever. Behind them a faint pencil Delhi skyline drifts,
//    with a kite and two birds.
// 2. The garden (renderGarden). The real GitHub contribution grid as a soil bed. The panda walks
//    the top edge with a watering can; each column sprouts as it passes (busier days grow taller,
//    the busiest flower); then it falls asleep at the end of the row.
//
// Character animation follows animation-vocabulary: anticipation (the crouch before the grab),
// squash and stretch (the landing), follow-through (the cup settling after the tug).
// Frames are drawn "on twos" (12 a second) like the site; CSS shows one frame at a time.
import { type J, type P, draw, ease, lerp, mix, scribble, loop, setSeed, sitPose } from "../components/line-figure/HeaderStory";
import { ellipse } from "../components/line-figure/footerScene";
import { cup, mixPanda, panda, pHang, pSit, pStand, pWalk, type PandaPose } from "./panda";

export type Theme = "light" | "dark";
const C: Record<Theme, Record<string, string>> = {
  light: { ink: "#4a494a", paper: "#ffffff", sky: "#c9cdd2", skyFar: "#dde1e5", rule: "#d1d9e0", leaf: "#5f8f4e", bloom: "#d97757", soil: "#e3ddd3", water: "#7aa7c7", kite: "#d97757" },
  dark: { ink: "#b4b4ae", paper: "#0d1117", sky: "#3a4049", skyFar: "#2a2f37", rule: "#3d444d", leaf: "#7fae6c", bloom: "#e08a6a", soil: "#2c2a27", water: "#6f9fc4", kite: "#e08a6a" },
};
const DT = 83;
const S = 1.5; // the README draws the scene 1.5x the site's size

// ---------- shared SVG plumbing ----------
const r1 = (d: string) => d.replace(/-?\d+\.\d+/g, (n) => (Math.round(parseFloat(n) * 10) / 10).toString());
const pth = (d: string, cls: string) => (d ? `<path class="${cls}" d="${r1(d)}"/>` : "");
const once = (at: number, inner: string) => `<g class="f" style="animation:show ${DT}ms ${Math.round(at)}ms">${inner}</g>`;
function every(at: number, period: number, inner: string, kf: Map<string, string>) {
  period = Math.round(period); at = Math.round(at);
  const name = `c${period}`;
  if (!kf.has(name)) kf.set(name, `@keyframes ${name}{0%{visibility:visible}${((DT / period) * 100).toFixed(4)}%{visibility:hidden}100%{visibility:hidden}}`);
  return `<g class="f" style="animation:${name} ${period}ms ${at}ms infinite">${inner}</g>`;
}
function css(c: Record<string, string>) {
  return `path{fill:none;stroke-linecap:round;stroke-linejoin:round}
.l{stroke:${c.ink};stroke-width:3.3}.i{stroke:${c.paper};stroke-width:1.5}.t{stroke:${c.ink};stroke-width:6.4}.ti{stroke:${c.paper};stroke-width:4.4}
.h{stroke:${c.ink};stroke-width:1.1;fill:${c.paper}}.hr{stroke:${c.ink};stroke-width:1.6}.e{stroke:${c.ink};stroke-width:1.1}
.pl{stroke:${c.ink};stroke-width:3.4}.pe{stroke:${c.ink};stroke-width:.9;fill:${c.ink}}.pb{stroke:${c.ink};stroke-width:1.05;fill:${c.paper}}
.pp{stroke:${c.ink};stroke-width:.8;fill:${c.ink}}.py{stroke:${c.paper};stroke-width:.7;fill:${c.paper}}.pm{stroke:${c.ink};stroke-width:.6}
.cu{stroke:${c.ink};stroke-width:.9;fill:${c.paper}}.cs{stroke:${c.ink};stroke-width:.5;opacity:.55}
.sk{stroke:${c.sky};stroke-width:1}.sf{stroke:${c.skyFar};stroke-width:1}.kt{stroke:${c.ink};stroke-width:.8;fill:${c.kite}}.ks{stroke:${c.sky};stroke-width:.6}
.soil{stroke:${c.soil};stroke-width:1.2}.lf{stroke:${c.leaf};stroke-width:1.6}.lff{stroke:${c.leaf};stroke-width:1;fill:${c.leaf};fill-opacity:.55}
.bl{stroke:${c.ink};stroke-width:.6;fill:${c.bloom}}.wt{stroke:${c.water};stroke-width:1.1}.can{stroke:${c.ink};stroke-width:.9;fill:${c.paper}}
.f{visibility:hidden}.st{visibility:hidden}
@keyframes show{0%,100%{visibility:visible}}
@keyframes drift{from{transform:translateX(0)}to{transform:translateX(-14px)}}
@keyframes drift2{from{transform:translateX(0)}to{transform:translateX(-30px)}}
@keyframes bob{from{transform:rotate(-7deg)}to{transform:rotate(6deg)}}
@keyframes fly{from{transform:translateX(-80px)}to{transform:translateX(900px)}}
@keyframes grow{0%{transform:scale(0)}70%{transform:scale(1.15)}100%{transform:scale(1)}}
@media (prefers-reduced-motion:reduce){.f,.mv{animation:none!important}.f{visibility:hidden!important}.st{visibility:visible}.gr{animation:none!important;transform:none!important}.walk{display:none}}`;
}
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
function doc(W: number, H: number, c: Record<string, string>, kf: Map<string, string>, body: string, label: string) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(label)}">
<title>${esc(label)}</title>
<style>${css(c)}
${[...kf.values()].join("\n")}</style>${body}
</svg>
`;
}

// ---------- drawing pieces ----------
function figureSvg(f: ReturnType<typeof draw>) {
  return pth(f.farLeg, "l") + pth(f.farLeg, "i") + pth(f.farShoe, "l") + pth(f.farShoe, "i") + pth(f.torso, "t") + pth(f.torso, "ti") +
    pth(f.nearLeg, "l") + pth(f.nearLeg, "i") + pth(f.nearShoe, "l") + pth(f.nearShoe, "i") + pth(f.arm, "l") + pth(f.arm, "i") +
    pth(f.head, "h") + pth(f.hair, "hr") + pth(f.eyeA, "e") + pth(f.eyeB, "e");
}
function pandaSvg(x: number, y: number, face: number, p: PandaPose) {
  const d = panda(x, y, face, p);
  return pth(d.limbsBack, "pl") + pth(d.ears, "pe") + pth(d.body, "pb") + pth(d.limbsFront, "pl") + pth(d.head, "pb") +
    pth(d.patches, "pp") + pth(d.eyes, p.eyes === "open" ? "py" : "pm") + pth(d.nose, "pe") + pth(d.mouth, "pm");
}
function cupSvg(p: P, t: number, steam = 1) {
  const d = cup(p, t, steam);
  return pth(d.steam, "cs") + pth(d.handle, "cu") + pth(d.cup, "cu");
}
/** The figure sitting, its hand moved to `hand` (local, facing right). */
function figWithHand(j: J, hand: P): J {
  const sh = j.shoulder;
  return { ...j, hand, elbow: [(sh[0] + hand[0]) / 2 + 1.6, (sh[1] + hand[1]) / 2 + 1.4] };
}
const scene = (lineY: number, inner: string) => `<g transform="translate(0 ${lineY}) scale(${S}) translate(0 ${-lineY})">${inner}</g>`;

// ---------- the skyline: faint pencil, static, drifting slowly for depth ----------
function skyline(W: number, lineY: number): { far: string; near: string } {
  setSeed(9001);
  const b = (pts: P[], amp = 0.25) => scribble(pts, amp, 2);
  const far: string[] = [], near: string[] = [];
  // far: a row of apartment blocks and water tanks on stilts, like any Delhi rooftop view
  let x = -10;
  while (x < W + 40) {
    const w = 28 + ((x * 7) % 23), h = 18 + ((x * 13) % 26);
    far.push(b([[x, lineY], [x, lineY - h], [x + w, lineY - h], [x + w, lineY]]));
    if ((x | 0) % 3 === 0) { // a water tank on legs
      const tx = x + w * 0.6, ty = lineY - h;
      far.push(b([[tx - 3, ty], [tx - 3, ty - 4]]) + b([[tx + 3, ty], [tx + 3, ty - 4]]) + scribble(ellipse([tx, ty - 6.5], 4, 2.6, 10), 0.2, 1));
    }
    x += w + 6;
  }
  // near: India Gate, Qutub Minar, trees
  const gx = 120, gy = lineY; // India Gate: an arch with a stepped top
  near.push(b([[gx - 22, gy], [gx - 22, gy - 44], [gx + 22, gy - 44], [gx + 22, gy]]) + b([[gx - 9, gy], [gx - 9, gy - 26]]) +
    scribble(ellipse([gx, gy - 26], 9, 7, 12).filter((_, i) => i <= 6), 0.2, 2) + b([[gx + 9, gy - 26], [gx + 9, gy]]) +
    b([[gx - 25, gy - 44], [gx + 25, gy - 44], [gx + 18, gy - 50], [gx - 18, gy - 50], [gx - 25, gy - 44]]) + b([[gx - 10, gy - 50], [gx - 8, gy - 56], [gx + 8, gy - 56], [gx + 10, gy - 50]]));
  const qx = 330; // Qutub Minar: a tapering tower with balconies
  near.push(b([[qx - 9, lineY], [qx - 3, lineY - 82], [qx + 3, lineY - 82], [qx + 9, lineY]]));
  for (const k of [0.25, 0.48, 0.68, 0.86]) { const yy = lineY - 82 * k, half = lerp(9, 3, k) + 2; near.push(b([[qx - half, yy], [qx + half, yy]], 0.15)); }
  for (const tx of [40, 210, 262, 420, 470, 560, 610]) { // trees: a trunk and a scribbled crown
    near.push(b([[tx, lineY], [tx, lineY - 9]]) + scribble(ellipse([tx, lineY - 15], 6 + (tx % 3), 5.5, 12), 0.6, 1));
  }
  return { far: far.map((d) => pth(d, "sf")).join(""), near: near.map((d) => pth(d, "sk")).join("") };
}

// ---------- 1. the chai scene ----------
export function renderScene(theme: Theme): string {
  const c = C[theme], kf = new Map<string, string>();
  const W = 830, H = 150, lineY = 124;
  const fx = 470, px0 = 520, pxSit = 487; // the figure's seat, where the panda climbs out, where it sits
  const sipHand: P = [5.6, -16.2], restHand: P = [7.5, -3.4], pandaSip: P = [5.2, -14.6];
  // beats (ms): sip, panda climbs out, sniffs, winds up and waddles over, grabs, tug, sits
  const beats = [
    ["sip", 1700], ["paws", 900], ["peek", 800], ["climb", 900], ["sniff", 900], ["windup", 350], ["waddle", 1300],
    ["grab", 500], ["tug", 1800], ["settle", 900],
  ] as const;
  const total = beats.reduce((a, b) => a + b[1], 0);
  const frames: string[] = [];
  let i = 0;
  for (let t = 0; t < total; t += DT, i++) {
    let acc = 0, ph: string = "settle", k = 1;
    for (const [n, ms] of beats) { if (t < acc + ms) { ph = n; k = (t - acc) / ms; break; } acc += ms; }
    setSeed((i % 997) * 7919 + 101);
    const swing = (t / 1000) * 3.5;
    let fj: J = sitPose(swing, 0), fHand = restHand, fLook: P = [40, -6];
    let pp: PandaPose | null = null, px = px0, pface = -1, pClip = false, cupAt: P | null = null, steam = 1;
    const figHandAbs = (h: P): P => [fx + h[0], lineY + h[1]];
    switch (ph) {
      case "sip": { const s = Math.sin(Math.min(1, k * 1.15) * Math.PI); fHand = [lerp(restHand[0], sipHand[0], s), lerp(restHand[1], sipHand[1], s)]; fLook = [30, -2]; break; }
      case "paws": pp = pHang(lerp(14, 6, ease(k))); pClip = true; fLook = [30, -4]; break;
      case "peek": pp = pHang(lerp(6, -1, ease(k)) + Math.sin(k * Math.PI * 4) * 0.5 * (1 - k)); pp.look = -1; pClip = true; break;
      case "climb": { // hauls itself out and lands: squash on the landing
        const up = ease(k); pp = mixPanda(pHang(-1), pStand(), up); pClip = k < 0.7;
        pp.squash = k > 0.75 ? lerp(0.8, 1, (k - 0.75) / 0.25) : lerp(1, 1.08, up); break;
      }
      case "sniff": { pp = pStand(); pp.head = [pp.head[0] + Math.sin(k * Math.PI * 6) * 0.5, pp.head[1] + Math.sin(k * Math.PI * 3) * 0.4]; pp.look = -1;
        const s = Math.sin(Math.min(1, k * 1.2) * Math.PI); fHand = [lerp(restHand[0], sipHand[0], s * 0.9), lerp(restHand[1], sipHand[1], s * 0.9)]; break; }
      case "windup": { pp = pStand(); pp.squash = lerp(1, 0.86, ease(k)); pp.body = [pp.body[0] + 0.8 * k, pp.body[1]]; pp.look = -1; break; } // anticipation: a crouch away from the cup
      case "waddle": { px = lerp(px0, pxSit + 4, ease(k)); pp = pWalk((px0 - px) * 0.55); pp.look = -1; fLook = [px - fx, -6]; break; }
      case "grab": { px = pxSit + 4; pp = pStand(); const reach = ease(k); pp.hands = [pp.hands[0], [lerp(6.4, 9.5, reach), lerp(-5.6, -6.5, reach)]];
        cupAt = [lerp(figHandAbs(restHand)[0], px - 9.5, reach * 0.5), lerp(figHandAbs(restHand)[1], lineY - 6.5, reach * 0.5)];
        fHand = [cupAt[0] - fx, cupAt[1] - lineY]; fLook = [px - fx, -8]; break; }
      case "tug": { // the cup jerks between them, each jerk smaller (follow-through), steam puffing
        px = pxSit + 4; pp = pStand(); const amp = 4.5 * (1 - ease(k)), j = Math.sin(k * Math.PI * 7) * amp;
        const mid: P = [(fx + restHand[0] + px - 9.5) / 2 + j, lineY - 5 - Math.abs(j) * 0.2];
        cupAt = mid; pp.hands = [pp.hands[0], [px - mid[0] - 1.5, mid[1] - lineY - 1.5]]; // local (facing left): x mirrored
        pp.body = [pp.body[0] + j * 0.18, pp.body[1]]; pp.head = [pp.head[0] + j * 0.25, pp.head[1]];
        fHand = [mid[0] - fx - 1.5, mid[1] - lineY - 1.2]; fj = sitPose(swing, 0); fj = { ...fj, head: [fj.head[0] - j * 0.2, fj.head[1]] };
        fLook = [px - fx, -6]; steam = 1.4; pp.eyes = k > 0.7 ? "happy" : "open"; break; }
      case "settle": { px = lerp(pxSit + 4, pxSit, ease(k)); pp = mixPanda(pStand(), pSit(swing), ease(k)); pp.eyes = "happy";
        cupAt = [lerp((fx + restHand[0] + pxSit - 5.5) / 2, pxSit - pandaSip[0], ease(k)), lerp(lineY - 5, lineY + pandaSip[1] + 2, ease(k))];
        pp.hands = [pp.hands[0], [px - cupAt[0] - 1, cupAt[1] - lineY - 1.5]]; fHand = restHand; fLook = [px - fx, -4]; break; }
    }
    if (!cupAt) cupAt = figHandAbs([fHand[0] - 0.5, fHand[1] + 1.6]);
    let inner = "";
    const fig = figureSvg(draw({ x: fx, y: lineY, face: 1, j: figWithHand(fj, fHand), look: fLook, t: 1000 + t, pencil: false }));
    inner += fig;
    if (pp) { const ps = pandaSvg(px, lineY, pface, pp); inner += pClip ? `<g clip-path="url(#above)">${ps}</g>` : ps; }
    inner += cupSvg(cupAt, t, steam);
    frames.push(once(t, scene(lineY, inner)));
  }
  // the loop: both sitting, passing the chai. 48 drawings (4s): panda sips, hands it over, he sips, hands it back
  const N = 48, loopFrames: string[] = [];
  for (let n = 0; n < N; n++) {
    setSeed(31337 + n * 7919);
    const t = n * DT, u = n / N, swing = u * Math.PI * 4;
    const fj = sitPose(swing, 0), pp = pSit(swing + 1.3);
    pp.eyes = n === 30 ? "shut" : "happy";
    // where the cup is: at the panda's mouth, passing, at his mouth, passing back
    const pMouth: P = [pxSit - pandaSip[0], lineY + pandaSip[1] + 2], fMouth: P = [fx + sipHand[0] - 0.5, lineY + sipHand[1] + 1.6];
    const between: P = [(fx + pxSit) / 2 + 2, lineY - 6];
    const seg = (a: P, b: P, s: number): P => [lerp(a[0], b[0], ease(s)), lerp(a[1], b[1], ease(s)) - Math.sin(s * Math.PI) * 2];
    let cupAt: P;
    if (u < 0.38) cupAt = pMouth;
    else if (u < 0.5) cupAt = seg(pMouth, between, (u - 0.38) / 0.12);
    else if (u < 0.56) cupAt = seg(between, fMouth, (u - 0.5) / 0.06);
    else if (u < 0.86) cupAt = fMouth;
    else cupAt = seg(fMouth, pMouth, (u - 0.86) / 0.14);
    const fHand: P = u >= 0.5 && u < 0.9 ? [cupAt[0] - fx + 0.5, cupAt[1] - lineY - 1.6] : restHand;
    const holdsP = u < 0.5 || u >= 0.86;
    pp.hands = [pp.hands[0], holdsP ? [pxSit - cupAt[0] - 1, cupAt[1] - lineY - 1.5] : pp.hands[1]];
    const blink = n === 14 ? 50 : 1000;
    const inner = figureSvg(draw({ x: fx, y: lineY, face: 1, j: figWithHand(fj, fHand), look: [pxSit - fx, -4], t: blink, pencil: false })) +
      pandaSvg(pxSit, lineY, -1, pp) + cupSvg(cupAt, t + 20000);
    loopFrames.push(scene(lineY, inner));
  }
  const loop = loopFrames.map((f, n) => every(total + n * DT, N * DT, f, kf));
  const sky = skyline(W, lineY);
  setSeed(4242);
  const kite = `<g class="mv" style="transform-origin:690px 30px;animation:bob 2.8s ease-in-out infinite alternate">` +
    pth(scribble([[690, 22], [698, 31], [690, 42], [682, 31], [690, 22]], 0.2, 2), "kt") + pth(scribble([[690, 42], [688, 50], [692, 56], [689, 62]], 0.3, 2), "ks") + `</g>` +
    pth(scribble([[690, 42], [650, 80], [600, lineY - 8]], 0.4, 3), "ks");
  const birds = (y: number, d: number, dur: number) => `<g class="mv" style="animation:fly ${dur}s linear ${d}s infinite">` +
    pth(scribble([[0, y], [4, y - 3], [8, y]], 0.15, 2) + scribble([[14, y + 6], [17.5, y + 3.5], [21, y + 6]], 0.15, 2), "sk") + `</g>`;
  return doc(W, H, c, kf, `
<defs><clipPath id="above"><rect x="-50" y="-300" width="${W + 100}" height="${lineY + 300}"/></clipPath></defs>
<g class="mv" style="animation:drift 26s ease-in-out infinite alternate">${sky.far}</g>
<g class="mv" style="animation:drift2 26s ease-in-out infinite alternate">${sky.near}</g>
${kite}${birds(36, 2, 24)}
<line x1="0" y1="${lineY + 0.5}" x2="${W}" y2="${lineY + 0.5}" stroke="${c.rule}" stroke-width="1"/>
${frames.join("\n")}
${loop.join("\n")}
<g class="st">${loopFrames[4]}</g>`,
  "A pencil-drawn man sips chai on a line. A panda climbs out of the line, steals his cup, they tug over it, then sit together sharing it. A Delhi skyline drifts behind them.");
}

// ---------- 2. the garden ----------
export type Day = { date: string; level: number };
export function renderGarden(theme: Theme, days: Day[]): string {
  const c = C[theme], kf = new Map<string, string>();
  const W = 830, cols = Math.ceil(days.length / 7), cell = 12, gap = 3;
  const gridW = cols * (cell + gap) - gap, x0 = Math.round((W - gridW) / 2);
  const walkY = 44, y0 = walkY + 10, H = y0 + 7 * (cell + gap) + 8;
  setSeed(777);
  // soil beds and plants
  const SPEED = 60; // px a second, his walk
  const startX = x0 - 30, walkMs0 = 700;
  const colX = (col: number) => x0 + col * (cell + gap) + cell / 2;
  const atCol = (col: number) => walkMs0 + ((colX(col) - startX) / SPEED) * 1000; // when he passes it
  let soil = "", plants = "";
  days.forEach((d, idx) => {
    const col = Math.floor(idx / 7), row = idx % 7;
    const x = x0 + col * (cell + gap), y = y0 + row * (cell + gap), cx = x + cell / 2, base = y + cell - 1.5;
    soil += scribble([[x + 1, y + 1], [x + cell - 1, y + 1], [x + cell - 1, y + cell - 1], [x + 1, y + cell - 1], [x + 1, y + 1]], 0.25, 2);
    if (d.level <= 0) return;
    const hgt = [0, 4, 6.5, 8, 9][d.level];
    let p = pth(scribble([[cx, base], [cx + 0.4, base - hgt * 0.5], [cx - 0.2, base - hgt]], 0.15, 2), "lf");
    const leaf = (side: number, at: number, size: number) => {
      const lx = cx + side * size, ly = base - at;
      return pth(scribble([[cx, ly + 0.6], [cx + side * size * 0.6, ly - size * 0.45], [lx, ly - 0.2], [cx + side * size * 0.4, ly + 0.8], [cx, ly + 0.6]], 0.08, 1), "lff");
    };
    p += leaf(-1, hgt * 0.45, 2.4 + d.level * 0.3) + leaf(1, hgt * 0.7, 2.2 + d.level * 0.3);
    if (d.level === 3) p += pth(loop([cx - 0.2, base - hgt - 1], 1.3, 0.08), "bl");
    if (d.level === 4) { for (let a = 0; a < 5; a++) { const an = (a / 5) * Math.PI * 2; p += pth(loop([cx - 0.2 + Math.cos(an) * 1.7, base - hgt - 1.6 + Math.sin(an) * 1.7], 1.15, 0.06), "bl"); }
      p += pth(loop([cx - 0.2, base - hgt - 1.6], 0.7, 0.04), "pe"); }
    const delay = Math.round(atCol(col) + (6 - row) * 45 + 150);
    plants += `<g class="gr" style="transform-origin:${cx}px ${base}px;transform:scale(0);animation:grow 520ms cubic-bezier(.34,1.56,.64,1) ${delay}ms forwards">${p}</g>`;
  });
  // the walk: a waddle cycle that moves along the top edge, watering can pouring
  const endX = x0 + gridW - 40, walkMs = ((endX - startX) / SPEED) * 1000; // he stops before the edge
  const cycle: string[] = [];
  for (let n = 0; n < 8; n++) {
    setSeed(500 + n * 7919);
    const pp = pWalk((n / 8) * Math.PI * 2);
    pp.hands = [pp.hands[0], [8.5, -9.5]]; pp.eyes = "happy";
    const canP: P = [0 + 8.5, walkY - 9.5]; // in the walker's local frame (x relative), drawn below
    const can = scribble([[canP[0] - 2, canP[1] - 0.5], [canP[0] + 3.5, canP[1] - 0.5], [canP[0] + 3.5, canP[1] + 4.5], [canP[0] - 2, canP[1] + 4.5], [canP[0] - 2, canP[1] - 0.5]], 0.08, 2) +
      scribble([[canP[0] + 3.5, canP[1] + 1], [canP[0] + 8, canP[1] + 3.2]], 0.08, 2);
    const drops = [0, 1, 2].map((q) => { const f = ((n / 8) + q / 3) % 1; const dx = canP[0] + 8.4 + f * 1.2, dy = canP[1] + 3.6 + f * 9; return scribble([[dx, dy], [dx + 0.3, dy + 1.6]], 0.04, 1); }).join("");
    cycle.push(scene(walkY, pandaSvg(0, walkY, 1, pp) + pth(can, "can") + pth(drops, "wt")));
  }
  const walkFrames = cycle.map((f, n) => every(walkMs0 + n * DT, 8 * DT, f, kf)).join("");
  kf.set("walk", `@keyframes walk{from{transform:translateX(${startX}px)}to{transform:translateX(${endX.toFixed(1)}px)}}`);
  kf.set("gone", `@keyframes gone{0%,99.9%{visibility:visible}100%{visibility:hidden}}`);
  kf.set("asleep", `@keyframes asleep{0%{visibility:hidden}100%{visibility:visible}}`);
  // asleep at the end: sitting on the edge, breathing, little scribbled curls rising
  const sleepX = endX + 14, sleepFrames: string[] = [];
  for (let n = 0; n < 24; n++) {
    setSeed(900 + n * 7919);
    const pp = pSit(0.4); pp.eyes = "shut"; const br = Math.sin((n / 24) * Math.PI * 2);
    pp.body = [pp.body[0], pp.body[1] - br * 0.35]; pp.head = [pp.head[0] + 0.6, pp.head[1] + 1.4 - br * 0.3]; // head nodding forward
    const z = (k: number, s: number) => { const f = ((n / 24) + k) % 1, zx = sleepX + 4 + f * 5 + Math.sin(f * 6) * 1, zy = walkY - 26 - f * 14;
      return scribble([[zx, zy], [zx + s, zy], [zx, zy + s], [zx + s, zy + s]], 0.05, 1); };
    const own = `<g transform="translate(${sleepX} ${walkY}) scale(${S}) translate(${-sleepX} ${-walkY})">${pandaSvg(sleepX, walkY, -1, pp)}</g>`;
    sleepFrames.push(own + pth(z(0, 2.2) + z(0.5, 3), "cs"));
  }
  const asleepAt = Math.round(walkMs0 + walkMs);
  const sleep = sleepFrames.map((f, n) => every(asleepAt + n * DT, 24 * DT, f, kf)).join("");
  return doc(W, H, c, kf, `
<line x1="${x0 - 30}" y1="${walkY + 0.5}" x2="${x0 + gridW + 40}" y2="${walkY + 0.5}" stroke="${c.rule}" stroke-width="1"/>
${pth(soil, "soil")}
${plants}
<g class="walk" style="animation:walk ${Math.round(walkMs)}ms linear ${walkMs0}ms both,gone ${Math.round(walkMs0 + walkMs)}ms step-end forwards">${walkFrames}</g>
<g style="visibility:hidden;animation:asleep 1ms ${asleepAt}ms forwards">${sleep}</g>
<g class="st">${sleepFrames[0]}</g>`,
  `A panda waters a garden grown from ${days.filter((d) => d.level > 0).length} days of GitHub contributions, then falls asleep.`);
}
