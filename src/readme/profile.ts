// The GitHub profile README (github.com/diwakar-bhagat): "The Secret Life of Diwakar Bhagat", a manga
// chapter told in animated pages, read top to bottom in story order (drafts/the-secret-life.md).
// Two editions: English (README.md, shown on the profile) and 日本語 (README.ja.md), linked by
// pencil-drawn tabs. The pages are served by the site (dist/readme), so pushing the Portfolio repo
// updates the README too.
import { FRAME_H, PAL, pth, scribble, type Theme } from "./cinema/kit";
import { setSeed } from "../components/line-figure/HeaderStory";

const SITE = "https://diwakarbhagat.com";
const REPO = "https://github.com/diwakar-bhagat/diwakar-bhagat";
// page id, height, alt text — in reading order
const ORDER: [string, number, string][] = [
  ["header", FRAME_H, "Diwakar Bhagat, hand-lettered in pencil, with a small sketched man sitting on the B"],
  ["cold", FRAME_H, "He kneels in tall grass under a huge sky, a panda's paw on his shoulder"],
  ["title", FRAME_H, "The Secret Life of Diwakar Bhagat. 72 hours earlier"],
  ["ch1", FRAME_H, "Chapter 1, Showdown at noon: a standoff with an orange robot; another robot runs off with his pencil"],
  ["ch2", FRAME_H, "Chapter 2, Bullet time: he bends back as slow bullets pass; an agent drops a cherry petal"],
  ["ch3", FRAME_H, "Chapter 3, The duel: a katana duel with a panda samurai under a cherry branch"],
  ["sea", FRAME_H, "Dusk: he sits alone on a rock by the sea"],
  ["ch4", FRAME_H, "Chapter 4, The battle of steel: beam against beam with Iron Mask, who is erasing the line"],
  ["face", FRAME_H, "The iron mask cracks: under it is his own face, half in shadow"],
  ["answer", FRAME_H, "He gives his shadow self the pencil; the line redraws itself; a panda brings tea"],
  ["credits", FRAME_H, "Credits: Diwakar Bhagat bows, Claude sensei bows"],
  ["footer", FRAME_H, "After the credits: iron horns push up through the line again. To be continued"],
];
export const PAGES = ORDER.map(([id]) => id);

/** The film's facts, for the /movie page and its structured data. */
export const FILM = {
  title: "The Secret Life of Diwakar Bhagat",
  titleJa: "ディワカル・バガットの秘密の人生",
  released: "2026-12-08",
  runtime: "PT1M45S",
  pages: ORDER,
  details: [
    ["Released", "8 December 2026, on GitHub"],
    ["Runtime", "About 1 min 45 s (timecode), read as a 12-page chapter"],
    ["Genre", "Animation, action, drama"],
    ["Language", "English, 日本語"],
    ["Format", "Hand-drawn animated SVG manga, drawn by code"],
    ["Studio", "Diwakar Bhagat Productions"],
  ] as [string, string][],
  cast: [
    ["Diwakar Bhagat", "director, writer, the sketch man"],
    ["Claude sensei", "co-creator, the orange bot"],
    ["The Panda", "samurai, then friend"],
    ["Rope", "the masked acrobat"],
    ["Iron Mask", "the tyrant erasing the line"],
    ["The Orange Gang", "thieves, gunslingers, agents"],
  ] as [string, string][],
  tags: ["#TheSecretLifeOfDiwakarBhagat", "#GitHubMovie", "#DiwakarBhagatProductions"],
};

/** A pencil-drawn language tab (EN / 日本語), lit when it is the edition being read. */
export function tabSvg(label: string, active: boolean, theme: Theme): string {
  const c = PAL[theme], w = 96, h = 34;
  setSeed(label.length * 31 + (active ? 7 : 3));
  const box = scribble([[3, 3], [w - 3, 3], [w - 3, h - 3], [3, h - 3], [3, 3]], 0.4, 3);
  const under = active ? pth(scribble([[16, h - 8], [w - 16, h - 8]], 0.3, 3), "k3") : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${label}">
<style>path{fill:none;stroke-linecap:round;stroke-linejoin:round}.k{stroke:${c.ink};stroke-width:1.4}.k3{stroke:${c.acc};stroke-width:2.4}
text{font:800 13px "Hiragino Sans","Yu Gothic","Meiryo","Noto Sans CJK JP",sans-serif;fill:${c.ink}}</style>
<rect width="${w}" height="${h}" fill="${c.paper}"/>${pth(box, "k")}${under}<text x="${w / 2}" y="${h / 2 + 1}" text-anchor="middle" dominant-baseline="central" opacity="${active ? 1 : 0.55}">${label}</text>
</svg>
`;
}

/**
 * A version for the image URLs. GitHub's image proxy caches each URL, so a new build must use new
 * URLs or the README keeps showing the old pictures.
 */
const V = Date.now().toString(36);
export function profileReadme(): string {
  const img = (file: string, alt: string, w: number, h: number) => `<img src="${SITE}/readme/${file}?v=${V}" alt="${alt}" width="${w}" height="${h}">`;
  const picture = (name: string, h: number, alt: string, href = SITE) => `<a href="${href}"><picture>
  <source media="(prefers-color-scheme: dark)" srcset="${SITE}/readme/${name}-dark.svg?v=${V}">
  <img src="${SITE}/readme/${name}-light.svg?v=${V}" alt="${alt}" width="830" height="${h}">
</picture></a>`;
  // the clickable panel: each word opens its chalk scene (GitHub's <details>, no JavaScript needed)
  const nav = (key: string, w: number, alt: string, extra = "") => `<details>
<summary>${img(`nav-${key}.svg`, key, w, 64)}</summary>

${img(`nav-${key}-scene.svg`, alt, 830, 280)}
${extra}
</details>`;
  const link = (href: string, file: string, alt: string, size = 64) => `<a href="${href}">${img(file, alt, size, size)}</a>`;
  // the garden: a year of commits, grown and watered by the panda (after the credits, before the cliffhanger)
  const garden = picture("garden", 167, "A panda waters a garden grown from a year of GitHub contributions, then falls asleep", "https://github.com/diwakar-bhagat");
  const chips = (list: [string, string][]) => `<p>${list.map(([word, href]) => `<a href="${href}">${img(`chip-${word.replace(/ /g, "-")}.svg`, word, CHIP_W[word] ?? 120, 52)}</a>`).join(" ")}</p>`;
  const [head, ...rest] = ORDER;
  return `${picture(head[0], head[1], head[2])}

${nav("about", NAV_W.about, "about: the sketch man waves, sparkles around him", chips(ABOUT))}
${nav("work", NAV_W.work, "work: the sketch man's portrait taped up, a cursor clicking it", chips(WORK))}
${nav("connect", NAV_W.connect, "connect: LinkedIn, X and GitHub pop up beside the sketch man", chips(CONNECT))}

<p align="center">${img("fuel.svg", "fuelled by", 830, 58)}</p>
<p align="center">${link(SITE, "fuel-americano.svg", "americano", 160)} ${link("https://claude.ai", "fuel-claude.svg", "claude", 160)} ${link(SITE, "fuel-llm.svg", "llm", 160)} ${link("https://hireox.in", "fuel-hireox.svg", "hireox", 160)} ${link("https://insee.in", "fuel-insee.svg", "insee", 160)}</p>

${rest.map(([id, h, alt]) => (id === "footer" ? garden + "\n\n" : "") + picture(id, h, alt, id === "title" || id === "credits" ? `${SITE}/movie` : SITE)).join("\n\n")}

<!-- The Secret Life of Diwakar Bhagat. Generated from github.com/diwakar-bhagat/Portfolio (src/readme). Edit there, not here. -->
`;
}
/** The links under each scene (word, address). */
export const ABOUT: [string, string][] = [["about me", SITE], ["resume", `${SITE}/resume.pdf`], ["the film", `${SITE}/movie`]];
export const WORK: [string, string][] = [["hireox", "https://hireox.in"], ["trutrace", "https://trutrace.pages.dev"], ["insee", "https://insee.in"],
  ["pine labs", `${SITE}/work/pine-labs-odoo`], ["zenzebra", "https://zenzebra.in"], ["the film", `${SITE}/movie`]];
export const CONNECT: [string, string][] = [["linkedin", "https://www.linkedin.com/in/diwakarbhagat"], ["x", "https://x.com/Diwakarjiii"], ["github", "https://github.com/diwakar-bhagat"],
  ["reddit", "https://www.reddit.com/user/D_SLimSHady/"], ["email", "mailto:diwakarbhagat.pro@gmail.com"], ["website", SITE]];
/** Chip widths, filled in by the build (each chip is as wide as its word). */
export const CHIP_W: Record<string, number> = {};
/** Label widths (the nav label images are as wide as their word). */
export const NAV_W: Record<string, number> = { about: 0, work: 0, connect: 0 };
