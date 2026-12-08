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

// The GitHub profile README (drafts/readme-screenplay.md): the animated header, the footer templates
// (functions/readme/[file].js fills in the live count) and the README text itself.
const readme = new URL("../dist/readme/", import.meta.url);
mkdirSync(readme, { recursive: true });
for (const theme of ["light", "dark"]) {
  writeFileSync(new URL(`header-${theme}.svg`, readme), ssr.renderHeader(theme, "Diwakar Bhagat"));
  writeFileSync(new URL(`foot-${theme}.tpl.svg`, readme), ssr.renderFooter(theme));
  writeFileSync(new URL(`scene-${theme}.svg`, readme), ssr.renderScene(theme));
  writeFileSync(new URL(`garden-${theme}.svg`, readme), ssr.renderGarden(theme, ssr.contribs));
  // 鉛筆劇場 (Pencil Theatre): the four scenes of drafts/readme-cinema.md
  const reel = [ssr.sceneWestern, ssr.sceneBulletTime, ssr.sceneDuel, ssr.sceneSteel];
  reel.forEach((scene, i) => writeFileSync(new URL(`cinema-${i + 1}-${theme}.svg`, readme), scene(theme)));
}
writeFileSync(new URL("README.md", readme), ssr.profileReadme());

rmSync(new URL("../dist-ssr", import.meta.url), { recursive: true, force: true });
console.log(`[prerender] home + ${ssr.cases.length} case studies written to dist/`);
