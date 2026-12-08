// Chalk on a blackboard: the look of the clickable "about / work / connect" panel and the mecha mask.
// Strokes are the same scribbled pencil lines, roughened by an SVG filter (fractal noise displacing
// the line and eating holes in it), in a warm chalk cream on near-black.
import { type P, loop, scribble } from "../../components/line-figure/HeaderStory";
import { pth } from "./kit";

export const CHALK = { board: "#1b1b1b", chalk: "#fff4e4", dim: "#e3d6c4", red: "#ee6f52", blue: "#8cc0ff" };

/** The filter: wobble the line a little, then bite grain out of it. */
export const chalkFilter = (id = "chalk", seed = 3) => `<filter id="${id}" x="-10%" y="-10%" width="120%" height="120%">
<feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="${seed}" result="n"/>
<feDisplacementMap in="SourceGraphic" in2="n" scale="1.8" xChannelSelector="R" yChannelSelector="G" result="d"/>
<feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="1" seed="${seed + 7}" result="g"/>
<feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.1 1.6" result="mask"/>
<feComposite in="d" in2="mask" operator="in"/>
</filter>`;
/** A faint board texture behind everything. */
export const boardTexture = (W: number, H: number) => `<filter id="board"><feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="3" seed="11"/>
<feColorMatrix type="matrix" values="0 0 0 0 0.12  0 0 0 0 0.12  0 0 0 0 0.12  0 0 0 0.25 0"/></filter>
<rect width="${W}" height="${H}" fill="${CHALK.board}"/><rect width="${W}" height="${H}" filter="url(#board)"/>`;

// lowercase single-stroke letters on a 10-unit cap height (x-height 6), baseline at 10
export const LOWER: Record<string, { w: number; s: P[][]; dot?: P }> = {
  a: { w: 5.2, s: [[[5, 5], [3, 4], [1, 5], [0, 7.5], [1, 9.6], [3, 10], [5, 8.5]], [[5.2, 4], [5.2, 10]]] },
  b: { w: 5.2, s: [[[0, 0], [0, 10]], [[0, 6], [2, 4.2], [4.2, 4.6], [5.2, 7], [4.2, 9.5], [2, 10], [0, 8.6]]] },
  c: { w: 4.6, s: [[[4.6, 5.2], [3, 4], [1, 4.8], [0, 7], [1, 9.4], [3, 10], [4.6, 9]]] },
  e: { w: 5, s: [[[0.2, 7], [5, 7], [4.4, 5], [2.6, 4], [0.8, 4.9], [0, 7], [0.9, 9.4], [3, 10], [4.8, 9.2]]] },
  k: { w: 5, s: [[[0, 0], [0, 10]], [[4.6, 4], [0, 7.4]], [[1.7, 6.3], [5, 10]]] },
  n: { w: 5, s: [[[0, 4], [0, 10]], [[0, 6], [1.6, 4.3], [3.8, 4.2], [5, 5.5], [5, 10]]] },
  o: { w: 5.4, s: [[[2.7, 4], [0.7, 4.9], [0, 7], [0.8, 9.3], [2.7, 10], [4.6, 9.3], [5.4, 7], [4.6, 4.8], [2.7, 4]]] },
  r: { w: 3.8, s: [[[0, 4], [0, 10]], [[0, 6.2], [1.6, 4.4], [3.8, 4.1]]] },
  t: { w: 4, s: [[[1.5, 1.4], [1.5, 9], [2.4, 10], [4, 9.6]], [[0, 4.2], [3.7, 4.2]]] },
  u: { w: 5, s: [[[0, 4], [0, 8.4], [1.2, 9.8], [3.2, 9.9], [5, 8]], [[5, 4], [5, 10]]] },
  w: { w: 6.4, s: [[[0, 4], [1.6, 10], [3.2, 6], [4.8, 10], [6.4, 4]]] },
  i: { w: 1, s: [[[0.5, 4], [0.5, 10]]], dot: [0.5, 1.8] },
  x: { w: 5, s: [[[0, 4], [5, 10]], [[5, 4], [0, 10]]] },
  m: { w: 7.6, s: [[[0, 4], [0, 10]], [[0, 5.8], [1.4, 4.2], [3, 4.4], [3.8, 5.8], [3.8, 10]], [[3.8, 5.8], [5.2, 4.2], [6.8, 4.4], [7.6, 5.8], [7.6, 10]]] },
  l: { w: 1.6, s: [[[0.4, 0], [0.4, 9], [1.6, 10]]] },
  d: { w: 5.2, s: [[[5.2, 0], [5.2, 10]], [[5.2, 6], [3.2, 4.2], [1, 4.6], [0, 7], [1, 9.5], [3.2, 10], [5.2, 8.6]]] },
  h: { w: 5, s: [[[0, 0], [0, 10]], [[0, 6], [1.6, 4.3], [3.8, 4.2], [5, 5.5], [5, 10]]] },
  s: { w: 4.4, s: [[[4.2, 4.8], [2.4, 4], [0.6, 4.6], [0.6, 6.4], [3.8, 7.4], [4.2, 9.2], [2.2, 10], [0, 9.2]]] },
  f: { w: 3.8, s: [[[3.8, 0.6], [2.4, 0], [1.2, 0.8], [1.2, 10]], [[0, 4.2], [3.4, 4.2]]] },
  y: { w: 5, s: [[[0, 4], [2.4, 9.6]], [[5, 4], [2.2, 12.2], [1, 13.6], [-0.4, 13.4]]] },
  g: { w: 5.2, s: [[[5, 5], [3, 4], [1, 5], [0, 7], [1, 8.8], [3, 9], [5, 8]], [[5.2, 4], [5.2, 12], [4.2, 13.6], [2, 14], [0, 13]]] },
  p: { w: 5.2, s: [[[0, 4], [0, 14]], [[0, 5.6], [2, 4.1], [4.2, 4.5], [5.2, 7], [4.2, 9.5], [2, 10], [0, 8.6]]] },
  z: { w: 4.8, s: [[[0, 4.2], [4.8, 4.2], [0, 10], [4.8, 10]]] },
  v: { w: 5, s: [[[0, 4], [2.5, 10], [5, 4]]] },
};
/** Write a word in chalk; returns the path data and its width. `k` = px per unit. */
export function chalkWord(word: string, x: number, base: number, k: number, gap = 1.5) {
  let d = "", cx = x;
  for (const ch of word) {
    const g = LOWER[ch]; if (!g) { cx += 4 * k; continue; }
    for (const s of g.s) d += scribble(s.map(([u, v]) => [cx + u * k, base - (10 - v) * k] as P), 0.18, 3);
    if (g.dot) d += loop([cx + g.dot[0] * k, base - (10 - g.dot[1]) * k], 0.5 * k, 0.05);
    cx += (g.w + gap) * k;
  }
  return { d, w: cx - x - gap * k };
}
export const chalkPath = (d: string, w = 2.6, color: string = CHALK.chalk, filter = "chalk") =>
  d ? `<path d="${d}" style="fill:none;stroke:${color};stroke-width:${(w * 1.55).toFixed(1)};stroke-linecap:round;stroke-linejoin:round" filter="url(#${filter})"/>` : "";
export { pth };
