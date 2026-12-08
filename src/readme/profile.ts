// The GitHub profile README (github.com/diwakar-bhagat): 鉛筆劇場 (Pencil Theatre), four hand-drawn
// animated scenes and no other text (drafts/readme-cinema.md). The drawings are served by the site
// (dist/readme/cinema-*.svg, src/readme/cinema), so pushing this repo updates the README too.
const SITE = "https://diwakarbhagat.com";
const scenes = [
  ["cinema-1", "Showdown at noon: a pencil cowboy and an orange robot draw, the robot's hat flies off", 220],
  ["cinema-2", "Bullet time: a figure in a long coat bends back as slow bullets pass over him", 230],
  ["cinema-3", "A manga katana duel under a cherry branch between a ronin and a panda samurai", 240],
  ["cinema-4", "An armoured hero and a rope acrobat defeat a masked tyrant, then share tea with a panda", 260],
] as const;

export function profileReadme(): string {
  const panel = ([name, alt, h]: (typeof scenes)[number]) => `<a href="${SITE}"><picture>
  <source media="(prefers-color-scheme: dark)" srcset="${SITE}/readme/${name}-dark.svg">
  <img src="${SITE}/readme/${name}-light.svg" alt="${alt}" width="830" height="${h}">
</picture></a>`;
  return `${scenes.map(panel).join("\n\n")}

<!-- 鉛筆劇場. Generated from github.com/diwakar-bhagat/Portfolio (src/readme). Edit there, not here. -->
`;
}
