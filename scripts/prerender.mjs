// After `vite build`: render the page to HTML and put it inside <div id="root"> in dist/index.html,
// so search engines and link previews read the real content without running JavaScript.
// The browser then hydrates that same HTML (src/main.tsx) instead of drawing the page again.
import { readFileSync, writeFileSync, rmSync } from "node:fs";

const { render } = await import(new URL("../dist-ssr/entry-server.js", import.meta.url));
const file = new URL("../dist/index.html", import.meta.url);
const html = readFileSync(file, "utf8");
const marker = '<div id="root"></div>';
if (!html.includes(marker)) throw new Error("prerender: #root not found in dist/index.html");
writeFileSync(file, html.replace(marker, `<div id="root">${render()}</div>`));
rmSync(new URL("../dist-ssr", import.meta.url), { recursive: true, force: true });
console.log("[prerender] wrote the page into dist/index.html");
