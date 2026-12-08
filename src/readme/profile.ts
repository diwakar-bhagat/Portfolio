// The GitHub profile README (github.com/diwakar-bhagat): "The Secret Life of Diwakar Bhagat", a manga
// chapter told in animated pages, read top to bottom in story order (drafts/the-secret-life.md).
// Two editions: English (README.md, shown on the profile) and 日本語 (README.ja.md), linked by
// pencil-drawn tabs. The pages are served by the site (dist/readme), so pushing the Portfolio repo
// updates the README too.
import { PAL, pth, scribble, type Theme } from "./cinema/kit";
import { setSeed } from "../components/line-figure/HeaderStory";

const SITE = "https://diwakarbhagat.com";
const REPO = "https://github.com/diwakar-bhagat/diwakar-bhagat";
// page id, height, alt text — in reading order
const ORDER: [string, number, string][] = [
  ["header", 190, "Diwakar Bhagat, hand-lettered in pencil, with a small sketched man sitting on the B"],
  ["cold", 300, "He kneels in tall grass under a huge sky, a panda's paw on his shoulder"],
  ["title", 200, "The Secret Life of Diwakar Bhagat. 72 hours earlier"],
  ["ch1", 220, "Chapter 1, Showdown at noon: a standoff with an orange robot; another robot runs off with his pencil"],
  ["ch2", 230, "Chapter 2, Bullet time: he bends back as slow bullets pass; an agent drops a cherry petal"],
  ["ch3", 240, "Chapter 3, The duel: a katana duel with a panda samurai under a cherry branch"],
  ["sea", 280, "Dusk: he sits alone on a rock by the sea"],
  ["ch4", 260, "Chapter 4, The battle of steel: beam against beam with Iron Mask, who is erasing the line"],
  ["face", 300, "The iron mask cracks: under it is his own face, half in shadow"],
  ["answer", 240, "He gives his shadow self the pencil; the line redraws itself; a panda brings tea"],
  ["credits", 300, "Credits: Diwakar Bhagat bows, Claude sensei bows"],
  ["footer", 170, "After the credits: iron horns push up through the line again. To be continued"],
];
export const PAGES = ORDER.map(([id]) => id);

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

export function profileReadme(lang: "en" | "ja"): string {
  const picture = (name: string, h: number, alt: string, href = SITE) => `<a href="${href}"><picture>
  <source media="(prefers-color-scheme: dark)" srcset="${SITE}/readme/${name}-dark.svg">
  <img src="${SITE}/readme/${name}-light.svg" alt="${alt}" width="830" height="${h}">
</picture></a>`;
  const tab = (code: "en" | "ja", label: string, href: string) => `<a href="${href}"><picture>
  <source media="(prefers-color-scheme: dark)" srcset="${SITE}/readme/tab-${code}-${code === lang ? "on" : "off"}-dark.svg">
  <img src="${SITE}/readme/tab-${code}-${code === lang ? "on" : "off"}-light.svg" alt="${label}" width="96" height="34">
</picture></a>`;
  const [head, ...rest] = ORDER;
  return `${picture(`${head[0]}-${lang}`, head[1], head[2])}

<p align="right">${tab("en", "English", "https://github.com/diwakar-bhagat")} ${tab("ja", "日本語", `${REPO}/blob/main/README.ja.md`)}</p>

${rest.map(([id, h, alt]) => picture(`${id}-${lang}`, h, alt)).join("\n\n")}

<!-- The Secret Life of Diwakar Bhagat. Generated from github.com/diwakar-bhagat/Portfolio (src/readme). Edit there, not here. -->
`;
}
