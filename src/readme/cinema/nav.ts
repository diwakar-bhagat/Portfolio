// The clickable panel in the README: about / work / connect, in chalk on a blackboard.
// GitHub runs no JavaScript, but it does honour <details>: each word is a <summary> image, and opening
// it shows that word's scene (an animated SVG). The scenes star the sketch man from diwakarbhagat.com.
import { type P, loop, scribble, setSeed } from "../../components/line-figure/HeaderStory";
import { ellipse } from "../../components/line-figure/footerScene";
import { CHALK, boardTexture, chalkFilter, chalkPath, chalkWord } from "./chalk";
import { r1 } from "./kit";

export type NavKey = "about" | "work" | "connect";
const WORDS: NavKey[] = ["about", "work", "connect"];
const cp = (d: string, w = 2.6, color: string = CHALK.chalk) => chalkPath(r1(d), w, color);
const svg = (W: number, H: number, body: string, label: string, css = "") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${label}">
<title>${label}</title><style>${css}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}</style>
<defs>${chalkFilter()}</defs>${boardTexture(W, H)}${body}</svg>
`;

/** The sketch man's face, big, in chalk (centre c, radius r). */
function face(c: P, r: number, smile = 1): string {
  const hair = scribble([[c[0] - r * 0.86, c[1] - r * 0.38], [c[0] - r * 0.5, c[1] - r * 1.02], [c[0] + r * 0.1, c[1] - r * 1.08], [c[0] + r * 0.7, c[1] - r * 0.86], [c[0] + r * 0.95, c[1] - r * 0.4]], r * 0.04, 3) +
    scribble([[c[0] - r * 0.55, c[1] - r * 0.95], [c[0] - r * 0.2, c[1] - r * 0.72]], r * 0.03, 2) + scribble([[c[0] + r * 0.05, c[1] - r * 1.05], [c[0] + r * 0.32, c[1] - r * 0.78]], r * 0.03, 2);
  const eyes = loop([c[0] - r * 0.3, c[1] - r * 0.05], r * 0.09, r * 0.02) + loop([c[0] + r * 0.3, c[1] - r * 0.05], r * 0.09, r * 0.02);
  const mouth = scribble([[c[0] - r * 0.3, c[1] + r * 0.32], [c[0], c[1] + r * (0.32 + 0.18 * smile)], [c[0] + r * 0.32, c[1] + r * 0.3]], r * 0.02, 3);
  const ears = scribble(ellipse([c[0] - r * 1.02, c[1] + r * 0.05], r * 0.16, r * 0.24, 10), r * 0.02, 1) + scribble(ellipse([c[0] + r * 1.02, c[1] + r * 0.05], r * 0.16, r * 0.24, 10), r * 0.02, 1);
  return cp(scribble(ellipse(c, r, r * 1.04, 22), r * 0.03, 1) + hair + ears, 3) + cp(eyes, 3.4) + cp(mouth, 2.6);
}
const sparkle = (c: P, s: number) => scribble([[c[0], c[1] - s], [c[0] + s * 0.22, c[1] - s * 0.22], [c[0] + s, c[1]], [c[0] + s * 0.22, c[1] + s * 0.22], [c[0], c[1] + s], [c[0] - s * 0.22, c[1] + s * 0.22], [c[0] - s, c[1]], [c[0] - s * 0.22, c[1] - s * 0.22], [c[0], c[1] - s]], s * 0.05, 2);

/** One word, as a clickable label (the <summary>). */
export function navLabel(key: NavKey): string {
  setSeed(key.length * 101);
  const k = 3.4, word = chalkWord(key, 0, 0, k);
  const W = Math.ceil(word.w + 40), H = 64;
  const w = chalkWord(key, 20, 46, k);
  return svg(W, H, cp(w.d, 2.8), key);
}

/** The scene for one word: the man above, the three words below with this one circled. */
export function navScene(key: NavKey): string {
  setSeed(key.length * 977);
  const W = 830, H = 280, base = 236;
  // the words row: the chosen one gets a chalk circle that draws itself in
  const k = 3.6, gapX = 150;
  const widths = WORDS.map((w) => chalkWord(w, 0, 0, k).w);
  const total = widths.reduce((a, b) => a + b, 0) + gapX * 2;
  let x = (W - total) / 2, row = "", ring = "", sel: P = [W / 2, base];
  WORDS.forEach((wd, i) => {
    const w = chalkWord(wd, x, base, k);
    row += cp(w.d, 2.8, wd === key ? CHALK.chalk : CHALK.dim);
    if (wd === key) {
      sel = [x + widths[i] / 2, base - 14];
      const rx = widths[i] / 2 + 26, ry = 30;
      const pts = Array.from({ length: 26 }, (_, n) => { const a = -2.3 + (n / 25) * Math.PI * 2.15; return [sel[0] + Math.cos(a) * rx, sel[1] + Math.sin(a) * ry] as P; });
      ring = `<path d="${r1(scribble(pts, 1, 2))}" pathLength="1" style="fill:none;stroke:${CHALK.chalk};stroke-width:2.4;stroke-linecap:round;stroke-dasharray:1;stroke-dashoffset:1;animation:ring 700ms cubic-bezier(.4,0,.2,1) 200ms forwards" filter="url(#chalk)"/>`;
    }
    x += widths[i] + gapX;
  });
  // the man and his thing, above the chosen word
  const fc: P = [sel[0], 96];
  let scene = "", css = `@keyframes ring{to{stroke-dashoffset:0}}`;
  if (key === "about") {
    css += `@keyframes bob{50%{transform:translateY(-5px) rotate(-3deg)}}@keyframes tw{50%{opacity:.25;transform:scale(.7)}}@keyframes wave{50%{transform:rotate(18deg)}}`;
    scene = `<g style="transform-origin:${fc[0]}px ${fc[1] + 40}px;animation:bob 2.4s ease-in-out infinite">${face(fc, 36)}</g>` +
      `<g style="transform-origin:${fc[0] - 95}px ${fc[1] + 6}px;animation:tw 1.6s ease-in-out infinite">${cp(sparkle([fc[0] - 95, fc[1] + 6], 15), 2.6)}</g>` +
      `<g style="transform-origin:${fc[0] + 88}px ${fc[1] - 30}px;animation:tw 2.1s ease-in-out .5s infinite">${cp(sparkle([fc[0] + 88, fc[1] - 30], 9), 2.2)}</g>` +
      `<g style="transform-origin:${fc[0] + 70}px ${fc[1] + 40}px;animation:wave .9s ease-in-out infinite">${cp(scribble([[fc[0] + 62, fc[1] + 44], [fc[0] + 74, fc[1] + 16], [fc[0] + 80, fc[1] + 4]], 0.6, 3) + scribble([[fc[0] + 76, fc[1] + 6], [fc[0] + 86, fc[1] - 2]], 0.4, 2), 2.6)}</g>` +
      cp(scribble([[sel[0] - 64, sel[1] + 36], [sel[0] - 76, sel[1] + 46]], 0.4, 2) + scribble([[sel[0] - 52, sel[1] + 42], [sel[0] - 56, sel[1] + 52]], 0.4, 2), 2.2);
  } else if (key === "work") {
    css += `@keyframes swing{0%{transform:rotate(-5deg)}50%{transform:rotate(4deg)}100%{transform:rotate(-5deg)}}@keyframes click{0%,70%,100%{transform:translate(0,0)}80%{transform:translate(-4px,-3px)}}`;
    const fr = 66, f0: P = [fc[0] - fr, fc[1] - fr + 8];
    const frame = scribble([f0, [f0[0] + fr * 2, f0[1]], [f0[0] + fr * 2, f0[1] + fr * 2], [f0[0], f0[1] + fr * 2], f0], 1.2, 4);
    const tape = scribble([[fc[0] - 8, f0[1] - 40], [fc[0] + 14, f0[1] - 40], [fc[0] + 10, f0[1] + 10], [fc[0] - 12, f0[1] + 10], [fc[0] - 8, f0[1] - 40]], 0.8, 3);
    scene = `<g style="transform-origin:${fc[0]}px ${f0[1] - 30}px;animation:swing 3.2s ease-in-out infinite">${cp(frame, 3)}${face([fc[0], fc[1] + 12], 30)}</g>${cp(tape, 3.4)}` +
      cp(scribble([[fc[0] - 92, f0[1] + 2], [fc[0] - 82, f0[1] + 10]], 0.4, 2) + scribble([[fc[0] - 98, f0[1] + 18], [fc[0] - 86, f0[1] + 20]], 0.4, 2), 2.2) +
      `<g style="animation:click 1.8s ease-in-out infinite">${cp(scribble([[fc[0] + 86, fc[1] + 20], [fc[0] + 86, fc[1] + 44], [fc[0] + 93, fc[1] + 37], [fc[0] + 102, fc[1] + 46], [fc[0] + 106, fc[1] + 42], [fc[0] + 97, fc[1] + 34], [fc[0] + 106, fc[1] + 32], [fc[0] + 86, fc[1] + 20]], 0.4, 2), 2.4)}</g>`;
  } else {
    css += `@keyframes pop{0%{opacity:0;transform:translateY(10px) scale(.6)}60%{opacity:1;transform:translateY(-3px) scale(1.06)}100%{opacity:1;transform:none}}@keyframes float{50%{transform:translateY(-4px)}}`;
    const ic: P[] = [[fc[0] + 92, fc[1] - 62], [fc[0] + 100, fc[1] - 6], [fc[0] + 92, fc[1] + 50]];
    const li = cp(scribble([[ic[0][0] - 17, ic[0][1] - 17], [ic[0][0] + 17, ic[0][1] - 17], [ic[0][0] + 17, ic[0][1] + 17], [ic[0][0] - 17, ic[0][1] + 17], [ic[0][0] - 17, ic[0][1] - 17]], 0.6, 3) + chalkWord("in", ic[0][0] - 10, ic[0][1] + 10, 2.1).d, 2.4);
    const xx = cp(chalkWord("x", ic[1][0] - 10, ic[1][1] + 12, 4).d, 3.2);
    const gh = cp(scribble(ellipse(ic[2], 19, 19, 16), 0.5, 1) + scribble([[ic[2][0] - 8, ic[2][1] - 4], [ic[2][0] - 9, ic[2][1] - 13], [ic[2][0] - 3, ic[2][1] - 8], [ic[2][0] + 3, ic[2][1] - 8], [ic[2][0] + 9, ic[2][1] - 13], [ic[2][0] + 8, ic[2][1] - 4], [ic[2][0] + 6, ic[2][1] + 4], [ic[2][0], ic[2][1] + 6], [ic[2][0] - 6, ic[2][1] + 4], [ic[2][0] - 8, ic[2][1] - 4]], 0.4, 2) + scribble([[ic[2][0] - 2, ic[2][1] + 6], [ic[2][0] - 4, ic[2][1] + 16]], 0.3, 2), 2.4);
    scene = face([fc[0] - 30, fc[1] + 2], 34) + [li, xx, gh].map((d, i) =>
      `<g style="opacity:0;transform-origin:${ic[i][0]}px ${ic[i][1]}px;animation:pop 420ms cubic-bezier(.34,1.56,.64,1) ${300 + i * 140}ms forwards"><g style="animation:float ${2 + i * 0.4}s ease-in-out ${i * 0.3}s infinite">${d}</g></g>`).join("");
  }
  return svg(W, H, scene + row + ring, `${key}: the sketch man from diwakarbhagat.com`, css);
}

/** A small chalk icon for a link under a scene (64 x 64). */
export function navIcon(kind: "in" | "x" | "gh" | "site" | "film" | "case"): string {
  setSeed(kind.length * 313 + kind.charCodeAt(0));
  const c: P = [32, 32];
  let d = "";
  if (kind === "in") d = scribble([[14, 14], [50, 14], [50, 50], [14, 50], [14, 14]], 0.6, 3) + chalkWord("in", 21, 44, 2.2).d;
  if (kind === "x") d = chalkWord("x", 19, 46, 4.4).d;
  if (kind === "gh") d = scribble(ellipse(c, 20, 20, 16), 0.5, 1) + scribble([[24, 30], [23, 20], [29, 25], [35, 25], [41, 20], [40, 30], [38, 38], [32, 40], [26, 38], [24, 30]], 0.4, 2) + scribble([[30, 40], [28, 50]], 0.3, 2);
  if (kind === "site") d = face(c, 17).replace(/<[^>]+>/g, "") || "";
  if (kind === "film") d = scribble([[12, 18], [52, 18], [52, 46], [12, 46], [12, 18]], 0.5, 3) + [16, 24, 32, 40, 48].map((x) => scribble([[x, 20], [x + 3, 20]], 0.2, 1) + scribble([[x, 44], [x + 3, 44]], 0.2, 1)).join("") + scribble([[27, 26], [39, 32], [27, 38], [27, 26]], 0.3, 2);
  if (kind === "case") d = scribble([[14, 22], [50, 22], [50, 50], [14, 50], [14, 22]], 0.5, 3) + scribble([[24, 22], [26, 14], [38, 14], [40, 22]], 0.4, 2);
  const body = kind === "site" ? face(c, 17) : cp(d, 2.8);
  return svg(64, 64, body, kind);
}
