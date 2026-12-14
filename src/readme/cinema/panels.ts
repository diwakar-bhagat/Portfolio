// The end of the README: "cooked by" and the about / work / connect sections, as white manga panels in
// the film's own lettering (the bold Japanese and English of the speech bubbles) and pencil.
// Layout (better-layout): one size per kind of thing, so every row lines up on the same edges.
//   section tabs 240 x 76 · link buttons 196 x 64 (4 to a row = 784 + gaps) · cooked-by panels 152 x 176
import { type P, loop, scribble, setSeed, sitPose, standPose } from "../../components/line-figure/HeaderStory";
import { ellipse } from "../../components/line-figure/footerScene";
import { PAL, botSvg, bubble, cinema, css, hero, pth, r1, tr } from "./kit";
import { macSvg } from "./pages";
import stats from "../../data/ghstats.json";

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
  const border = scribble([[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]], 0.35, 4);
  return `<rect x="${x + 2.5}" y="${y + 2.5}" width="${w}" height="${h}" style="fill:${c.ink}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" style="fill:${c.paper}"/>` +
    `<path d="${r1(border)}" style="fill:none;stroke:${c.ink};stroke-width:1.6;stroke-linejoin:round"/>`;
}
const seedOf = (s: string) => [...s].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) % 99991, 7);

// ---------- the section tabs: 自己紹介 ABOUT · 作品 WORK · つながる CONNECT ----------
export type NavKey = "about" | "work" | "connect";
const TAB: Record<NavKey, [string, string]> = { about: ["自己紹介", "ABOUT"], work: ["作品", "WORK"], connect: ["つながる", "CONNECT"] };
export const TAB_W = 156, TAB_H = 46;
export function tab(key: NavKey): string {
  const [ja, en] = TAB[key];
  return doc(TAB_W, TAB_H, panel(2, 2, TAB_W - 7, TAB_H - 7, seedOf(key)) +
    `<text class="en" x="${(TAB_W - 4) / 2}" y="22" text-anchor="middle" style="font-size:14px;letter-spacing:.08em">${en}</text>` +
    `<text class="ja" x="${(TAB_W - 4) / 2}" y="35" text-anchor="middle" style="font-size:9px">${ja}</text>`, `${en} ${ja}`);
}

// ---------- the link buttons: the English bold, the Japanese under it ----------
export const CHIP_W = 128, CHIP_H = 38;
export function chip(en: string, ja: string): string {
  return doc(CHIP_W, CHIP_H, panel(2, 2, CHIP_W - 7, CHIP_H - 7, seedOf(en)) +
    `<text class="en" x="${(CHIP_W - 4) / 2}" y="18" text-anchor="middle" style="font-size:12px">${esc(en)}</text>` +
    `<text class="ja" x="${(CHIP_W - 4) / 2}" y="29" text-anchor="middle" style="font-size:8px">${esc(ja)}</text>`, `${en} (${ja})`);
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
const COOK: Record<Cook, [string, string]> = { americano: ["Americano", "アメリカーノ"], claude: ["Claude", "クロード"], llm: ["An LLM", "大規模言語モデル"], hireox: ["hireox", "ハイヤーオックス"], insee: ["Insee", "インシー"] };
export const COOK_W = 100, COOK_H = 118;
export function cookedHeader(): string {
  const W = 180, H = 40;
  return doc(W, H, panel(2, 2, W - 7, H - 7, 77) +
    `<text class="en" x="${(W - 4) / 2}" y="19" text-anchor="middle" style="font-size:12px;letter-spacing:.14em">COOKED BY</text><text class="ja" x="${(W - 4) / 2}" y="30" text-anchor="middle" style="font-size:8px">調理担当</text>`, "Cooked by");
}
export function cooked(key: Cook): string {
  const cx = (148 - 6) / 2; // the art is drawn on the original 148-wide grid, then scaled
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
  return doc(COOK_W, COOK_H, panel(2, 2, COOK_W - 7, COOK_H - 7, seedOf(key)) + `<g transform="translate(${(COOK_W - 4) / 2 - cx * 0.62} 4) scale(.62)">${art}</g>` +
    `<text class="en" x="${(COOK_W - 4) / 2}" y="${COOK_H - 26}" text-anchor="middle" style="font-size:11px">${esc(en)}</text><text class="ja" x="${(COOK_W - 4) / 2}" y="${COOK_H - 15}" text-anchor="middle" style="font-size:7.5px">${esc(ja)}</text>`, `${en} (${ja})`, extra);
}

// ---------- profile cards: what an embed would show, drawn as a manga panel that links out ----------
// GitHub strips iframes and scripts from READMEs, so a live LinkedIn / X / GitHub embed cannot run.
// These cards carry the same information and open the profile. The GitHub numbers are real, fetched
// from GitHub's public API at every build (scripts/fetch-repos.mjs).
export type Card = "linkedin" | "github" | "x";
export const CARD_W = 216, CARD_H = 104;
export function profileCard(kind: Card): string {
  const W = CARD_W, H = CARD_H;
  setSeed(seedOf(kind) + 11);
  const info: Record<Card, { site: string; ja: string; handle: string; line: string; cta: string; stat?: string }> = {
    linkedin: { site: "LinkedIn", ja: "リンクトイン", handle: "in/diwakarbhagat", line: "AI Engineer · New Delhi", cta: "Connect" },
    github: { site: "GitHub", ja: "ギットハブ", handle: "@diwakar-bhagat", line: "AI engineer, open source", cta: "Follow",
      stat: stats.repos != null ? `${stats.repos} repos · ${stats.followers} followers` : undefined },
    x: { site: "X", ja: "エックス", handle: "@Diwakarjiii", line: "Building in public", cta: "Follow" },
  };
  const i = info[kind];
  const av: P = [30, 54], r = 13; // the sketch man's head as the avatar, in pencil
  const avatar = pth(loop(av, r, 0.2), "kf") + pth(scribble([[av[0] - r * 0.85, av[1] - r * 0.4], [av[0] - r * 0.45, av[1] - r], [av[0] + r * 0.2, av[1] - r], [av[0] + r * 0.85, av[1] - r * 0.5]], 0.3, 3), "k2") +
    pth(loop([av[0] - 4, av[1] - 1], 1.2, 0.04) + loop([av[0] + 4, av[1] - 1], 1.2, 0.04), "kk") + pth(scribble([[av[0] - 4, av[1] + 5], [av[0], av[1] + 7], [av[0] + 4, av[1] + 5]], 0.08, 2), "k");
  const bar = `<rect x="2" y="2" width="${W - 7}" height="20" style="fill:${c.ink}"/><text x="10" y="16" style="font:900 11px ${JP};fill:${c.paper};letter-spacing:.04em">${esc(i.site)}</text>` +
    `<text x="${W - 12}" y="16" text-anchor="end" style="font:700 8px ${JP};fill:${c.paper};opacity:.8;letter-spacing:.1em">${esc(i.ja)}</text>`;
  const btnX = 52, btnY = H - 28, bw = 62;
  const btn = `<rect x="${btnX + 2}" y="${btnY + 2}" width="${bw}" height="17" style="fill:${c.ink}"/><rect x="${btnX}" y="${btnY}" width="${bw}" height="17" style="fill:${c.paper};stroke:${c.ink};stroke-width:1.4"/>` +
    `<text x="${btnX + bw / 2}" y="${btnY + 12}" text-anchor="middle" style="font:900 9.5px ${JP};fill:${c.ink}">${esc(i.cta)}</text>`;
  return doc(W, H, panel(2, 2, W - 7, H - 7, seedOf(kind)) + bar + avatar +
    `<text x="52" y="40" style="font:900 12px ${JP};fill:${c.ink}">Diwakar Bhagat</text>` +
    `<text x="52" y="52" style="font:700 8.5px ${JP};fill:${c.ink};opacity:.7">${esc(i.handle)}</text>` +
    `<text x="52" y="64" style="font:700 8.5px ${JP};fill:${c.ink}">${esc(i.stat ?? i.line)}</text>` + btn,
    `${i.site}: Diwakar Bhagat, ${i.handle}`);
}

// ---------- cooked stuff: what he made, as cards in the same style as the profile cards ----------
// Wide and short (420 x 80), stacked in one column: they read like a list and never wrap unevenly.
export type Made = "hireox" | "trutrace" | "insee" | "pinelabs" | "film";
export const MADE_W = 420, MADE_H = 80;
const MADE: Record<Made, { name: string; ja: string; line: string; proof: string; cta: string }> = {
  hireox: { name: "hireox", ja: "ハイヤーオックス", line: "Proof reports from your public code", proof: "a link for every line", cta: "Open" },
  trutrace: { name: "TruTrace", ja: "トゥルートレース", line: "Checks LLM answers against their sources", proof: "55/70 correct", cta: "Open" },
  insee: { name: "Insee", ja: "インシー", line: "Scribes for visually impaired students", proof: "in progress", cta: "Open" },
  pinelabs: { name: "Pine Labs × Odoo", ja: "パインラボ", line: "Card and QR payments live on Odoo 19 POS", proof: "150–200 bills / store / day", cta: "Read" },
  film: { name: "The Secret Life", ja: "映画", line: "A hand-drawn manga film on my GitHub", proof: "12 pages, English + 日本語", cta: "Watch" },
};
/** A small pencil icon for each thing (drawn on a 48 x 48 grid). */
function madeIcon(key: Made): string {
  const sq = (x0: number, y0: number, x1: number, y1: number) => scribble([[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]], 0.25, 3);
  if (key === "hireox") return pth(sq(8, 6, 40, 42), "kf") + pth(scribble([[14, 14], [34, 14]], 0.2, 2) + scribble([[14, 20], [30, 20]], 0.2, 2), "k2") + pth(scribble([[15, 31], [20, 36], [33, 25]], 0.2, 2), "beamB");
  if (key === "trutrace") return pth(scribble([[8, 10], [30, 10]], 0.2, 2) + scribble([[8, 17], [26, 17]], 0.2, 2) + scribble([[8, 24], [22, 24]], 0.2, 2), "k2") + pth(loop([30, 28], 8, 0.2), "kf") + pth(scribble([[36, 34], [42, 41]], 0.2, 2), "k3");
  if (key === "insee") return pth(scribble([[4, 24], [14, 14], [24, 11], [34, 14], [44, 24], [34, 34], [24, 37], [14, 34], [4, 24]], 0.25, 2), "kf") + pth(loop([24, 24], 7, 0.15), "kf") + pth(loop([24, 24], 3, 0.06), "kk");
  if (key === "pinelabs") return pth(sq(12, 4, 36, 44), "kf") + pth(sq(16, 9, 32, 20), "kk") + pth([0, 1, 2].map((r) => [0, 1, 2].map((cc) => loop([18 + cc * 6, 27 + r * 5.5], 1.3, 0.04)).join("")).join(""), "kk");
  return pth(sq(4, 10, 44, 38), "kf") + pth([8, 16, 24, 32, 40].map((x) => scribble([[x - 2, 13], [x + 1, 13]], 0.1, 1) + scribble([[x - 2, 35], [x + 1, 35]], 0.1, 1)).join(""), "k2") + pth(scribble([[19, 18], [30, 24], [19, 30], [19, 18]], 0.15, 2), "kk");
}
export function madeCard(key: Made): string {
  const W = MADE_W, H = MADE_H, m = MADE[key];
  setSeed(seedOf(key) + 29);
  const bar = `<rect x="2" y="2" width="${W - 7}" height="20" style="fill:${c.ink}"/><text x="10" y="16" style="font:900 11px ${JP};fill:${c.paper};letter-spacing:.04em">${esc(m.name)}</text>` +
    `<text x="${W - 12}" y="16" text-anchor="end" style="font:700 8px ${JP};fill:${c.paper};opacity:.8;letter-spacing:.1em">${esc(m.ja)}</text>`;
  const btnW = 54, btnX = W - btnW - 16, btnY = 40;
  const btn = `<rect x="${btnX + 2}" y="${btnY + 2}" width="${btnW}" height="18" style="fill:${c.ink}"/><rect x="${btnX}" y="${btnY}" width="${btnW}" height="18" style="fill:${c.paper};stroke:${c.ink};stroke-width:1.4"/>` +
    `<text x="${btnX + btnW / 2}" y="${btnY + 12.5}" text-anchor="middle" style="font:900 9.5px ${JP};fill:${c.ink}">${esc(m.cta)}</text>`;
  return doc(W, H, panel(2, 2, W - 7, H - 7, seedOf(key)) + bar + `<g transform="translate(12 25) scale(.98)">${madeIcon(key)}</g>` +
    `<text x="68" y="42" style="font:700 11px ${JP};fill:${c.ink}">${esc(m.line)}</text>` +
    `<text x="68" y="58" style="font:900 10px ${JP};fill:${c.acc}">${esc(m.proof)}</text>` + btn, `${m.name}: ${m.line} (${m.proof})`);
}
export function madeHeader(): string {
  const W = 200, H = 40;
  return doc(W, H, panel(2, 2, W - 7, H - 7, 78) +
    `<text class="en" x="${(W - 4) / 2}" y="19" text-anchor="middle" style="font-size:12px;letter-spacing:.14em">COOKED STUFF</text><text class="ja" x="${(W - 4) / 2}" y="30" text-anchor="middle" style="font-size:8px">作ったもの</text>`, "Cooked stuff");
}

/** The small header over the direct links. */
export function findHeader(): string {
  const W = 200, H = 40;
  return doc(W, H, panel(2, 2, W - 7, H - 7, 79) +
    `<text class="en" x="${(W - 4) / 2}" y="19" text-anchor="middle" style="font-size:12px;letter-spacing:.14em">FIND ME</text><text class="ja" x="${(W - 4) / 2}" y="30" text-anchor="middle" style="font-size:8px">連絡先</text>`, "Find me");
}
