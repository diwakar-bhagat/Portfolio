// The contribution snake, drawn by the site's own build instead of a GitHub Action (the account's
// Actions are locked, and this needs none): Claude sensei orange, hunting through the real
// contribution grid (src/data/contribs.json) and eating every active day, then starting again.
//
// Motion is SMIL <animateMotion> along one path (each body segment follows the head a few cells
// behind), and each eaten square empties with a CSS step at the moment the head reaches it. Both
// run on the same clock from page load, so they stay in sync.
import type { Day } from "./art";

export type Theme = "light" | "dark";
const COL: Record<Theme, { bg: string; empty: string; border: string; levels: string[]; snake: string; snakeInk: string; eye: string }> = {
  light: { bg: "#ffffff", empty: "#f2f3f4", border: "#e4e7ea", levels: ["#f2f3f4", "#d6d9dd", "#a9adb3", "#6b7078", "#3d3c3d"], snake: "#d97757", snakeInk: "#a8492b", eye: "#ffffff" },
  dark: { bg: "#0d1117", empty: "#161b22", border: "#21262d", levels: ["#161b22", "#2a3038", "#4b525c", "#8c8c86", "#c4c4be"], snake: "#e08a6a", snakeInk: "#b85a3a", eye: "#0d1117" },
};
const CELL = 12, GAP = 3, PITCH = CELL + GAP, STEP_S = 0.09, SEGMENTS = 7;

export function renderSnake(theme: Theme, days: Day[]): string {
  const c = COL[theme];
  const cols = Math.ceil(days.length / 7);
  const W = 830, gridW = cols * PITCH - GAP, x0 = Math.round((W - gridW) / 2), y0 = 14, H = y0 * 2 + 7 * PITCH - GAP;
  const center = (col: number, row: number): [number, number] => [x0 + col * PITCH + CELL / 2, y0 + row * PITCH + CELL / 2];
  // the hunt: active days column by column, snaking down one column and up the next
  const targets: [number, number][] = [];
  for (let col = 0; col < cols; col++) {
    const rows = Array.from({ length: 7 }, (_, r) => r).filter((r) => (days[col * 7 + r]?.level ?? 0) > 0);
    targets.push(...(col % 2 ? rows.reverse() : rows).map((r) => [col, r] as [number, number]));
  }
  // walk there one cell at a time (along the row first, then the column), from off the left edge
  const path: [number, number][] = [[-3, 3]];
  const eatenAt = new Map<string, number>();
  for (const [tc, tr] of targets) {
    let [cc, cr] = path[path.length - 1];
    while (cc !== tc) { cc += Math.sign(tc - cc); path.push([cc, cr]); }
    while (cr !== tr) { cr += Math.sign(tr - cr); path.push([cc, cr]); }
    eatenAt.set(`${tc},${tr}`, path.length - 1);
  }
  let [ec, er] = path[path.length - 1]; // then out past the right edge
  while (ec < cols + 3) { ec += 1; path.push([ec, er]); }
  const steps = path.length - 1, dur = steps * STEP_S + 2.5; // a short pause before it starts again
  const toPx = path.map(([col, row]) => center(col, row));
  const d = `M${toPx.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(" L")}`;
  const end = (steps * STEP_S) / dur; // the motion runs over [0, end] of the cycle, then holds off-screen
  const motion = (delaySteps: number) => {
    const k0 = 0, k1 = end;
    void k0;
    return `<animateMotion dur="${dur.toFixed(2)}s" repeatCount="indefinite" calcMode="linear" keyPoints="0;0;1;1" keyTimes="0;${((delaySteps * STEP_S) / dur).toFixed(4)};${Math.min(0.999, k1 + (delaySteps * STEP_S) / dur).toFixed(4)};1" path="${d}"/>`;
  };
  // the grid; each active square empties when the head arrives, and refills when the cycle restarts
  let grid = "", kf = "";
  days.forEach((day, i) => {
    const col = Math.floor(i / 7), row = i % 7;
    const [cx, cy] = center(col, row);
    const fill = c.levels[Math.max(0, Math.min(4, day.level))];
    const at = eatenAt.get(`${col},${row}`);
    let style = `fill:${fill}`;
    if (at !== undefined) {
      const p = ((at * STEP_S) / dur) * 100;
      const name = `e${i}`;
      kf += `@keyframes ${name}{0%,${p.toFixed(3)}%{fill:${fill}}${(p + 0.01).toFixed(3)}%,100%{fill:${c.empty}}}`;
      style += `;animation:${name} ${dur.toFixed(2)}s step-end infinite`;
    }
    grid += `<rect x="${(cx - CELL / 2).toFixed(1)}" y="${(cy - CELL / 2).toFixed(1)}" width="${CELL}" height="${CELL}" rx="2.5" style="${style};stroke:${c.border};stroke-width:.6"/>`;
  });
  // the snake: a head with eyes and a tongue, then body segments shrinking toward the tail
  let snake = "";
  for (let s = SEGMENTS - 1; s >= 0; s--) {
    const size = s === 0 ? CELL - 1 : CELL - 2 - s * 0.6;
    const body = `<rect x="${(-size / 2).toFixed(1)}" y="${(-size / 2).toFixed(1)}" width="${size.toFixed(1)}" height="${size.toFixed(1)}" rx="${(size / 2.6).toFixed(1)}" style="fill:${c.snake};stroke:${c.snakeInk};stroke-width:1"/>`;
    const face = s === 0 ? `<circle cx="-2.2" cy="-1.8" r="1.4" style="fill:${c.eye}"/><circle cx="2.2" cy="-1.8" r="1.4" style="fill:${c.eye}"/><circle cx="-2.2" cy="-1.6" r=".6" style="fill:${c.snakeInk}"/><circle cx="2.2" cy="-1.6" r=".6" style="fill:${c.snakeInk}"/>` : "";
    snake += `<g>${body}${face}${motion(s)}</g>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="An orange snake eats its way through a year of GitHub contributions">
<title>An orange snake eats its way through a year of GitHub contributions</title>
<style>${kf}@media (prefers-reduced-motion:reduce){rect{animation:none!important}}</style>
<rect width="${W}" height="${H}" fill="${c.bg}"/>${grid}${snake}
</svg>
`;
}
