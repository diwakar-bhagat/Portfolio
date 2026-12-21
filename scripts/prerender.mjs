// After `vite build`: render the pages to HTML (src/entry-server.tsx).
// - /sandbox: the page goes inside <div id="root"> in dist/sandbox.html, and the browser hydrates that
//   same HTML (src/main.tsx) instead of drawing it again.
// - /movie and the README's pictures: static, no JavaScript.
// The home page, case studies and article written here are replaced by scripts/fetch-site.mjs, the next step.
// Search engines and link previews read the real content either way.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";

const SITE = "https://diwakarbhagat.com";
const ssr = await import(new URL("../dist-ssr/entry-server.js", import.meta.url));
const file = new URL("../dist/index.html", import.meta.url);
const template = readFileSync(file, "utf8");
const marker = '<div id="root"></div>';
if (!template.includes(marker)) throw new Error("prerender: #root not found in dist/index.html");


const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const swap = (html, re, value) => {
  if (!re.test(html)) throw new Error(`prerender: ${re} not found`);
  return html.replace(re, value);
};
// /sandbox: the one page here that runs the app, so it keeps its scripts (src/main.tsx hydrates it).
{
  const url = `${SITE}/sandbox`, title = "The Sandbox: ask my agent · Diwakar Bhagat";
  const desc = "Ask Diwakar Bhagat's agent about his work, or describe a project. It answers, then builds the live site in front of you.";
  let html = swap(template, /<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`);
  html = html.replace(/(<meta (?:name|property)="(?:description|og:description|twitter:description)" content=")[^"]*"/g, `$1${esc(desc)}"`);
  html = html.replace(/(<meta (?:property|name)="(?:og:title|twitter:title)" content=")[^"]*"/g, `$1${esc(title)}"`);
  html = swap(html, /<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${url}" />`);
  html = swap(html, /<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${url}" />`);
  html = swap(html, /<script type="application\/ld\+json">[\s\S]*?<\/script>/, `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "WebPage", "@id": url, name: "The Sandbox", description: desc, url, inLanguage: "en", about: { "@id": `${SITE}/#person` } })}</script>`);
  writeFileSync(new URL("../dist/sandbox.html", import.meta.url), swap(html, /<div id="root"><\/div>/, "@@").replace("@@", () => `<div id="root">${ssr.render()}</div>`));
}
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

// A static page from the template: its own title, description, canonical URL, share image and
// structured data, and no JavaScript.
function staticPage({ url, title, desc, keywords, ogType, image, imageAlt, ld, body }) {
  let html = template;
  html = swap(html, /<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`);
  html = html.replace(/(<meta (?:name|property)="(?:description|og:description|twitter:description)" content=")[^"]*"/g, `$1${esc(desc)}"`);
  html = html.replace(/(<meta (?:property|name)="(?:og:title|twitter:title)" content=")[^"]*"/g, `$1${esc(title)}"`);
  html = swap(html, /<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${url}" />\n    <meta name="keywords" content="${esc(keywords)}" />`);
  html = swap(html, /<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${url}" />`);
  html = html.replace('<meta property="og:type" content="website" />', `<meta property="og:type" content="${ogType}" />`);
  if (image) {
    html = html.replace(/(<meta (?:property|name)="(?:og:image|twitter:image)" content=")[^"]*"/g, `$1${image}"`);
    html = html.replace(/(<meta property="og:image:alt" content=")[^"]*"/, `$1${esc(imageAlt)}"`);
  }
  html = swap(html, /<script type="application\/ld\+json">[\s\S]*?<\/script>/, `<script type="application/ld+json">${JSON.stringify(ld)}</script>`);
  html = html.replace(/\s*<script type="module"[^>]*><\/script>/g, "").replace(/\s*<link rel="modulepreload"[^>]*>/g, "").replace(/\s*<noscript>[\s\S]*?<\/noscript>/, "");
  return html.replace(marker, `<div id="root">${body}</div>`);
}

// Who made the film and the README, the same person as the home page (one @id), so search engines
// tie "Diwakar Bhagat" to both.
const PERSON_ID = `${SITE}/#person`;
const MOVIE_ID = `${SITE}/movie#movie`;
const ARTICLE_ID = `${SITE}/github-readme#article`;
const README_ID = "https://github.com/diwakar-bhagat#readme";
const person = { "@type": "Person", "@id": PERSON_ID, name: "Diwakar Bhagat", url: `${SITE}/`, jobTitle: "AI Engineer",
  sameAs: ["https://github.com/diwakar-bhagat", "https://www.linkedin.com/in/diwakarbhagat", "https://x.com/Diwakarjiii", "https://www.reddit.com/user/D_SLimSHady/", "https://www.youtube.com/@Dipu-2005"],
  subjectOf: [{ "@id": MOVIE_ID }, { "@id": README_ID }] };
const MOVIE_IMG = `${SITE}/movie-og.jpg`;
// the README itself, as a creative work on GitHub
const readmeWork = { "@type": "CreativeWork", "@id": README_ID, name: "Diwakar Bhagat's GitHub profile README", alternateName: "The Secret Life of Diwakar Bhagat (GitHub README)",
  url: "https://github.com/diwakar-bhagat", creator: { "@id": PERSON_ID }, about: { "@id": PERSON_ID }, workExample: { "@id": MOVIE_ID },
  genre: ["GitHub profile README", "Animated SVG", "Manga"], inLanguage: ["en", "ja"], image: MOVIE_IMG };

// /movie: the film, as a page search engines can read, with Movie structured data
{
  const F = ssr.FILM, url = `${SITE}/movie`;
  const desc = "A hand-drawn animated manga movie by Diwakar Bhagat, released on GitHub in English and Japanese: a pencil man, a stolen pencil and a panda samurai.";
  const ld = { "@context": "https://schema.org", "@graph": [
    { "@type": "Movie", "@id": MOVIE_ID, name: F.title, alternateName: F.titleJa, url, description: desc, datePublished: F.released, duration: F.runtime,
      genre: ["Animation", "Action", "Drama"], inLanguage: ["en", "ja"], image: MOVIE_IMG, thumbnailUrl: MOVIE_IMG, keywords: F.tags.map((t) => t.slice(1)).join(", "),
      about: { "@id": PERSON_ID }, director: { "@id": PERSON_ID }, author: { "@id": PERSON_ID }, creator: { "@id": PERSON_ID }, actor: [{ "@id": PERSON_ID }],
      productionCompany: { "@type": "Organization", name: "Diwakar Bhagat Productions", url: `${SITE}/`, founder: { "@id": PERSON_ID } },
      subjectOf: { "@id": ARTICLE_ID }, sameAs: ["https://github.com/diwakar-bhagat"] },
    person, readmeWork,
    { "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Diwakar Bhagat", item: `${SITE}/` },
      { "@type": "ListItem", position: 2, name: F.title, item: url } ] } ] };
  writeFileSync(new URL("../dist/movie.html", import.meta.url), staticPage({ url, desc, ld, ogType: "video.movie", image: MOVIE_IMG, imageAlt: `${F.title}, a movie by Diwakar Bhagat`,
    title: `${F.title} · a movie on GitHub (2026)`,
    keywords: "The Secret Life of Diwakar Bhagat, Diwakar Bhagat movie, diwakarbhagat movie, GitHub movie, Diwakar Bhagat Productions, animated manga, GitHub README film, ディワカル・バガットの秘密の人生",
    body: ssr.renderMovie() }));
}

// /github-readme: how the README is made, an article for people looking for README ideas
{
  const A = ssr.ARTICLE, url = `${SITE}/${A.slug}`;
  const ld = { "@context": "https://schema.org", "@graph": [
    { "@type": "TechArticle", "@id": ARTICLE_ID, headline: A.title, description: A.description, url, mainEntityOfPage: url, datePublished: A.date, dateModified: A.date,
      image: MOVIE_IMG, inLanguage: "en", author: { "@id": PERSON_ID }, publisher: { "@id": PERSON_ID },
      about: [{ "@id": README_ID }, { "@id": MOVIE_ID }],
      keywords: "GitHub profile README, unique GitHub README, animated GitHub README, SVG animation, CSS steps, SMIL, contribution snake without GitHub Actions, manga" },
    person, readmeWork,
    { "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Diwakar Bhagat", item: `${SITE}/` },
      { "@type": "ListItem", position: 2, name: A.title, item: url } ] } ] };
  writeFileSync(new URL(`../dist/${A.slug}.html`, import.meta.url), staticPage({ url, desc: A.description, ld, ogType: "article", image: MOVIE_IMG, imageAlt: "The Secret Life of Diwakar Bhagat, an animated manga GitHub profile README",
    title: "Animated GitHub profile README as a manga film · Diwakar Bhagat",
    keywords: "unique GitHub profile README, animated GitHub profile README, GitHub README ideas, manga GitHub README, SVG animation README, contribution snake without GitHub Actions, Diwakar Bhagat",
    body: ssr.renderArticle() }));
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
console.log(`[prerender] sandbox + ${ssr.cases.length} case studies + ${ssr.PAGES.length * 2} README pages + the clickable panel written to dist/`);
