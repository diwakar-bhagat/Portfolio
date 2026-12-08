// After `vite build`: render the pages to HTML (src/entry-server.tsx).
// - Home: the page goes inside <div id="root"> in dist/index.html, and the browser hydrates that
//   same HTML (src/main.tsx) instead of drawing it again.
// - Case studies: one static page each at dist/work/<slug>.html, with its own title,
//   description, canonical URL and structured data, and no JavaScript.
// Search engines and link previews read the real content either way.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";

const SITE = "https://diwakarbhagat.com";
const ssr = await import(new URL("../dist-ssr/entry-server.js", import.meta.url));
const file = new URL("../dist/index.html", import.meta.url);
const template = readFileSync(file, "utf8");
const marker = '<div id="root"></div>';
if (!template.includes(marker)) throw new Error("prerender: #root not found in dist/index.html");

writeFileSync(file, template.replace(marker, `<div id="root">${ssr.render()}</div>`));

const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const swap = (html, re, value) => {
  if (!re.test(html)) throw new Error(`prerender: ${re} not found`);
  return html.replace(re, value);
};
for (const c of ssr.cases) {
  const url = `${SITE}/work/${c.slug}`;
  let html = template;
  html = swap(html, /<title>[^<]*<\/title>/, `<title>${esc(c.seoTitle)}</title>`);
  html = html.replace(/(<meta (?:name|property)="(?:description|og:description|twitter:description)" content=")[^"]*"/g, `$1${esc(c.description)}"`);
  html = html.replace(/(<meta (?:property|name)="(?:og:title|twitter:title)" content=")[^"]*"/g, `$1${esc(c.seoTitle)}"`);
  html = swap(html, /<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${url}" />`);
  html = swap(html, /<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${url}" />`);
  html = html.replace('<meta property="og:type" content="website" />', '<meta property="og:type" content="article" />');
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article", headline: c.title, description: c.description, url, mainEntityOfPage: url,
        image: `${SITE}/og.jpg`, inLanguage: "en",
        author: { "@type": "Person", "@id": `${SITE}/#person`, name: "Diwakar Bhagat", url: `${SITE}/` },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Diwakar Bhagat", item: `${SITE}/` },
          { "@type": "ListItem", position: 2, name: c.title, item: url },
        ],
      },
    ],
  };
  html = swap(html, /<script type="application\/ld\+json">[\s\S]*?<\/script>/, `<script type="application/ld+json">${JSON.stringify(ld)}</script>`);
  // static page: no app bundle, no preloads, no noscript fallback for the home page
  html = html.replace(/\s*<script type="module"[^>]*><\/script>/g, "").replace(/\s*<link rel="modulepreload"[^>]*>/g, "");
  html = html.replace(/\s*<noscript>[\s\S]*?<\/noscript>/, "");
  html = html.replace(marker, `<div id="root">${ssr.renderCase(c.slug)}</div>`);
  // work/<slug>.html: Cloudflare Pages serves it at /work/<slug> (the canonical URL) with no
  // redirect. A work/<slug>/index.html folder would 308 to a trailing slash instead.
  mkdirSync(new URL("../dist/work/", import.meta.url), { recursive: true });
  writeFileSync(new URL(`../dist/work/${c.slug}.html`, import.meta.url), html);
}

// /movie: the film, as a page search engines can read, with Movie structured data
{
  const F = ssr.FILM, url = `${SITE}/movie`;
  const title = `${F.title} (2026) · The first GitHub movie by Diwakar Bhagat`;
  const desc = "The Secret Life of Diwakar Bhagat (2026): a hand-drawn animated manga film by Diwakar Bhagat, released on GitHub in English and Japanese. A pencil man, a stolen pencil, a panda samurai and a masked tyrant.";
  let html = template;
  html = swap(html, /<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`);
  html = html.replace(/(<meta (?:name|property)="(?:description|og:description|twitter:description)" content=")[^"]*"/g, `$1${esc(desc)}"`);
  html = html.replace(/(<meta (?:property|name)="(?:og:title|twitter:title)" content=")[^"]*"/g, `$1${esc(title)}"`);
  html = swap(html, /<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${url}" />\n    <meta name="keywords" content="The Secret Life of Diwakar Bhagat, Diwakar Bhagat movie, GitHub movie, Diwakar Bhagat Productions, animated manga, GitHub README film, ディワカル・バガットの秘密の人生" />`);
  html = swap(html, /<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${url}" />`);
  html = html.replace('<meta property="og:type" content="website" />', '<meta property="og:type" content="video.movie" />');
  const person = { "@type": "Person", "@id": `${SITE}/#person`, name: "Diwakar Bhagat", url: `${SITE}/` };
  const ld = { "@context": "https://schema.org", "@graph": [
    { "@type": "Movie", "@id": `${url}#movie`, name: F.title, alternateName: F.titleJa, url, description: desc, datePublished: F.released, duration: F.runtime,
      genre: ["Animation", "Action", "Drama"], inLanguage: ["en", "ja"], image: `${SITE}/og.jpg`, keywords: F.tags.map((t) => t.slice(1)).join(", "),
      director: person, author: person, creator: person, actor: [person],
      productionCompany: { "@type": "Organization", name: "Diwakar Bhagat Productions", url: `${SITE}/`, founder: person },
      sameAs: ["https://github.com/diwakar-bhagat", "https://github.com/diwakar-bhagat/diwakar-bhagat/blob/main/README.ja.md"] },
    { "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Diwakar Bhagat", item: `${SITE}/` },
      { "@type": "ListItem", position: 2, name: F.title, item: url } ] } ] };
  html = swap(html, /<script type="application\/ld\+json">[\s\S]*?<\/script>/, `<script type="application/ld+json">${JSON.stringify(ld)}</script>`);
  html = html.replace(/\s*<script type="module"[^>]*><\/script>/g, "").replace(/\s*<link rel="modulepreload"[^>]*>/g, "").replace(/\s*<noscript>[\s\S]*?<\/noscript>/, "");
  html = html.replace(marker, `<div id="root">${ssr.renderMovie()}</div>`);
  writeFileSync(new URL("../dist/movie.html", import.meta.url), html);
}

// The GitHub profile README: "The Secret Life of Diwakar Bhagat" (drafts/the-secret-life.md), a
// manga chapter of animated pages, Japanese with English beneath, light and dark, and the clickable
// about / work / connect panel. Plus the live
// visit-count footer template (functions/readme/[file].js fills in the count).
const readme = new URL("../dist/readme/", import.meta.url);
mkdirSync(readme, { recursive: true });
const make = { header: ssr.header, cold: ssr.coldOpen, title: ssr.titleCard, ch1: ssr.sceneWestern, ch2: ssr.sceneBulletTime, ch3: ssr.sceneDuel,
  sea: ssr.seaPage, ch4: ssr.sceneSteel, face: ssr.facePage, answer: ssr.answerPage, credits: ssr.credits, footer: ssr.footer };
for (const theme of ["light", "dark"]) {
  writeFileSync(new URL(`foot-${theme}.tpl.svg`, readme), ssr.renderFooter(theme));
  // one edition: Japanese with the English beneath it, like a translated manga
  for (const name of ssr.PAGES) writeFileSync(new URL(`${name}-${theme}.svg`, readme), make[name](theme, "both"));
}
// the end of the README: cooked by, and the about / work / connect sections (white manga panels)
for (const key of ["about", "work", "connect"]) {
  writeFileSync(new URL(`tab-${key}.svg`, readme), ssr.navTab(key));
  writeFileSync(new URL(`scene-${key}.svg`, readme), ssr.navScene(key));
}
const slug = (en) => en.toLowerCase().replace(/[^a-z0-9]+/g, "-");
writeFileSync(new URL("find.svg", readme), ssr.findHeader());
for (const [en, ja] of [...ssr.ABOUT, ...ssr.WORK, ...ssr.CONNECT, ...ssr.LINKS]) writeFileSync(new URL(`chip-${slug(en)}.svg`, readme), ssr.navChip(en, ja));
for (const kind of ["linkedin", "github", "x"]) writeFileSync(new URL(`card-${kind}.svg`, readme), ssr.profileCard(kind));
writeFileSync(new URL("made.svg", readme), ssr.madeHeader());
for (const key of ["hireox", "trutrace", "insee", "pinelabs", "film"]) writeFileSync(new URL(`made-${key}.svg`, readme), ssr.madeCard(key));
// the garden: the real contribution calendar, watered by the panda (replaces the snake)
for (const theme of ["light", "dark"]) {
  writeFileSync(new URL(`garden-${theme}.svg`, readme), ssr.renderGarden(theme, ssr.contribs));
  writeFileSync(new URL(`snake-${theme}.svg`, readme), ssr.renderSnake(theme, ssr.contribs)); // the snake, no GitHub Action needed
}
writeFileSync(new URL("README.md", readme), ssr.profileReadme());

// every README image must be well-formed XML: GitHub shows a broken image for a single stray quote
const { readdirSync } = await import("node:fs");
for (const f of readdirSync(readme).filter((n) => n.endsWith(".svg"))) {
  const x = readFileSync(new URL(f, readme), "utf8");
  const bad = /="[^"]*"[^\s/>=]/.exec(x) || /&(?![a-z]+;|#\d+;)/.exec(x);
  if (bad) throw new Error(`prerender: ${f} is not well-formed near: ${x.slice(Math.max(0, bad.index - 40), bad.index + 40)}`);
}

rmSync(new URL("../dist-ssr", import.meta.url), { recursive: true, force: true });
console.log(`[prerender] home + ${ssr.cases.length} case studies + ${ssr.PAGES.length * 2} README pages + the clickable panel written to dist/`);
