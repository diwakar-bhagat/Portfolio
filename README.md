# portfolio

Source of https://diwakarbhagat.com. A builder's notebook in one monospace column, with one moving part: a live build where an agent draws the products I run in production.

Stack: Vite, React, TypeScript, Tailwind CSS v4, framer-motion. Design rules live in [`DESIGN.md`](./DESIGN.md); read it before changing anything visual, and point your AI agent at it too.

## What is built here

- `/sandbox` (the agent), `/movie`, the README film's pictures (`/readme/*`), the till demo and the functions are built from this repo.
- Home, work, writing, about, the case studies and `/github-readme` come from a separate private project. `scripts/fetch-site.mjs` copies one fixed upload of it into `dist/` as the last build step; change `SOURCE` there to release a new version.

## Edit content

- Live build cards: `src/components/ProductCards.tsx`. Their story (steps and the final line): `PROJECTS` in `src/components/LiveBuild.tsx`.

## Run

```sh
npm install
npm run dev      # http://localhost:5173
npm run build    # fetches recent repos, type-checks, writes static output to dist/
```

## Give visual feedback (Agentation)

`npm run dev` shows the [Agentation](https://agentation.com) toolbar in the bottom-right corner (dev server only, never in the build). Click it, click any element or drag over an area, write what should change, then copy the notes and paste them to your coding agent. It records the exact selector and position of each element, so the agent edits the right code.

For direct sync instead of copy and paste: `claude mcp add agentation -- npx -y agentation-mcp server`, restart Claude Code, and put `VITE_AGENTATION_ENDPOINT=http://localhost:4747` in `.env.local`.

## Deploy

The site runs on Cloudflare Pages (project `portfolio`, domain diwakarbhagat.com), with one Pages Function for the visit count (`functions/api/visits.js`, KV binding in `wrangler.toml`).

- **Automatic:** the Cloudflare Pages project `portfolio-git` is connected to this repo and builds and deploys every push to `main` (build `npm run build`, output `dist`). Push and it is live in about 30 seconds.
- Don't use `wrangler pages deploy`: it uploads to the old `portfolio` project, which no longer serves the domain.

## Credits

The figure on the header line (`src/components/line-figure`) is original drawing code, inspired by [Benji Taylor](https://benji.org).

The generation effect is the transitions.dev UI generation skill by Jakub Antalik, in `src/vendor/transitions` under its own license (`LICENSE.txt` there): free to use in your own products, not to repackage as an animation library.
