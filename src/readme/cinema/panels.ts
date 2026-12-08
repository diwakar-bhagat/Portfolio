// The end of the README: "cooked by" and the about / work / connect sections, as white manga panels in
// the film's own lettering (the bold Japanese and English of the speech bubbles) and pencil.
// Layout (better-layout): one size per kind of thing, so every row lines up on the same edges.
//   section tabs 240 x 76 · link buttons 196 x 64 (4 to a row = 784 + gaps) · cooked-by panels 152 x 176
import { type P, loop, scribble, setSeed, sitPose, standPose } from "../../components/line-figure/HeaderStory";
import { ellipse } from "../../components/line-figure/footerScene";
import { PAL, botSvg, bubble, cinema, css, hero, pth, r1, tr } from "./kit";
import { macSvg } from "./pages";

const c = PAL.light; // manga panels are white paper and ink, in both GitHub themes
const JP = `'Hiragino Sans','Hiragino Kaku Gothic ProN','Yu Gothic','Meiryo','Noto Sans CJK JP','Noto Sans JP',sans-serif`;
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const doc = (W: number, H: number, body: string, label: string, extra = "") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(label)}">
<title>${esc(label)}</title><style>${css(c)}
.en{font:900 ${17}px ${JP};fill:${c.ink};letter-spacing:.02em}.ja{font:700 11px ${JP};fill:${c.ink};opacity:.75;letter-spacing:.12em}
${extra}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}</style>${body}</svg>
`;
/** A manga panel: a solid ink block offset behind, white paper, a scribbled ink border. */
function panel(x: number, y: number, w: number, h: number, seed: number) {
  setSeed(seed);
  const border = scribble([[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]], 0.5, 4);
  return `<rect x="${x + 5}" y="${y + 5}" width="${w}" height="${h}" style="fill:${c.ink}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" style="fill:${c.paper}"/>` +
    `<path d="${r1(border)}" style="fill:none;stroke:${c.ink};stroke-width:2.4;stroke-linejoin:round"/>`;
}
const seedOf = (s: string) => [...s].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) % 99991, 7);

// ---------- the section tabs: 自己紹介 ABOUT · 作品 WORK · つながる CONNECT ----------
export type NavKey = "about" | "work" | "connect";
const TAB: Record<NavKey, [string, string]> = { about: ["自己紹介", "ABOUT"], work: ["作品", "WORK"], connect: ["つながる", "CONNECT"] };
export const TAB_W = 240, TAB_H = 76;
export function tab(key: NavKey): string {
  const [ja, en] = TAB[key];
  return doc(TAB_W, TAB_H, panel(3, 3, TAB_W - 12, TAB_H - 12, seedOf(key)) +
    `<text class="en" x="${(TAB_W - 6) / 2}" y="38" text-anchor="middle" style="font-size:22px">${en}</text>` +
    `<text class="ja" x="${(TAB_W - 6) / 2}" y="56" text-anchor="middle" style="font-size:12px">${ja}</text>`, `${en} ${ja}`);
}

// ---------- the link buttons: the English bold, the Japanese under it ----------
export const CHIP_W = 196, CHIP_H = 64;
export function chip(en: string, ja: string): string {
  return doc(CHIP_W, CHIP_H, panel(3, 3, CHIP_W - 12, CHIP_H - 12, seedOf(en)) +
    `<text class="en" x="${(CHIP_W - 6) / 2}" y="30" text-anchor="middle">${esc(en)}</text>` +
    `<text class="ja" x="${(CHIP_W - 6) / 2}" y="46" text-anchor="middle">${esc(ja)}</text>`, `${en} (${ja})`);
}

// ---------- the scene each section opens: the sketch man in pencil, a speech bubble ----------
export function scene(key: NavKey): string {
  const W = 830, H = 280, lineY = 236, S = 2.6, CX = 160;
  const toP = (p: P): P => [W / 2 + (p[0] - CX) * S, lineY + (p[1] - lineY) * S];
  const frame = (t: number) => {
    let sc = "", ov = "";
    if (key === "about") { // he waves; sparkles around him
      const wave = Math.sin(t / 140);
      const h = hero(150, lineY, 1, standPose(0, false, 0), [40, 0], t, [7 + wave * 2, -27 - Math.abs(wave) * 2]);
      sc += h.svg;
      for (const [x, y, r] of [[128, lineY - 30, 3.4], [176, lineY - 38, 2.4], [172, lineY - 14, 1.8]] as [number, number, number][]) {
        const k = 0.6 + 0.4 * Math.sin(t / 200 + x);
        sc += pth(scribble([[x, y - r * k], [x + r * 0.25, y - r * 0.25], [x + r * k, y], [x + r * 0.25, y + r * 0.25], [x, y + r * k], [x - r * 0.25, y + r * 0.25], [x - r * k, y], [x - r * 0.25, y - r * 0.25], [x, y - r * k]], 0.05, 1), "k2");
      }
      ov += bubble(toP([190, lineY - 42]), tr("はじめまして！", "Nice to meet you!"), toP([153, lineY - 30]), 1, 16);
    } else if (key === "work") { // he points at his work pinned to the wall: a frame with the film's title card in it
      const h = hero(116, lineY, 1, standPose(0, false, 1), [60, -10], t, [10, -22 + Math.sin(t / 300)]);
      sc += h.svg;
      const fx = 146, fy = lineY - 44, sway = Math.sin(t / 500) * 0.04;
      sc += `<g transform="rotate(${(sway * 57).toFixed(1)} ${fx + 20} ${fy - 6})">` + pth(scribble([[fx, fy], [fx + 40, fy], [fx + 40, fy + 28], [fx, fy + 28], [fx, fy]], 0.15, 3), "kf") +
        pth(scribble([[fx + 4, fy + 4], [fx + 36, fy + 4], [fx + 36, fy + 24], [fx + 4, fy + 24], [fx + 4, fy + 4]], 0.1, 2), "kk") +
        pth(scribble([[fx + 10, fy + 14], [fx + 30, fy + 14]], 0.05, 2), "beamBc") + `</g>` +
        pth(scribble([[fx + 20, fy - 6], [fx + 20, fy - 14]], 0.1, 2), "k2") + pth(loop([fx + 20, fy - 15], 1.4, 0.05), "kk");
      sc += macSvg(214, lineY, t, 0, 1.1);
      ov += bubble(toP([200, lineY - 52]), tr("これ、ぼくが作った！", "I made these!"), toP([120, lineY - 30]), 1, 16);
    } else { // he sends paper planes off: one for each place you can find him
      const h = hero(120, lineY, 1, sitPose(t / 300, 0), [60, -20], t);
      sc += h.svg;
      for (let i = 0; i < 3; i++) {
        const k = ((t / 2400) + i / 3) % 1, x = 130 + k * 140, y = lineY - 20 - k * 26 - Math.sin(k * Math.PI * 2 + i) * 4;
        sc += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(-12 + Math.sin(k * 6) * 6).toFixed(1)})">` +
          pth(scribble([[6, 0], [-5, -3], [-3, 0.2], [6, 0]], 0.08, 1) + scribble([[-3, 0.2], [-4.6, 2], [6, 0]], 0.08, 1), "kf") + `</g>`;
      }
      ov += bubble(toP([196, lineY - 50]), tr("つながろう！", "Let's connect!"), toP([124, lineY - 22]), 1, 16);
    }
    return { scene: sc, over: ov };
  };
  return cinema({ theme: "light", lang: "both", W, H, lineY, S, cx: CX, action: 2400, hold: 0, holdDrawings: 1, frame, backdrop: "", frameH: H,
    label: { about: "He waves: nice to meet you!", work: "He points at his work pinned on the wall, Mr Mac beside him", connect: "He sends paper planes off: let's connect!" }[key] });
}

// ---------- cooked by: five panels, like the logos before a film ----------
export type Cook = "americano" | "claude" | "llm" | "hireox" | "insee";
const COOK: Record<Cook, [string, string]> = { americano: ["Americano", "アメリカーノ"], claude: ["Claude", "クロード"], llm: ["An LLM", "大規模言語モデル"], hireox: ["HireOX", "ハイヤーオックス"], insee: ["Insee", "インシー"] };
export const COOK_W = 148, COOK_H = 176;
export function cookedHeader(): string {
  const W = 830, H = 60;
  setSeed(51);
  return doc(W, H, panel(180, 3, W - 372, H - 12, 77) + `<path d="${r1(scribble([[110, 26], [300, 26]], 0.5, 5))}" style="fill:none;stroke:${c.ink};stroke-width:1.6"/><path d="${r1(scribble([[530, 26], [720, 26]], 0.5, 5))}" style="fill:none;stroke:${c.ink};stroke-width:1.6"/>` +
    `<text class="en" x="${W / 2 - 2}" y="28" text-anchor="middle" style="font-size:20px">COOKED BY</text><text class="ja" x="${W / 2 - 2}" y="44" text-anchor="middle">調理担当</text>`, "Cooked by");
}
export function cooked(key: Cook): string {
  const W = COOK_W, H = COOK_H, cx = (W - 6) / 2;
  setSeed(seedOf(key) + 3);
  let art = "", extra = "";
  if (key === "americano") {
    extra = `@keyframes steam{0%{opacity:0;transform:translateY(6px)}40%{opacity:.8}100%{opacity:0;transform:translateY(-12px)}}`;
    art = pth(scribble([[50, 58], [98, 58], [94, 104], [54, 104], [50, 58]], 0.5, 3), "kf") + pth(scribble(ellipse([104, 76], 9, 12, 12).filter((p) => p[0] > 98), 0.4, 1), "k2") +
      pth(scribble([[44, 110], [104, 110]], 0.4, 3), "k2") + `<path d="M58 72 H90 V100 H58 Z" style="fill:#5a3a2a;opacity:.85"/>` +
      [60, 74, 88].map((x, i) => `<g style="animation:steam 2.4s ease-in-out ${i * 0.6}s infinite">${pth(scribble([[x, 50], [x - 4, 42], [x + 3, 34], [x - 2, 26]], 0.4, 2), "kt")}</g>`).join("");
  } else if (key === "claude") {
    extra = `@keyframes hop{50%{transform:translateY(-4px)}}`;
    art = `<g style="animation:hop 1.6s ease-in-out infinite"><g transform="translate(${cx} 108) scale(4.2) translate(${-cx} -108)">${botSvg(cx, 108, 1, 0, false, 900)}</g></g>`;
  } else if (key === "llm") {
    extra = `@keyframes flick{0%,100%{opacity:.25}50%{opacity:1}}`;
    const pins = [54, 66, 78, 90].map((v) => scribble([[v + 4, 44], [v + 4, 36]], 0.2, 1) + scribble([[v + 4, 104], [v + 4, 112]], 0.2, 1) + scribble([[48, v + 8], [40, v + 8]], 0.2, 1) + scribble([[104, v + 8], [112, v + 8]], 0.2, 1)).join("");
    art = pth(scribble([[48, 44], [104, 44], [104, 104], [48, 104], [48, 44]], 0.4, 3) + pins, "k2") +
      [[62, 62], [80, 58], [92, 74], [64, 88], [86, 92]].map(([x, y], i) => `<g style="animation:flick ${1 + (i % 3) * 0.4}s ease-in-out ${i * 0.25}s infinite">${pth(loop([x, y], 2.8, 0.2), i % 2 ? "bb" : "kk")}</g>`).join("");
  } else if (key === "hireox") {
    extra = `@keyframes tick{0%,40%{stroke-dashoffset:1}70%,100%{stroke-dashoffset:0}}`;
    art = pth(scribble([[44, 40], [108, 40], [108, 108], [44, 108], [44, 40]], 0.4, 3), "kf") + pth(scribble([[54, 56], [96, 56]], 0.3, 2) + scribble([[54, 68], [88, 68]], 0.3, 2), "k2") +
      `<path d="${r1(scribble([[58, 88], [68, 98], [94, 76]], 0.3, 2))}" pathLength="1" style="fill:none;stroke:${c.acc};stroke-width:4;stroke-linecap:round;stroke-dasharray:1;animation:tick 2.6s ease-in-out infinite"/>`;
  } else {
    extra = `@keyframes lid{0%,86%,100%{transform:scaleY(1)}92%{transform:scaleY(.1)}}`;
    art = `<g style="transform-origin:${cx}px 74px;animation:lid 3.2s ease-in-out infinite">` + pth(scribble([[40, 74], [58, 54], [cx, 48], [94, 54], [112, 74], [94, 94], [cx, 100], [58, 94], [40, 74]], 0.4, 2), "kf") +
      pth(loop([cx, 74], 12, 0.3), "kf") + pth(loop([cx, 74], 5, 0.1), "kk") + `</g>`;
  }
  const [en, ja] = COOK[key];
  return doc(W, H, panel(3, 3, W - 12, H - 12, seedOf(key)) + art +
    `<text class="en" x="${cx}" y="140" text-anchor="middle">${esc(en)}</text><text class="ja" x="${cx}" y="156" text-anchor="middle">${esc(ja)}</text>`, `${en} (${ja})`, extra);
}
