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

// The GitHub profile README: "The Secret Life of Diwakar Bhagat" (drafts/the-secret-life.md), a
// manga chapter of animated pages in two editions (English, 日本語), light and dark. Plus the live
// visit-count footer template (functions/readme/[file].js fills in the count).
const readme = new URL("../dist/readme/", import.meta.url);
mkdirSync(readme, { recursive: true });
const make = { header: ssr.header, cold: ssr.coldOpen, title: ssr.titleCard, ch1: ssr.sceneWestern, ch2: ssr.sceneBulletTime, ch3: ssr.sceneDuel,
  sea: ssr.seaPage, ch4: ssr.sceneSteel, face: ssr.facePage, answer: ssr.answerPage, credits: ssr.credits, footer: ssr.footer };
for (const theme of ["light", "dark"]) {
  writeFileSync(new URL(`foot-${theme}.tpl.svg`, readme), ssr.renderFooter(theme));
  for (const [code, label] of [["en", "English"], ["ja", "日本語"]]) for (const on of [true, false])
    writeFileSync(new URL(`tab-${code}-${on ? "on" : "off"}-${theme}.svg`, readme), ssr.tabSvg(label, on, theme));
  for (const ln of ["en", "ja"]) for (const name of ssr.PAGES) writeFileSync(new URL(`${name}-${ln}-${theme}.svg`, readme), make[name](theme, ln));
}
writeFileSync(new URL("README.md", readme), ssr.profileReadme("en"));
writeFileSync(new URL("README.ja.md", readme), ssr.profileReadme("ja"));

rmSync(new URL("../dist-ssr", import.meta.url), { recursive: true, force: true });
console.log(`[prerender] home + ${ssr.cases.length} case studies + ${ssr.PAGES.length * 4} README pages written to dist/`);
