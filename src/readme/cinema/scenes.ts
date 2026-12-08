// The four scenes of 鉛筆劇場 (Pencil Theatre), as written in drafts/readme-cinema.md.
// Each beat follows the screenplay: anticipation before the lead action, an impact frame, then
// follow-through. Times are in ms; positions in scene units (the site's px) unless marked panel px.
import { type J, type P, crouchPose, ease, mix, setSeed, standPose } from "../../components/line-figure/HeaderStory";
import { pStand, pHang, mixPanda } from "../panda";
import {
  type Lang, type Theme, PAL, tr, r1, armour, botSvg, bubble, burst, cinema, cloak, coat, ellipse, flash, gun, hat, headband, hero, inset, ironMask, katana,
  lerp, loop, pandaSvg, poncho, pth, ropeGear, scabbard, scribble, sfx, streaks, toPanel, topknot, tumbleweed,
} from "./kit";
import { cup as cupParts } from "../panda";

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const seg = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const on = (t: number, a: number, b: number) => t >= a && t < b;
const bigBot = (x: number, y: number, face: number, run: number, carry: boolean, t: number, sulk = 0, k = 1.45) =>
  `<g transform="translate(${x} ${y}) scale(${k}) translate(${-x} ${-y})">${botSvg(x, y, face, run, carry, t, sulk)}</g>`;
function cupSvg(p: P, t: number, steam = 1) {
  const d = cupParts(p, t, steam);
  return pth(d.steam, "kt") + pth(d.handle, "kf") + pth(d.cup, "kf");
}
const petal = (c: P, a: number) => pth(scribble([[c[0], c[1]], [c[0] + Math.cos(a) * 1.6 - Math.sin(a) * 0.8, c[1] + Math.sin(a) * 1.6 + Math.cos(a) * 0.8], [c[0] + Math.cos(a) * 2.4, c[1] + Math.sin(a) * 2.4], [c[0] + Math.cos(a) * 1.6 + Math.sin(a) * 0.8, c[1] + Math.sin(a) * 1.6 - Math.cos(a) * 0.8], [c[0], c[1]]], 0.05, 1), "pt");
/** Falling petals in front, CSS only (panel px). */
function petalsCss(W: number, n: number): string {
  let s = "";
  for (let i = 0; i < n; i++) {
    const x = 40 + ((i * 97) % (W - 40)), dur = 7 + (i % 5) * 1.3, d = -((i * 1.7) % dur);
    s += `<g class="mv" style="animation:fall ${dur.toFixed(1)}s linear ${d.toFixed(1)}s infinite"><g transform="translate(${x} 0)">${petal([0, 0], i)}</g></g>`;
  }
  return s;
}
/** The lean-back pose: bent nearly flat, knees forward; the arm wheels with `a`. */
function leanPose(a: number): J {
  const hip: P = [0.5, -11.5], neck: P = [-12, -17.5], shoulder: P = [-10, -16.6];
  const hand: P = [shoulder[0] + Math.cos(a) * 8, shoulder[1] + Math.sin(a) * 8];
  return { hip, neck, head: [-15.2, -20], shoulder, elbow: [(shoulder[0] + hand[0]) / 2 + 1, (shoulder[1] + hand[1]) / 2 - 1], hand,
    k1: [5.4, -6.2], f1: [3.4, 0], k2: [6.2, -5.4], f2: [7.4, 0] };
}

// =========================================================================================
// Scene 1: 荒野の決闘 (Showdown at noon)
// =========================================================================================
export function sceneWestern(theme: Theme, ln: Lang = "ja"): string {
  const W = 830, H = 220, lineY = 190, S = 2.8, CX = 205, px = toPanel(W, lineY, S, CX);
  const hx = 100, bx = 312;
  const P = PAL[theme];
  const town = theme === "dark" ? { sky: "#1d1a16", sun: "#3a3226", wood: "#26221d", woodDark: "#1a1714", glare: "#4a3f2c" } : { sky: "#f7f0e3", sun: "#fff6dc", wood: "#efe4d2", woodDark: "#e2d3bc", glare: "#fffaf0" };
  setSeed(1849);
  const box = (x0: number, y0: number, x1: number, y1: number, fill: string, cls = "so") =>
    `<path d="${r1(scribble([[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]], 0.5, 3))}" style="fill:${fill};stroke-width:1" class="${cls}"/>`;
  const planks = (x0: number, x1: number, y0: number, y1: number, gap = 7) => pth(Array.from({ length: Math.floor((y1 - y0) / gap) }, (_, i) => scribble([[x0 + 2, y0 + (i + 1) * gap], [x1 - 2, y0 + (i + 1) * gap + (i % 2 ? 0.6 : -0.4)]], 0.35, 3)).join(""), "fa");
  const boarded = (x: number, y: number, w: number, h: number) => box(x, y, x + w, y + h, town.woodDark) + pth(scribble([[x - 3, y + 4], [x + w + 3, y + h - 4]], 0.3, 2) + scribble([[x - 3, y + h - 5], [x + w + 3, y + 5]], 0.3, 2), "so");
  // far: the mesa and a small church down the end of the street (its bell rings in the frames)
  const far = pth(scribble([[0, 150], [120, 150], [150, 122], [262, 120], [288, 150], [830, 152]], 0.6, 4), "fa") +
    box(404, 128, 436, 172, town.wood) + `<path d="${r1(scribble([[400, 128], [420, 104], [440, 128]], 0.4, 2))}" class="so" style="fill:${town.woodDark}"/>` + pth(scribble([[420, 104], [420, 94]], 0.2, 1) + scribble([[415, 98], [425, 98]], 0.2, 1), "so") +
    box(412, 150, 428, 172, town.woodDark);
  // left: a general store and a bank, peeling, boarded up
  const left = box(-6, 96, 120, 190, town.wood) + box(-6, 84, 92, 96, town.wood) + planks(-6, 120, 96, 190) + boarded(14, 116, 30, 26) + boarded(64, 116, 30, 26) +
    box(126, 110, 236, 190, town.wood) + box(140, 98, 222, 110, town.wood) + planks(126, 236, 110, 190, 8) + boarded(144, 128, 26, 24) + boarded(190, 128, 26, 24) +
    `<rect x="-6" y="150" width="244" height="6" style="fill:${P.ink};opacity:.12"/>` + pth(scribble([[-6, 150], [238, 150]], 0.3, 4) + [20, 80, 130, 200].map((x) => scribble([[x, 150], [x, 190]], 0.25, 2)).join(""), "so") +
    pth(scribble([[30, 102], [26, 110], [36, 112]], 0.3, 2) + scribble([[170, 160], [176, 170]], 0.3, 1), "fa"); // peeling paint
  // right: the saloon, batwing doors, a false front with a blank board
  const saloon = box(560, 92, 830, 190, town.wood) + box(620, 66, 760, 92, town.wood) + planks(560, 830, 92, 190, 8) +
    box(656, 72, 724, 88, town.woodDark) + box(580, 112, 620, 138, town.woodDark) + box(760, 112, 800, 138, town.woodDark) +
    `<path d="${r1(scribble([[668, 150], [688, 150], [690, 176], [668, 176], [668, 150]], 0.3, 2) + scribble([[692, 150], [712, 150], [712, 176], [690, 176]], 0.3, 2))}" class="so" style="fill:${town.woodDark}"/>` +
    `<rect x="560" y="142" width="270" height="6" style="fill:${P.ink};opacity:.12"/>` + pth(scribble([[556, 142], [830, 142]], 0.3, 4) + [568, 640, 740, 820].map((x) => scribble([[x, 142], [x, 190]], 0.25, 2)).join(""), "so");
  // the rusted sign over the porch, creaking on its chains
  const sign = `<style>@keyframes creak{0%{transform:rotate(-4deg)}50%{transform:rotate(5deg)}100%{transform:rotate(-4deg)}}</style>` +
    `<g class="mv" style="transform-origin:526px 112px;animation:creak 3.4s ease-in-out infinite">${pth(scribble([[514, 112], [514, 124]], 0.1, 1) + scribble([[538, 112], [538, 124]], 0.1, 1), "so")}${box(504, 124, 548, 140, town.woodDark)}${pth(scribble([[510, 132], [520, 130]], 0.2, 1) + scribble([[530, 134], [540, 131]], 0.2, 1), "fa")}</g>` +
    pth(scribble([[500, 112], [560, 112]], 0.2, 3), "so");
  // the ground: cracked dirt, a road running into the distance
  const ground = pth([[40, 198, 70, 206], [150, 202, 190, 214], [260, 196, 300, 208], [420, 204, 470, 196], [600, 200, 640, 214], [720, 196, 770, 206]].map(([x0, y0, x1, y1]) =>
    scribble([[x0, y0], [(x0 + x1) / 2, (y0 + y1) / 2 + 3], [x1, y1]], 0.5, 2) + scribble([[(x0 + x1) / 2, (y0 + y1) / 2 + 3], [(x0 + x1) / 2 + 6, y1 + 6]], 0.3, 1)).join(""), "fa");
  // the sun, white-hot, and heat rising off the street
  const sun = `<circle cx="760" cy="34" r="40" style="fill:${town.glare};opacity:.8"/><circle cx="760" cy="34" r="22" style="fill:${town.sun};stroke:${P.ink};stroke-opacity:.25"/>`;
  const shimmer = `<style>@keyframes heat{0%,100%{transform:translateX(0) skewX(0deg)}50%{transform:translateX(-6px) skewX(4deg)}}</style>` +
    [0, 1, 2].map((i) => `<g class="mv" style="opacity:.35;animation:heat ${1.6 + i * 0.5}s ease-in-out ${-i * 0.4}s infinite">${pth(Array.from({ length: 9 }, (_, k) => scribble([[k * 96 + i * 30, 176 - i * 5], [k * 96 + 18 + i * 30, 174 - i * 5], [k * 96 + 36 + i * 30, 177 - i * 5]], 0.2, 2)).join(""), "fa")}</g>`).join("");
  const backdrop = `<rect x="0" y="0" width="${W}" height="${H}" style="fill:${town.sky}"/>` + sun +
    `<g class="mv" style="animation:drift 40s ease-in-out infinite alternate">${far}</g>` + left + saloon + sign + ground + shimmer;
  const dust = Array.from({ length: 14 }, (_, i) => `<g class="mv" style="animation:wind ${5 + (i % 5)}s linear ${-i * 0.7}s infinite"><circle cx="${520 + (i * 37) % 300}" cy="${120 + (i * 23) % 80}" r="${0.8 + (i % 3) * 0.5}" style="fill:${P.ink};opacity:.3"/></g>`).join("");
  const front = dust + [0, 1, 2, 3].map((i) => `<g class="mv" style="animation:wind ${4 + i}s linear ${-i * 1.3}s infinite">${pth(scribble([[500 + i * 60, 60 + i * 28], [560 + i * 60, 60 + i * 28 - 2]], 0.5, 3), "sp")}</g>`).join("");

  const frame = (t: number) => {
    let sc = "", ov = "";
    // --- the hero: hat, poncho, a holster at the hip
    const drawn = t >= 5000, blow = t >= 6500;
    let hand: P | undefined; let j = standPose(0, false, 0);
    if (drawn && !blow) { j = standPose(0, false, 1); hand = [9.6, -18.2]; }
    if (blow) { const k = seg(t, 6500, 6900); hand = [lerp(9.6, 4.4, ease(k)), lerp(-18.2, -22.6, ease(k))]; }
    const h = hero(hx, lineY, 1, j, [40, -4], t, hand);
    sc += poncho(h.neck, h.hip, 1, Math.sin(t / 300) * 0.6) + h.svg;
    const tip = seg(t, 6900, 7300);
    sc += hat(h.head, 1, -Math.sin(tip * Math.PI) * 0.35);
    sc += drawn ? gun(h.hand, 1) : pth(scribble([[h.hip[0] + 2, h.hip[1] + 1], [h.hip[0] + 3.4, h.hip[1] + 6], [h.hip[0] + 5.4, h.hip[1] + 5.6], [h.hip[0] + 4.6, h.hip[1] + 0.6]], 0.08, 2), "kk");
    if (blow) { const s = seg(t, 6600, 7300); sc += pth(scribble([[h.hand[0] + 4.6, h.hand[1] - 1], [h.hand[0] + 5.6 + Math.sin(t / 90), h.hand[1] - 4 - s * 3], [h.hand[0] + 4.2, h.hand[1] - 7 - s * 5]], 0.1, 3), "kt"); }
    // --- the bot: a little hat; draws late, loses the hat, sits down
    const sat = seg(t, 5600, 6000);
    const botY = lineY + sat * 3.5;
    sc += bigBot(bx, botY, -1, 0, false, t, sat);
    if (t < 5300) sc += hat([bx, lineY - 10 * 1.45 - 2], -1, 0, true);
    else { // the hat spins off in an arc and lands behind it
      const k = seg(t, 5300, 6000), x = lerp(bx, bx + 20, k), y = lineY - 16.5 - Math.sin(k * Math.PI) * 22 + k * 14;
      sc += hat([x, Math.min(lineY - 3, y)], -1, k * 9, true);
    }
    if (on(t, 4950, 5400)) sc += gun([bx - 7, lineY - 11], -1);
    // the twist of chapter 1: while everyone watched the duel, a second bot ran off with his pencil
    if (t >= 6300) { const k = seg(t, 6300, 7300), tx = lerp(262, 372, k), ty = lineY - Math.abs(Math.sin(k * 18)) * 2;
      sc += bigBot(tx, ty, 1, k * 30, true, t, 0, 1.1) + pth(scribble([[tx - 6, ty - 21], [tx + 6, ty - 22.5]], 0.05, 2), "k3") + pth(scribble([[tx + 6, ty - 22.5], [tx + 8, ty - 22.8]], 0.05, 1), "ac"); }
    // --- the tumbleweed crossing between them
    if (on(t, 800, 2600)) {
      const k = seg(t, 800, 2600), x = lerp(380, 30, k), r = 8, bounce = Math.abs(Math.sin(k * Math.PI * 3.2)) * 9;
      sc += tumbleweed([x, lineY - r - bounce], r, -x / r);
    }
    if (on(t, 800, 2000)) ov += sfx([px([230, 0])[0], 70], "ヒュウウ…", seg(t, 800, 1000), -4, true, "WHOOSH");
    // --- the close-up of the eyes
    if (on(t, 2600, 4200)) {
      const k = seg(t, 2600, 2800), narrow = ease(seg(t, 2900, 3800));
      const eye = (cx: number, cy: number, orange: boolean, mirror: number) => {
        const top = lerp(11, 4, narrow), pts: P[] = [[cx - 26, cy], [cx - 8, cy - top], [cx + 12, cy - top + 1], [cx + 26, cy + 1], [cx + 8, cy + top * 0.8], [cx - 10, cy + top * 0.7], [cx - 26, cy]];
        return pth(scribble(pts, 0.4, 2), orange ? "ac" : "kf") + pth(loop([cx + mirror * 4, cy], Math.max(2, top * 0.55), 0.2), "kk") +
          pth(scribble([[cx - 30, cy - 16 + narrow * 6 * mirror], [cx + 28, cy - 16 - narrow * 6 * mirror]], 0.5, 3), "k3");
      };
      const inner = streaks(0, 400, 6, 64, 10) + eye(100, 36, false, 1) + eye(300, 36, true, -1) + pth(scribble([[200, 2], [200, 68]], 0.4, 2), "k2");
      ov += inset(215, 16, 400, 70, inner, k);
    }
    if (on(t, 2800, 4200)) ov += bubble([300, 122], tr("日が沈む前に、決めようか。", "Shall we settle this\nbefore sundown?"), px([hx + 3, lineY - 24]), seg(t, 2800, 3000), 14);
    // --- the hands over the holsters
    if (on(t, 4200, 5000)) {
      const tw = on(t, 4580, 4700) ? -3 : 0;
      const sweep = ease(seg(t, 4250, 4520)), drip = seg(t, 4380, 4760);
      const ponchoEdge = pth(scribble([[22 + sweep * 50, 8], [70 + sweep * 50, 8], [64 + sweep * 50, 66], [18 + sweep * 50, 66], [22 + sweep * 50, 8]], 0.4, 2), "kf") + pth(scribble([[28 + sweep * 50, 40], [66 + sweep * 50, 40]], 0.3, 2), "acl");
      const oil = drip < 1 ? `<ellipse cx="214" cy="${(36 + drip * drip * 30).toFixed(1)}" rx="1.8" ry="${(2.2 + drip * 1.2).toFixed(1)}" style="fill:${P.accInk}"/>` : `<ellipse cx="214" cy="66" rx="4" ry="1" style="fill:${P.accInk};opacity:.7"/>`;
      const inner = pth(scribble([[30, 62], [36, 40], [58, 40], [62, 62]], 0.4, 2), "kk") + // holster
        pth(scribble([[38, 30], [42, 18 + tw]], 0.3, 2) + scribble([[46, 30], [48, 16]], 0.3, 2) + scribble([[54, 30], [54, 18]], 0.3, 2) + scribble([[34, 30], [60, 30]], 0.3, 2), "k3") +
        pth(scribble([[200, 62], [204, 44], [222, 44], [226, 62]], 0.4, 2), "kk") + pth(scribble([[204, 32], [224, 32], [224, 20], [204, 20], [204, 32]], 0.3, 2), "ac") +
        pth(scribble([[150, 4], [150, 66]], 0.4, 2), "k2") + ponchoEdge + oil;
      ov += inset(265, 16, 300, 70, inner, seg(t, 4200, 4320));
    }
    // --- the church bell down the street tolls once, then the draw
    { const k = seg(t, 4600, 5200), swing = Math.sin(k * Math.PI * 3) * 0.5 * (1 - k);
      const bell = `<g transform="rotate(${(swing * 57).toFixed(1)} 420 112)"><path d="M414 112 Q414 106 420 106 Q426 106 426 112 L428 120 L412 120 Z" style="fill:${P.ink};opacity:.75"/></g>`;
      ov += bell; }
    if (on(t, 4640, 5000)) ov += sfx([470, 96], "ゴーン", seg(t, 4640, 4760), 4, true, "CLANG");
    // --- the draw: impact frame
    if (on(t, 5000, 5250)) ov += flash(W, H, lerp(0.95, 0.4, seg(t, 5000, 5250))) + burst([415, 120], 60, 520, 44);
    if (on(t, 5000, 6200)) ov += sfx([415, 92], "バン！", seg(t, 5000, 5150), -10, false, "BANG");
    if (t >= 5650) ov += bubble([px([bx, 0])[0] - 20, 78], tr("…まいった。", "…I give up."), px([bx, lineY - 18]), seg(t, 5650, 5850), 14);
    return { scene: sc, over: ov };
  };
  return cinema({ theme, lang: ln, tc: 12800, turn: true, W, H, lineY, S, cx: CX, action: 7300, hold: 2600, frame, backdrop, front,
    label: "High noon on a ghost-town street: heat shimmer, boarded storefronts, a creaking saloon sign. A tumbleweed rolls between a cowboy and an orange robot; a church bell tolls once; they draw; the robot's hat flies off." });
}

// =========================================================================================
// Scene 2: 弾丸の時間 (Bullet time)
// =========================================================================================
export function sceneBulletTime(theme: Theme, ln: Lang = "ja"): string {
  const W = 830, H = 230, lineY = 200, S = 2.7, CX = 205, px = toPanel(W, lineY, S, CX);
  const hx = 100, agents = [280, 308, 336];
  const P = PAL[theme];
  const roof = theme === "dark" ? { sky: "#121a15", cloud: "#26332b", cloudDark: "#1b251f", city: "#1f2a23", tint: "#3fbf6a" } : { sky: "#dfe8db", cloud: "#b9c6b6", cloudDark: "#9eae9b", city: "#cfd9cc", tint: "#3fbf6a" };
  setSeed(1999);
  // brooding clouds, low and heavy, in a sick green sky
  const mass = (x: number, y: number, w: number, h: number, fill: string) => {
    const pts: P[] = [];
    for (let i = 0; i <= 16; i++) { const a = Math.PI + (i / 16) * Math.PI; pts.push([x + w / 2 + Math.cos(a) * w / 2, y + Math.sin(a) * h * (0.7 + 0.3 * Math.abs(Math.sin(i * 1.9 + x)))]); }
    pts.push([x + w * 0.92, y + h * 0.15], [x + w * 0.08, y + h * 0.18], pts[0]);
    return `<path d="${r1(scribble(pts, 1, 2))}" style="fill:${fill};stroke:${P.ink};stroke-width:1.2;stroke-opacity:.35"/>` + pth(Array.from({ length: Math.floor(w / 10) }, (_, i) => scribble([[x + 8 + i * 10, y + h * 0.04], [x + 3 + i * 10, y + h * 0.2]], 0.3, 1)).join(""), "kt");
  };
  // the far city in haze, then the rooftop: a parapet, AC units, a water tower, an antenna
  const city = `<g class="mv" style="animation:drift 40s ease-in-out infinite alternate">` + [0, 60, 104, 170, 214, 290, 350, 410, 470, 540, 600, 660, 720, 780].map((x, i) => {
    const hh = 46 + ((i * 37) % 64); return `<path d="${r1(scribble([[x, 168], [x, 168 - hh], [x + 48, 168 - hh], [x + 48, 168]], 0.4, 3))}" style="fill:${roof.city};stroke:${P.ink};stroke-width:.8;stroke-opacity:.25"/>` +
      pth(Array.from({ length: 3 }, (_, r) => scribble([[x + 8, 176 - hh + r * 14], [x + 40, 176 - hh + r * 14]], 0.2, 2)).join(""), "fa"); }).join("") + `</g>`;
  const box = (x0: number, y0: number, x1: number, y1: number) => `<path d="${r1(scribble([[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]], 0.4, 3))}" class="so" style="fill:${P.paper}"/>`;
  const rooftop = `<rect x="0" y="168" width="${W}" height="${lineY - 168}" style="fill:${P.paper}"/>` + pth(scribble([[0, 168], [W, 168]], 0.3, 6), "so") +
    box(520, 150, 584, 176) + pth(Array.from({ length: 5 }, (_, i) => scribble([[528 + i * 12, 156], [528 + i * 12, 170]], 0.2, 2)).join(""), "fa") + // an AC unit
    box(640, 92, 700, 140) + pth(scribble([[644, 140], [638, 176]], 0.3, 2) + scribble([[696, 140], [702, 176]], 0.3, 2) + scribble([[670, 140], [670, 176]], 0.3, 2) + scribble([[640, 116], [700, 116]], 0.3, 3), "so") + // a water tower
    `<path d="${r1(scribble([[636, 92], [670, 76], [704, 92]], 0.3, 2))}" class="so" style="fill:${P.paper}"/>` +
    pth(scribble([[760, 176], [760, 96]], 0.2, 3) + scribble([[750, 112], [770, 112]], 0.2, 2) + scribble([[753, 126], [767, 126]], 0.2, 2), "so"); // an antenna
  const gravel = pth(Array.from({ length: 90 }, (_, i) => { const x = (i * 97) % W, y = lineY + 4 + ((i * 31) % 22); return scribble([[x, y], [x + 1.6, y + 0.4]], 0.2, 1); }).join(""), "fa");
  const backdrop = `<rect x="0" y="0" width="${W}" height="${H}" style="fill:${roof.sky}"/>` +
    `<g class="mv" style="animation:drift 26s ease-in-out infinite alternate">${mass(-30, 66, 340, 58, roof.cloudDark)}${mass(250, 50, 420, 70, roof.cloud)}${mass(610, 76, 280, 54, roof.cloudDark)}</g>` +
    city + rooftop + gravel;
  const windLines = [0, 1, 2, 3, 4].map((i) => `<g class="mv" style="animation:wind ${3 + i * 0.6}s linear ${-i * 0.9}s infinite">${pth(scribble([[560 + i * 50, 30 + i * 26], [640 + i * 50, 28 + i * 26]], 0.5, 3), "sp")}</g>`).join("");
  const pillarX = 78; // a concrete pillar behind him: the round he dodges smashes it
  const frame = (t: number) => {
    let sc = "", ov = "";
    // the pillar: whole until the lead round hits it at 4250, then bursting into slow-motion rubble
    const hitAt = 4250, burst2 = seg(t, hitAt, hitAt + 1400);
    if (t < hitAt) sc += `<path d="${r1(scribble([[pillarX - 6, lineY], [pillarX - 6, lineY - 44], [pillarX + 6, lineY - 44], [pillarX + 6, lineY]], 0.2, 3))}" class="k" style="fill:${P.paper}"/>` + pth(scribble([[pillarX - 6, lineY - 40], [pillarX + 6, lineY - 40]], 0.15, 2) + scribble([[pillarX - 2, lineY - 30], [pillarX + 1, lineY - 24]], 0.15, 1), "kt");
    else {
      sc += `<path d="${r1(scribble([[pillarX - 6, lineY], [pillarX - 6, lineY - 18], [pillarX - 2, lineY - 22], [pillarX + 2, lineY - 17], [pillarX + 6, lineY - 21], [pillarX + 6, lineY]], 0.2, 3))}" class="k" style="fill:${P.paper}"/>`;
      for (let i = 0; i < 9; i++) { // chunks, flying out slowly and falling
        const a = -Math.PI * (0.15 + 0.7 * (i / 8)), sp = 14 + (i % 3) * 9, k = burst2;
        const cx = pillarX + Math.cos(a) * sp * k - 4 * k, cy = lineY - 32 + Math.sin(a) * sp * k + 40 * k * k, r = 1.4 + (i % 3) * 0.7;
        if (cy < lineY - 1) sc += `<path d="M${(cx - r).toFixed(1)} ${cy.toFixed(1)} L${cx.toFixed(1)} ${(cy - r).toFixed(1)} L${(cx + r).toFixed(1)} ${(cy + r * 0.4).toFixed(1)} Z" class="k" style="fill:${P.paper}" transform="rotate(${(k * 300 * (i % 2 ? 1 : -1)).toFixed(0)} ${cx.toFixed(1)} ${cy.toFixed(1)})"/>`;
      }
      if (burst2 < 1) sc += pth(loop([pillarX - 2, lineY - 30 - burst2 * 4], 4 + burst2 * 12, 0.8) + loop([pillarX + 6, lineY - 24], 3 + burst2 * 9, 0.6), "so");
    }
    if (on(t, hitAt, hitAt + 900)) ov += sfx(px([pillarX + 4, lineY - 56]), "ガシャッ", seg(t, hitAt, hitAt + 120), -8, true, "CRASH");
    // the lean: in at 1600-2300, held, snaps back 4400-4900
    const into = ease(seg(t, 1600, 2300)), back = ease(seg(t, 4400, 4900)), lean = into * (1 - back);
    const wheel = t / 160;
    const standJ = standPose(0, false, 0);
    const j = lean > 0 ? mix([[standJ, 1 - lean], [leanPose(wheel), lean]]) : standJ;
    // follow-through: a stretch up as he snaps back
    const stretch = Math.sin(seg(t, 4400, 5000) * Math.PI) * 2.2;
    let hand: P | undefined;
    const caught = t >= 4500 && t < 5200;
    if (caught) hand = [7, -26 - stretch];
    // ghosts trail him while time is slow: earlier drawings of the lean, faint
    if (lean > 0.05 && t < 4400) for (const [dk, dx] of [[0.35, 5], [0.7, 10]] as const) {
      const gl = Math.max(0, lean - dk);
      const g = hero(hx + dx, lineY, 1, mix([[standJ, 1 - gl], [leanPose(wheel - dk * 3), gl]]), [40, -10], t);
      sc += `<g class="gh">${coat(g.shoulder, g.hip, 1, gl, t)}${g.svg}</g>`;
    }
    const h = hero(hx, lineY - stretch, 1, j, lean > 0.5 ? [60, -40] : [60, -4], t, hand);
    sc += coat(h.shoulder, h.hip, 1, Math.max(lean, Math.sin(seg(t, 4400, 5200) * Math.PI) * 0.6), t) + h.svg;
    // dark glasses: a scribbled bar over the eyes
    sc += pth(scribble([[h.head[0] - 1, h.head[1] - 0.6], [h.head[0] + 4.6, h.head[1] - 0.4]], 0.05, 1), "k3");
    if (caught) sc += pth(scribble([[h.hand[0] + 0.6, h.hand[1] - 1.6], [h.hand[0] + 0.6, h.hand[1] + 0.6]], 0.03, 1), "k3");
    // the dropped bullet: falls, bounces
    if (on(t, 5200, 7000)) { const k = seg(t, 5200, 5600); const y = k < 1 ? lerp(h.hand[1], lineY - 1, k * k) : lineY - 1 - Math.abs(Math.sin(seg(t, 5600, 5900) * Math.PI)) * 3 * (1 - seg(t, 5600, 5900));
      sc += pth(scribble([[hx + 8, y - 1], [hx + 8, y + 1]], 0.03, 1), "k3"); }
    // agents: arms up (aiming), visors; one lowers its arm and they look at each other at the end
    agents.forEach((ax, i) => {
      const look = t > 6400 && i === 1 ? (Math.floor(t / 500) % 2 ? 1 : -1) : -1;
      const aim = !(t > 6600 && i === 2);
      sc += bigBot(ax, lineY, look, 0, aim, t);
      sc += pth(scribble([[ax - 3.5 * look, lineY - 14.4], [ax + 3.2 * look, lineY - 14.2]], 0.04, 1), "k3");
      if (on(t, 1200, 1600) && Math.floor(t / 83) % 2 === i % 2) {
        const m: P = [ax - 6, lineY - 23]; sc += pth(scribble([[m[0] - 4, m[1]], [m[0], m[1] - 2], [m[0] + 1, m[1] - 5], [m[0] + 2, m[1] - 1], [m[0] + 5, m[1]], [m[0] + 2, m[1] + 1.5], [m[0], m[1] + 4], [m[0] - 1, m[1] + 1], [m[0] - 4, m[1]]], 0.1, 1), "ac");
      }
    });
    // bullets: slow, with a streak behind and ripples around their path
    if (on(t, 1600, 4600)) [[0, -24], [1, -28.5], [2, -21.5]].forEach(([i, dy]) => {
      const x = agents[i] - 8 - (t - 1600 - i * 120) * 0.075;
      if (x > agents[i] - 8 || x < -10) return;
      if (i === 0 && t >= 4250) return; // the lead round ends in the pillar
      const y = lineY + dy;
      sc += pth(scribble([[x, y - 0.7], [x + 2.6, y - 0.7], [x + 3.4, y], [x + 2.6, y + 0.7], [x, y + 0.7], [x, y - 0.7]], 0.03, 1), "kk") +
        pth(scribble([[x + 4, y], [x + 30, y]], 0.15, 3), "sp") +
        pth(scribble(ellipse([x + 9, y], 1.2, 3.6, 10), 0.08, 1) + scribble(ellipse([x + 16, y], 1.6, 5.2, 10), 0.1, 1), "kt");
    });
    if (t >= 6500) { const k = seg(t, 6500, 7000); sc += petal([agents[1] - 2 + Math.sin(k * 6) * 2, lerp(lineY - 18, lineY - 1, k)], k * 7); }
    { const slow = seg(t, 1600, 1900) * (1 - seg(t, 4300, 4600)); if (slow > 0) ov += `<rect width="${W}" height="${H}" style="fill:${roof.tint};opacity:${(slow * 0.1).toFixed(3)}"/>` + `<rect x="0" y="0" width="${W}" height="${H}" style="fill:none;stroke:${P.ink};stroke-width:${(slow * 26).toFixed(1)};opacity:.12"/>`; }
    if (on(t, 200, 1300)) ov += bubble(px([322, lineY - 52]), tr("動くな。", "Don't move."), px([322, lineY - 20]), seg(t, 200, 400));
    if (on(t, 1200, 2400)) ov += sfx(px([322, lineY - 62]), "ドドドッ", seg(t, 1200, 1350), -6, false, "RATATAT");
    if (on(t, 5450, 6300)) ov += sfx(px([hx + 22, lineY - 10]), "カラン", seg(t, 5450, 5600), 6, true, "CLINK");
    if (t >= 5700) ov += bubble(px([hx + 26, lineY - 50]), tr("遅いな。", "Too slow."), px([hx + 3, lineY - 30]), seg(t, 5700, 5900));
    return { scene: sc, over: ov };
  };
  return cinema({ theme, lang: ln, tc: 22700, turn: true, W, H, lineY, S, cx: CX, action: 7000, hold: 2600, frame, backdrop, front: windLines,
    label: "Bullet time on a rooftop under a green-tinted storm sky: three orange agents fire, a figure in a long coat bends back as slow bullets ripple past; one shatters a concrete pillar behind him; he catches the last." });
}

// =========================================================================================
// Scene 3: 刀の決闘 (The duel)
// =========================================================================================
export function sceneDuel(theme: Theme, ln: Lang = "ja"): string {
  const W = 830, H = 240, lineY = 205, S = 3, CX = 207, px = toPanel(W, lineY, S, CX);
  const hA = 125, pA = 290, hB = 300, pB = 112; // before and after they pass each other
  const P = PAL[theme];
  const sea = theme === "dark" ? { sky: "#15181b", sun: "#4a4232", glare: "#2f2a22", water: "#26303a", waterDark: "#1d252d", rock: "#08090b", sand: "#1b1d20", wet: "#22272c", fog: "#2b3036" }
    : { sky: "#efe9dc", sun: "#fff3d4", glare: "#fff9ea", water: "#9aa4ad", waterDark: "#7d8790", rock: "#2b2b2c", sand: "#ebe4d6", wet: "#dad3c5", fog: "#ffffff" };
  setSeed(1612); // Ganryu-jima, 1612: the duel on the shore (history, not anyone's characters)
  const poly = (pts: P[], fill: string, amp = 0.6) => `<path d="${r1(scribble([...pts, pts[0]], amp, 2))}" style="fill:${fill};stroke:${P.ink};stroke-width:1;stroke-opacity:.45"/>`;
  // the low sun behind him (on the left), its glare running straight at the panda
  const sun = `<circle cx="120" cy="136" r="96" style="fill:${sea.glare};opacity:.85"/><circle cx="120" cy="136" r="26" style="fill:${sea.sun};stroke:${P.ink};stroke-opacity:.2"/>` +
    `<g class="mv" style="transform-origin:120px 136px;animation:glare 5s ease-in-out infinite">${pth(Array.from({ length: 9 }, (_, i) => { const a = -0.55 + i * 0.13; return scribble([[120 + Math.cos(a) * 34, 136 + Math.sin(a) * 34], [120 + Math.cos(a) * 300, 136 + Math.sin(a) * 300]], 0.4, 2); }).join(""), "fa")}</g>`;
  // jagged cliffs on the right, hatched
  const cliffs = poly([[600, 176], [612, 112], [640, 96], [652, 70], [690, 62], [712, 84], [742, 74], [770, 96], [800, 88], [834, 104], [834, 176]], sea.waterDark, 1) +
    pth(Array.from({ length: 16 }, (_, i) => scribble([[612 + i * 14, 100 + (i % 3) * 6], [606 + i * 14, 170]], 0.5, 2)).join(""), "kt");
  // the sea: slate grey, the waves rolling, fog lying on the water
  const water = `<rect x="0" y="138" width="${W}" height="${182 - 138}" style="fill:${sea.water}"/>` +
    [0, 1, 2, 3].map((i) => `<g class="mv" style="animation:drift ${7 + i * 2}s ease-in-out ${-i}s infinite alternate">${pth(Array.from({ length: 14 }, (_, k) => scribble([[k * 64 - 20 + i * 14, 146 + i * 9], [k * 64 + 10 + i * 14, 143 + i * 9], [k * 64 + 40 + i * 14, 146 + i * 9]], 0.3, 2)).join(""), "so")}</g>`).join("") +
    [0, 1].map((i) => `<g class="mv" style="animation:drift2 ${24 + i * 8}s ease-in-out ${-i * 4}s infinite alternate"><rect x="-40" y="${128 + i * 18}" width="${W + 80}" height="12" style="fill:${sea.fog};opacity:.55"/></g>`).join("");
  // black volcanic rocks at the waterline, waves throwing spray off them
  const rocks = poly([[500, 186], [508, 172], [522, 166], [540, 170], [552, 186]], sea.rock, 0.5) + poly([[556, 186], [562, 176], [576, 174], [584, 186]], sea.rock, 0.4) +
    `<style>@keyframes spray{0%,70%,100%{opacity:0;transform:scale(.4)}76%{opacity:.9;transform:scale(1)}90%{opacity:0;transform:scale(1.25)}}@keyframes glare{50%{opacity:.6}}@keyframes hawk{from{transform:translate(-80px,0)}to{transform:translate(940px,-20px)}}</style>` +
    [[526, 164], [570, 170]].map(([x, y], i) => `<g class="mv" style="transform-origin:${x}px ${y}px;animation:spray 4.2s ease-out ${i * 1.7}s infinite">${pth(scribble([[x - 10, y], [x - 6, y - 10], [x - 1, y - 4], [x + 2, y - 14], [x + 5, y - 3], [x + 10, y - 9], [x + 12, y]], 0.4, 2), "kf")}</g>`).join("");
  // the beach: wet sand, a beached rowboat behind him, the tidal pool by his feet
  const beach = `<rect x="0" y="182" width="${W}" height="${lineY - 182}" style="fill:${sea.wet}"/><rect x="0" y="${lineY}" width="${W}" height="${H - lineY}" style="fill:${sea.sand}"/>` +
    pth(Array.from({ length: 10 }, (_, i) => scribble([[i * 90 + 10, 190 + (i % 3) * 4], [i * 90 + 60, 190 + (i % 3) * 4]], 0.3, 3)).join(""), "fa") +
    `<path d="${r1(scribble([[22, 190], [104, 190], [94, 200], [34, 200], [22, 190]], 0.4, 3))}" class="so" style="fill:${sea.sand}"/>` + pth(scribble([[40, 190], [44, 200]], 0.2, 1) + scribble([[80, 190], [78, 200]], 0.2, 1), "fa") +
    `<ellipse cx="${px([112, lineY])[0]}" cy="${lineY + 8}" rx="40" ry="6" style="fill:${sea.water};opacity:.7"/>` + // the tidal pool, right under his oar's tip
    pth(Array.from({ length: 60 }, (_, i) => { const x = (i * 97) % W, y = lineY + 14 + ((i * 29) % 20); return scribble([[x, y], [x + 1.4, y + 0.4]], 0.2, 1); }).join(""), "fa");
  // reeds by the shore on the right, bending in the wind
  const reeds = `<g class="mv" style="transform-origin:0 ${lineY}px;animation:shear 2.6s ease-in-out infinite alternate">${pth(Array.from({ length: 14 }, (_, i) => { const x = 690 + i * 9 + (i % 3) * 3, h = 34 + (i % 4) * 8; return scribble([[x, lineY], [x + 3, lineY - h * 0.6], [x + 7, lineY - h]], 0.3, 3); }).join(""), "so")}</g>`;
  // a sea hawk crossing high up
  const hawk = `<g class="mv" style="animation:hawk 16s linear 1s infinite"><g transform="translate(0 40)">${pth(scribble([[0, 0], [7, -4], [12, 0]], 0.2, 2) + scribble([[12, 0], [17, -4], [24, 0]], 0.2, 2), "k")}</g></g>`;
  const backdrop = `<rect x="0" y="0" width="${W}" height="${H}" style="fill:${sea.sky}"/>` + sun + cliffs + water + rocks + beach + reeds;
  const front = hawk;
  // his weapon: a wooden oar carved into a sword (a paddle end at the tip)
  const oar = (hand: P, a: number, len = 26) => {
    const dx = Math.cos(a), dy = Math.sin(a), tip: P = [hand[0] + dx * len, hand[1] + dy * len], butt: P = [hand[0] - dx * 4, hand[1] - dy * 4];
    const blade0: P = [hand[0] + dx * len * 0.62, hand[1] + dy * len * 0.62];
    const nx = -dy * 1.6, ny = dx * 1.6;
    return pth(scribble([butt, blade0], 0.08, 3), "k3") + `<path d="${r1(scribble([[blade0[0] + nx * 0.5, blade0[1] + ny * 0.5], [tip[0] + nx, tip[1] + ny], [tip[0] - nx, tip[1] - ny], [blade0[0] - nx * 0.5, blade0[1] - ny * 0.5]], 0.08, 2))}" class="kf"/>`;
  };
  // the reeds by the panda, cut where the blade passed
  const cutReeds = (t: number) => {
    let d = "", falling = "";
    const k = ease(seg(t, 4000, 4700));
    for (let i = 0; i < 6; i++) {
      const x = pB - 14 + i * 2.6, h = 20 + (i % 3) * 4, cutH = h * 0.55;
      d += scribble([[x, lineY], [x + 0.6, lineY - (t >= 4000 ? cutH : h)]], 0.1, 2);
      if (t < 4000) d += scribble([[x + 0.6, lineY - h], [x + 1.1, lineY - h - 2.4]], 0.05, 1); // seed heads
      if (t >= 4000 && k < 1) falling += scribble([[x + 0.6 + k * 4, lineY - cutH - k * k * 2 + k * 14], [x + 2 + k * 9, lineY - h + k * 20]], 0.1, 2);
    }
    return pth(d + falling, "kt");
  };
  const frame = (t: number) => {
    let sc = "", ov = "";
    const crossed = t >= 2300;
    sc += cutReeds(t);
    if (!crossed && t < 2000) {
      // stillness: he holds the oar high, the sun at his back; the panda squints into the glare, blade low
      const br = Math.sin(t / 600) * 0.25;
      const h = hero(hA, lineY + br, 1, standPose(0, false, 0), [60, -4], t, [3, -30]);
      sc += oar(h.hand, -2.25) + h.svg + headband(h.head, 1, t);
      const pp = pStand(); pp.hands = [pp.hands[0], [7.5, -8]]; pp.look = -1; pp.eyes = "shut";
      sc += pandaSvg(pA, lineY, -1, pp) + katana([pA - 7.5, lineY - 8], Math.PI - 0.42, 22);
      // a drop of seawater falls from the oar's tip into the tidal pool
      if (on(t, 1300, 2000)) { const k = seg(t, 1300, 1750); const tip: P = [h.hand[0] + Math.cos(-2.25) * 26, h.hand[1] + Math.sin(-2.25) * 26];
        if (k < 1) sc += `<ellipse cx="${tip[0].toFixed(1)}" cy="${lerp(tip[1], lineY + 1, k * k).toFixed(1)}" rx=".7" ry="1.1" style="fill:${sea.water};stroke:${P.ink};stroke-width:.3"/>`;
        else { const r = seg(t, 1750, 2000); sc += pth(scribble(ellipse([tip[0], lineY + 2.4], 2 + r * 6, 0.6 + r * 1.2, 12), 0.05, 1), "kt"); } }
    }
    if (on(t, 1700, 2000)) ov += sfx(px([92, lineY - 46]), "ぽた…", seg(t, 1700, 1820), 0, true, "DRIP");
    if (on(t, 2000, 2300)) { // the dash: speed lines and two streaks crossing
      const k = seg(t, 2000, 2300);
      ov += streaks(0, W, 70, 200, 24) + pth(scribble([px([lerp(hA, hB, k) - 40, lineY - 14]), px([lerp(hA, hB, k), lineY - 14])], 0.3, 3), "k3") +
        pth(scribble([px([lerp(pA, pB, k), lineY - 10]), px([lerp(pA, pB, k) + 40, lineY - 10])], 0.3, 3), "k3");
      ov += sfx([415, 70], "ザッ！", seg(t, 2000, 2100), -8, false, "DASH");
    }
    if (on(t, 2300, 2650)) ov += flash(W, H, lerp(0.95, 0.2, seg(t, 2300, 2650))) + `<path d="M210 30 L640 210" class="k3" style="stroke-width:7px"/>`;
    if (on(t, 2300, 3300)) ov += sfx([430, 80], "バシッ", seg(t, 2300, 2420), -12, false, "WHACK");
    if (crossed) {
      // back to back; he rests the oar on his shoulder 3800-4000; both bow from 5200
      const bow = ease(seg(t, 5200, 5800)), rest = ease(seg(t, 3800, 4000));
      const hj = standPose(0, false, 1 - rest);
      const hand: P = [lerp(10.5, 2.4, rest), lerp(-15, -24, rest)];
      const bowJ: J = { ...hj, head: [hj.head[0] + bow * 2.4, hj.head[1] + bow * 2.2], neck: [hj.neck[0] + bow * 1.6, hj.neck[1] + bow * 1] };
      const h = hero(hB, lineY, 1, bowJ, [60, 10 * bow], t, hand);
      sc += oar(h.hand, lerp(0.45, -2.55, rest)) + h.svg + headband(h.head, 1, t);
      const pp = pStand(); pp.look = -1; pp.hands = [pp.hands[0], [9.6, -8.4]];
      if (t >= 4600) pp.eyes = "happy";
      pp.head = [pp.head[0] + bow * 1.6, pp.head[1] + bow * 1.4];
      sc += pandaSvg(pB, lineY, -1, pp) + katana([pB - 9.6, lineY - 8.4], Math.PI - 0.35, 22);
      // the panda's headband slips off
      if (t < 4300) sc += headband([pB - 1.2 - bow, lineY - 17.6], -1, t);
      else { const k = seg(t, 4300, 4900); sc += pth(scribble([[pB - 6 + k * 3, lerp(lineY - 20, lineY - 1, k * k)], [pB + 4 + k * 3, lerp(lineY - 20, lineY - 1, k * k) + 0.4]], 0.1, 2), "acl"); }
    }
    if (on(t, 3950, 4700)) ov += sfx(px([hB + 22, lineY - 30]), "トン", seg(t, 3950, 4050), 4, true, "TAP");
    if (on(t, 4000, 4800)) ov += sfx(px([pB - 26, lineY - 34]), "サラ…", seg(t, 4000, 4120), -4, true, "RUSTLE");
    if (t >= 4600) ov += bubble(px([pB + 34, lineY - 58]), tr("…見事。", "…Splendid."), px([pB + 2, lineY - 24]), seg(t, 4600, 4800));
    if (t >= 5500) ov += bubble(px([hB - 40, lineY - 62]), tr("案内しよう。", "I'll take you\nto it."), px([hB + 2, lineY - 28]), seg(t, 5500, 5700));
    return { scene: sc, over: ov };
  };
  return cinema({ theme, lang: ln, tc: 32300, turn: true, W, H, lineY, S, cx: CX, action: 5900, hold: 3000, frame, backdrop, front,
    label: "Dawn on a rocky shore, fog on a slate sea, the low sun behind him: he holds a wooden oar, the panda a long katana. They dash past each other; the reeds behind the panda fall where the blade passed." });
}

// =========================================================================================
// Scene 4: 鋼の決戦 (The battle of steel)
// =========================================================================================
export function sceneSteel(theme: Theme, ln: Lang = "ja"): string {
  const W = 830, H = 260, lineY = 228, S = 2.4, CX = 250, px = toPanel(W, lineY, S, CX);
  const tx = 315, army = [332, 350, 368, 386, 404];
  const anchor: P = [250, 40], L = 170;
  const backdrop = `<rect x="0" y="0" width="${W}" height="110" fill="url(#tone)" opacity=".35"/>` +
    `<g class="mv" style="animation:drift 30s ease-in-out infinite alternate">` +
    pth([20, 90, 150, 230, 300, 380, 460, 520, 600, 690, 760].map((x, i) => { const hh = 50 + ((i * 41) % 70), br = (i * 13) % 9; return scribble([[x, lineY], [x, lineY - hh], [x + 20, lineY - hh - br], [x + 46, lineY - hh + 4], [x + 50, lineY]], 0.6, 3); }).join(""), "fa") + `</g>`;

  const paper = PAL[theme].paper;
  const frame = (t: number) => {
    let sc = "", ov = "";
    // --- the line under him is being rubbed out, wider and wider (it heals on the last page)
    const er = ease(seg(t, 0, 5200)), eA = lerp(335, 250, er);
    sc += `<rect x="${eA}" y="${lineY - 1.2}" width="${430 - eA}" height="2.4" fill="${paper}"/>` +
      pth(Array.from({ length: 6 }, (_, i) => scribble([[eA + 4 + i * 9, lineY + 2 + (i % 2)], [eA + 6 + i * 9, lineY + 3 + (i % 2)]], 0.3, 1)).join(""), "kt");
    // --- Iron Mask: hovers, beams, gets wrapped, falls and sinks into the line
    const fallK = seg(t, 5200, 5700), sinkK = seg(t, 5700, 6400);
    const hover = lineY - 26 + Math.sin(t / 300) * 1.5;
    const ty = t < 5200 ? hover : lerp(hover, lineY, fallK * fallK) + sinkK * 42;
    const tBeam = on(t, 2400, 5200);
    const tj = standPose(0, false, tBeam ? 1 : 0);
    const T = hero(tx, ty, -1, tj, [-60, 0], t, undefined, true);
    let tyrant = cloak(T.shoulder, -1, t, 30) + T.svg + ironMask(T.head, -1);
    if (on(t, 4550, 5600)) { const k = seg(t, 4550, 4800); for (let i = 0; i < 3; i++) tyrant += pth(scribble(ellipse([T.hip[0], T.hip[1] - 6 - i * 3], 6.5 * k + 1, 1.8, 12), 0.1, 1), "k"); }
    sc += t >= 5600 ? `<g clip-path="url(#above)">${tyrant}</g>` : tyrant;
    // --- the bot army: lined up, then scattering off to the right with hops
    army.forEach((ax, i) => {
      const run = t > 5300 ? (t - 5300 - i * 60) : 0;
      const x = ax + Math.max(0, run) * 0.09, y = lineY - (run > 0 ? Math.abs(Math.sin(run / 140)) * 4 : 0);
      if (x < 430) sc += bigBot(x, y, run > 0 ? 1 : -1, run > 0 ? run / 40 : 0, false, t, run > 0 ? 0.6 : 0, 1.15);
    });
    // --- the hero: drops in, three-point landing, rises; then the beam
    const hx0 = 132;
    let hy = lineY, hj = standPose(0, false, 0), hx = hx0, hand: P | undefined;
    if (t < 1200) hy = -200; // not here yet
    else if (t < 1500) { const k = seg(t, 1200, 1500); hy = lerp(lineY - 110, lineY, k * k); hj = mix([[standPose(0, false, 0), 1 - k], [crouchPose(), k]]); }
    else if (t < 2000) { hj = crouchPose(); hand = [6, -0.6]; } // three-point landing
    else if (t < 2400) { const k = ease(seg(t, 2000, 2400)); hj = mix([[crouchPose(), 1 - k], [standPose(0, false, 0), k]]); }
    if (tBeam) { const slide = t < 4800 ? ease(seg(t, 2400, 4000)) * 12 : 12 * (1 - ease(seg(t, 4800, 5200))); hx = hx0 - slide;
      hj = mix([[standPose(0, false, 1), 1 - slide / 24], [crouchPose(), slide / 24]]); hand = [9.5, -16]; }
    if (t >= 6400) { hj = standPose(0, false, 1); hand = [lerp(5, 12.5, ease(seg(t, 6400, 6800))), -15]; } // the fist bump
    if (hy > -100) {
      const h = hero(hx, hy, 1, hj, [60, -4], t, hand, true);
      sc += h.svg + armour(h.neck, h.hip, h.head, 1, t, tBeam ? 1.8 : 1).replace(/class="ac"/g, 'class="bb"').replace(/class="acl"/g, 'class="bbl"');
      if (on(t, 1500, 2100)) { const k = seg(t, 1500, 2100); for (const s of [-1, 1]) sc += pth(loop([hx + s * (4 + k * 14), lineY - 2 - k * 3], 2 + k * 3, 0.3), "so"); }
      // the beams and the ball of energy where they meet
      if (tBeam) {
        const meet = t < 4800 ? lerp(212, hx + 30, ease(seg(t, 2400, 4600))) : lerp(hx + 30, T.hand[0] - 6, ease(seg(t, 4800, 5150)));
        const my = lerp(h.hand[1], T.hand[1], 0.5);
        if (t < 5150) {
          sc += pth(scribble([h.hand, [meet, my]], 0.5, 6), "beamB") + pth(scribble([h.hand, [meet, my]], 0.3, 6), "beamBc");
          sc += pth(scribble([T.hand, [meet, my]], 0.5, 6), "beamG") + pth(scribble([T.hand, [meet, my]], 0.3, 6), "beamGc");
          const r = 6 + Math.sin(t / 60) * 1.2;
          sc += pth(loop([meet - 1, my], r, 0.9), "bb") + pth(loop([meet + 1.5, my], r * 0.72, 0.8), "gg") + pth(loop([meet, my], r * 0.4, 0.5), "beamBc") +
            pth(Array.from({ length: 8 }, (_, i) => { const a = i * 0.8 + t / 90; return scribble([[meet + Math.cos(a) * r, my + Math.sin(a) * r], [meet + Math.cos(a) * (r + 5), my + Math.sin(a) * (r + 5)]], 0.4, 2); }).join(""), Math.floor(t / 83) % 2 ? "bbl" : "ggl");
        }
      }
    }
    // --- Rope: swings in on a long line, wraps him, drops to the ground; fist bump at the end
    if (t >= 4000) {
      const k = ease(seg(t, 4000, 4600));
      let rx: number, ry: number, rj = standPose(0, false, 0), rhand: P | undefined = [1, -27];
      if (t < 5200) { const a = lerp(-1.05, 0.32, k); rx = anchor[0] + Math.sin(a) * L; ry = anchor[1] + Math.cos(a) * L - 4; rj = crouchPose(); rhand = [1, -26];
        sc += pth(scribble([anchor, [rx + 1, ry - 26]], 0.3, 6), "k3"); }
      else { const d = ease(seg(t, 5200, 5600)); rx = lerp(anchor[0] + Math.sin(0.32) * L, 164, d); ry = lerp(anchor[1] + Math.cos(0.32) * L - 4, lineY, d) - Math.sin(d * Math.PI) * 10; rhand = undefined;
        if (t >= 6400) { rj = standPose(0, false, 1); rhand = [lerp(5, 12.5, ease(seg(t, 6400, 6800))), -15]; } }
      const R = hero(rx, ry, -1, rj, [-60, -4], t, rhand, true);
      sc += R.svg + ropeGear(R.head, -1);
    }
    // --- comic panels and words
    if (t < 2400) { const fade = 1 - seg(t, 2000, 2400); ov += `<g opacity="${fade.toFixed(2)}">${pth(scribble([[520, 4], [300, 256]], 0.6, 5), "panel")}</g>`; }
    if (on(t, 200, 1500)) ov += bubble(px([tx + 30, lineY - 66]), tr("降伏しろ。", "Surrender."), px([tx - 2, lineY - 50]), seg(t, 200, 400));
    if (on(t, 1500, 2000)) ov += sfx(px([hx0, lineY - 20]), "ドン", seg(t, 1500, 1600), -6, true, "THUD");
    if (on(t, 1800, 2700)) ov += bubble(px([hx0 + 22, lineY - 58]), tr("断る。", "No."), px([hx0 + 2, lineY - 28]), seg(t, 1800, 2000));
    if (on(t, 2600, 4200)) ov += sfx([420, 60], "ゴゴゴゴ", seg(t, 2600, 2750), -4, false, "RUMBLE");
    if (on(t, 4100, 5100)) ov += bubble([560, 40], tr("待たせたな！", "Sorry I'm late!"), px([anchor[0] + 60, lineY - 60]), seg(t, 4100, 4300));
    if (on(t, 4800, 5100)) ov += flash(W, H, lerp(0.95, 0.3, seg(t, 4800, 5100))) + burst(px([tx - 8, lineY - 40]), 30, 600, 48);
    if (on(t, 4800, 5800)) ov += sfx(px([tx - 30, lineY - 64]), "ドォン！", seg(t, 4800, 4950), -10, false, "BOOM");
    if (on(t, 5400, 6400)) ov += bubble(px([tx + 2, lineY - 44]), tr("まだ…終わって…ない…", "It's… not… over…"), px([tx, lineY - 6]), seg(t, 5400, 5600), 13);
    return { scene: sc, over: ov };
  };
  return cinema({ theme, lang: ln, tc: 60500, turn: true, W, H, lineY, S, cx: CX, action: 7500, hold: 3000, frame, backdrop,
    label: "A comic battle: a masked tyrant with an orange robot army fights an armoured hero, beam against beam, until a rope acrobat swings in; a panda brings tea." });
}
