// The last build step: bring in the site's own pages (home, work, writing, about, the case studies and the
// article). They are built in a separate, private project and uploaded to Cloudflare Pages; this copies one
// fixed upload into dist/, checking every file against that upload's list. If anything is missing or
// different the build stops, and the version that is online stays online.
// To release a new version of those pages: upload it there, then change SOURCE here and push.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const SOURCE = "https://96e900a1.diwakar-site.pages.dev";

const get = async (path) => {
  for (let i = 0; ; i++) {
    try {
      const r = await fetch(SOURCE + path, { signal: AbortSignal.timeout(20000) });
      if (r.ok || path === "/404") return Buffer.from(await r.arrayBuffer());
      throw new Error(`HTTP ${r.status}`);
    } catch (e) {
      if (i === 3) throw new Error(`fetch-site: ${path}: ${e.message}`);
      await new Promise((r) => setTimeout(r, 800 * (i + 1)));
    }
  }
};
const files = Object.entries(JSON.parse(await get("/files.json")));
if (files.length < 20 || !files.some(([f]) => f === "index.html")) throw new Error("fetch-site: the file list looks wrong");
let kept = 0;
const one = async ([file, hash]) => {
  if (file.includes("..") || file.startsWith("/")) throw new Error(`fetch-site: odd path ${file}`);
  const page = file.endsWith(".html"); // Pages serves work.html at /work
  const body = await get(page ? `/${file.replace(/(^|\/)index\.html$/, "$1").replace(/\.html$/, "")}` : `/${file}`);
  if (createHash("sha256").update(body).digest("hex") !== hash) throw new Error(`fetch-site: ${file} is not the file on the list`);
  const to = `dist/${file}`;
  // this repo's own copy of a shared file (icons, portrait, CV) wins; pages are always replaced
  if (!page && existsSync(to)) { kept++; return; }
  mkdirSync(dirname(to), { recursive: true });
  writeFileSync(to, body);
};
for (let i = 0; i < files.length; i += 8) await Promise.all(files.slice(i, i + 8).map(one));
if (!readFileSync("dist/index.html", "utf8").includes("data-plain")) throw new Error("fetch-site: the home page has no text");
rmSync("dist/files.json", { force: true });
console.log(`[fetch-site] ${files.length - kept} files from ${SOURCE}, ${kept} kept from this repo`);
