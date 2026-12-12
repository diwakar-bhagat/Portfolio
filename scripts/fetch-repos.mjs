// Fetches my latest public repos once, at build time, into src/data/repos.json.
// The page ships them as static data: no GitHub calls from visitors' browsers.
// Any error writes an empty list, so a GitHub outage never breaks the build.
import { existsSync, writeFileSync } from "node:fs";

const user = "diwakar-bhagat";
const limit = 6;
// repos not to feature on the homepage (diwakar-bhagat.github.io is only a redirect to this site)
const hidden = new Set(["benji-learn", "studyhiregram", "diwakar-bhagat.github.io"]);
const out = new URL("../src/data/repos.json", import.meta.url);

const headers = { Accept: "application/vnd.github+json", "User-Agent": "portfolio-build" };
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

let repos = [];
try {
  const url = `https://api.github.com/users/${user}/repos?sort=pushed&per_page=${limit + 10}`;
  let res = await fetch(url, { headers });
  // a stale or revoked GITHUB_TOKEN gets 401: public repos need no token, so try again without it
  if (res.status === 401 && headers.Authorization) {
    console.warn("[repos] GITHUB_TOKEN was rejected (401); retrying without it");
    delete headers.Authorization;
    res = await fetch(url, { headers });
  }
  if (!res.ok) throw new Error(`GitHub API ${res.status}`);
  const data = await res.json();
  repos = data
    .filter((r) => !r.fork && !r.archived && !hidden.has(r.name))
    .slice(0, limit)
    .map((r) => ({
      name: r.name,
      url: r.html_url,
      description: r.description,
      stars: r.stargazers_count ?? 0,
      pushed: String(r.pushed_at).slice(0, 10),
    }));
  writeFileSync(out, JSON.stringify(repos, null, 2) + "\n");
  console.log(`[repos] wrote ${repos.length} repos`);
} catch (err) {
  // offline or rate limited: keep the last good list rather than emptying the GitHub section
  if (existsSync(out)) console.warn(`[repos] fetch failed (${err.message}); keeping the existing list`);
  else { writeFileSync(out, "[]\n"); console.warn(`[repos] fetch failed (${err.message}); no list yet, GitHub section stays hidden`); }
}

// The README's GitHub card shows real numbers: public repos and followers (public API, no token).
const statsOut = new URL("../src/data/ghstats.json", import.meta.url);
try {
  const res = await fetch(`https://api.github.com/users/${user}`, { headers: { Accept: "application/vnd.github+json", "User-Agent": "portfolio-build" } });
  if (!res.ok) throw new Error(`GitHub API ${res.status}`);
  const u = await res.json();
  writeFileSync(statsOut, JSON.stringify({ repos: u.public_repos, followers: u.followers }) + "\n");
  console.log(`[repos] stats: ${u.public_repos} repos, ${u.followers} followers`);
} catch (err) {
  if (!existsSync(statsOut)) writeFileSync(statsOut, JSON.stringify({ repos: null, followers: null }) + "\n");
  console.warn(`[repos] stats fetch failed (${err.message}); keeping the last numbers`);
}
