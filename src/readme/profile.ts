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
  ["header", FRAME_H, "Diwakar Bhagat, AI engineer in New Delhi: his name hand-lettered in pencil, a small sketched man sitting on the B, a katana in the line, cherry petals blowing"],
  ["cold", FRAME_H, "Cold open, a thunderstorm: he kneels in the rain and wishes he were stronger; a subtitle answers, I can fix you"],
  ["title", FRAME_H, "Title card: The Secret Life of Diwakar Bhagat, a Diwakar Bhagat production. 72 hours earlier"],
  ["ch1", FRAME_H, "Chapter 1, Showdown at noon: a ghost town, a church bell, a standoff with an orange robot while another runs off with his pencil"],
  ["ch2", FRAME_H, "Chapter 2, Bullet time: a rooftop under a green storm sky; he bends back as slow bullets pass and one shatters a concrete pillar"],
  ["ch3", FRAME_H, "Chapter 3, The duel: a shoreline at dawn, his wooden oar against a panda samurai's katana; the reeds fall where the blade went"],
  ["sea", FRAME_H, "A wind-swept sea cliff: the gang comes at him with axes and swords, and he shows open, empty hands"],
  ["ch4", FRAME_H, "Chapter 4, The battle of steel: beam against beam with Iron Mask, who is erasing the line"],
  ["face", FRAME_H, "The iron mask cracks: under it is his own face, half in shadow"],
  ["answer", FRAME_H, "An anime impact frame: he and his shadow self hold the pencil, a giant red kanji for draw, a white flash redraws the line; then a panda brings tea"],
  ["credits", FRAME_H, "Credits: Diwakar Bhagat bows, Claude sensei bows, then Mr Mac, the panda, Rope, Iron Mask and the gang"],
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
  const slug = (en: string) => en.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  // buttons, three to a row, centred: every row shares the same edges
  const links = (list: [string, string, string][]) => {
    const rows: string[] = [];
    for (let i = 0; i < list.length; i += 4) rows.push(list.slice(i, i + 4).map(([en, , href]) => `<a href="${href}">${img(`chip-${slug(en)}.svg`, en, 128, 38)}</a>`).join(" "));
    return `<p align="center">${rows.join("<br>")}</p>`;
  };
  const buttons = (list: [string, string, string][]) => {
    const rows: string[] = [];
    for (let i = 0; i < list.length; i += 3) rows.push(list.slice(i, i + 3).map(([en, , href]) => `<a href="${href}">${img(`chip-${slug(en)}.svg`, en, 128, 38)}</a>`).join(" "));
    return `<p align="center">${rows.join("<br>")}</p>`;
  };
  // a section: a manga-panel tab that opens its scene and its buttons (GitHub's <details>, no JavaScript)
  const section = (key: string, alt: string, list: [string, string, string][]) => `<div align="center"><details>
<summary>${img(`tab-${key}.svg`, key, 156, 46)}</summary>

<p align="center"><a href="${SCENE_LINK[key]}">${img(`scene-${key}.svg`, alt, 560, 189)}</a></p>
${key === "connect" ? cards() : ""}
${buttons(list)}
</details></div>`;
  // shown at 124 x 147 (drawn at 148 x 176, so they stay crisp): five fit on one row even in a narrow column
  // connect: profile cards that open each profile (an embed cannot run in a README; these show what one would)
  const cards = () => `<p align="center">${CARDS.map(([kind, href, alt]) => `<a href="${href}">${img(`card-${kind}.svg`, alt, 216, 104)}</a>`).join("<br>")}</p>`; // stacked: they never wrap unevenly
  const cook = (key: string, alt: string, href: string) => `<a href="${href}">${img(`cooked-${key}.svg`, alt, 100, 118)}</a>`;
  const [head, ...rest] = ORDER;
  const garden = picture("garden", 167, "A panda waters a garden grown from a year of GitHub contributions, then falls asleep", "https://github.com/diwakar-bhagat");
  // the contribution snake, drawn by the site's build from the real calendar (src/readme/snake.ts)
  const snake = picture("snake", 133, "An orange snake eats its way through a year of GitHub contributions", "https://github.com/diwakar-bhagat");
  return `${picture(head[0], head[1], head[2])}

${rest.map(([id, h, alt]) => (id === "footer" ? snake + "\n\n" : "") + picture(id, h, alt, id === "title" || id === "credits" ? `${SITE}/movie` : SITE)).join("\n\n")}

<p align="center">${img("made.svg", "Cooked stuff", 200, 40)}</p>
<p align="center">${MADE_LINKS.map(([key, href, alt]) => `<a href="${href}">${img(`made-${key}.svg`, alt, 420, 80)}</a>`).join("<br>")}</p>

<p align="center">${img("find.svg", "Find me", 200, 40)}</p>
${links(LINKS)}

<!-- The Secret Life of Diwakar Bhagat. Generated from github.com/diwakar-bhagat/Portfolio (src/readme). Edit there, not here. -->
`;
}
const LINKEDIN = "https://www.linkedin.com/in/diwakarbhagat";
/** Cooked stuff: what he made, in reading order, each card opening the thing itself. */
const MADE_LINKS: [string, string, string][] = [
  ["hireox", "https://hireox.in", "hireox: proof reports from your public code, with a link for every line"],
  ["trutrace", "https://trutrace.pages.dev", "TruTrace: checks LLM answers against their sources, 55 of 70 correct"],
  ["insee", "https://insee.in", "Insee: verified scribes for visually impaired exam candidates"],
  ["pinelabs", `${SITE}/work/pine-labs-odoo`, "Pine Labs on Odoo 19 POS: payments live, 150 to 200 bills per store per day"],
  ["film", `${SITE}/movie`, "The Secret Life of Diwakar Bhagat: a hand-drawn manga film"],
];
/** Where each section's scene leads when clicked: about → LinkedIn, work → the portfolio. */
const SCENE_LINK: Record<string, string> = { about: LINKEDIN, work: SITE, connect: "https://github.com/diwakar-bhagat" };
const CARDS: [string, string, string][] = [["linkedin", LINKEDIN, "LinkedIn: Diwakar Bhagat"], ["github", "https://github.com/diwakar-bhagat", "GitHub: Diwakar Bhagat"], ["x", "https://x.com/Diwakarjiii", "X: Diwakar Bhagat"]];
/** The direct links at the end of the README: English, Japanese, address. Four to a row. */
export const LINKS: [string, string, string][] = [
  ["LinkedIn", "リンクトイン", LINKEDIN], ["X", "エックス", "https://x.com/Diwakarjiii"], ["Reddit", "レディット", "https://www.reddit.com/user/D_SLimSHady/"], ["YouTube", "ユーチューブ", "https://www.youtube.com/@Dipu-2005"],
  ["GitHub", "ギットハブ", "https://github.com/diwakar-bhagat"], ["Email", "メール", "mailto:diwakarbhagat.pro@gmail.com"], ["Website", "ウェブサイト", SITE], ["Resume", "履歴書", `${SITE}/resume.pdf`],
];
/** The buttons in each section: English, Japanese, address. */
export const ABOUT: [string, string, string][] = [["About me", "自己紹介", LINKEDIN], ["Resume", "履歴書", `${SITE}/resume.pdf`], ["The film", "映画", `${SITE}/movie`]];
export const WORK: [string, string, string][] = [["Portfolio", "ポートフォリオ", SITE], ["hireox", "ハイヤーオックス", "https://hireox.in"], ["TruTrace", "トゥルートレース", "https://trutrace.pages.dev"], ["Insee", "インシー", "https://insee.in"],
  ["Pine Labs", "パインラボ", `${SITE}/work/pine-labs-odoo`], ["ZenZebra", "ゼンゼブラ", "https://zenzebra.in"]];
export const CONNECT: [string, string, string][] = [["Reddit", "レディット", "https://www.reddit.com/user/D_SLimSHady/"], ["Email", "メール", "mailto:diwakarbhagat.pro@gmail.com"], ["Website", "ウェブサイト", SITE]];
/** Label widths (the nav label images are as wide as their word). */
export const NAV_W: Record<string, number> = { about: 0, work: 0, connect: 0 };
