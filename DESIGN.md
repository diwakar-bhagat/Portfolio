# DESIGN.md

> Since 21 Dec 2026 these rules cover the pages built in this repo: `/sandbox` and `/movie`. The home, work, writing, about and article pages come from a separate project with its own look (`scripts/fetch-site.mjs`).

The design rules for this site. Any AI agent or human editing this repo reads this file first and follows it. If a change needs to break a rule, change the rule here first.

## 1. Intent

A builder's notebook, not a landing page. It should read like a clean README or an executive memo: who I am, what I'm building, what I've shipped, what I think. A visitor gets the whole picture in 15 seconds without clicking anything.

Not allowed: gradients, glassmorphism, hero illustrations, stock photos, animated headers, skill bars, "tech stack" logo walls, testimonials carousels, emoji as decoration.

## 2. Color

Two themes, chosen by the visitor's system setting. Never more colors than these.

| Token        | Light          | Dark (terminal) | Use                                  |
|--------------|----------------|-----------------|--------------------------------------|
| `--bg`       | `#FDFDFC`      | `#0C0D0E`       | Page background                      |
| `--fg`       | `#1D1D1B`      | `#E6E6E1`       | Body text, headings                  |
| `--muted`    | `#6F6F6B`      | `#8C8C86`       | Dates, metadata, secondary text      |
| `--rule`     | `#E4E4DF`      | `#24262A`       | Hairlines and dividers               |
| `--accent`   | `#C2410C`      | `#F28C4B`       | Not used on the page (Dec 2026): it read as odd against the greys. Kept as a token only |

Links are `--fg` with an underline in `--rule`; on hover the underline darkens to the text colour. No colour but greys: no orange on hover, focus, selection or the sandbox cursor.

## 3. Typography

- One family: the system monospace stack. No web fonts are downloaded, which keeps the page instant.
  `ui-monospace, "SF Mono", "JetBrains Mono", "Geist Mono", Menlo, Consolas, "Liberation Mono", monospace`
- Sizes: body `15px`, small/meta `13px`, name `15px` bold. Headings are not bigger than body; hierarchy comes from weight, color and spacing, not size.
- Line height `1.65` for body, `1.4` for lists of metadata.
- Section labels are lowercase and muted, prefixed with `#` like a comment: `# shipped`.

## 4. Layout and spacing

- Single centered column, `max-width: 680px`, `padding: 0 20px`.
- Top padding `72px` on desktop, `40px` on phones.
- Spacing scale: `4, 8, 12, 16, 24, 40, 64` px. Sections are separated by `64px`.
- No sidebars, no grids of cards, no sticky nav. The page is one scroll.

## 5. Components

- **Header**: name, one-sentence current focus, a row of plain-text links (`github`, `x`, `email`, `cv`), separated by ` / `.
- **Now building**: one block. Project name, a status dot (`--accent`), one sentence on the problem, live link, stack written as plain text (`astro · cloudflare · postgres`).
- **Shipped list**: numbered `01`, `02`, `03` in `--muted`. Each row: name (link), one line on what it does, and one hard metric or proof (stars, users, MRR, PR merged). If there is no metric, show the raw URL instead. Never a vague adjective.
- **Recent on github**: after Shipped. Up to 6 latest-pushed public repos (no forks), fetched at build time by `scripts/fetch-repos.mjs` and refreshed by a daily rebuild. Same row layout as Writing: push date (muted), repo link, `★ n` only if n > 0, description in muted small text. Hidden if the fetch fails or returns nothing.
- **Writing list**: date (`YYYY-MM-DD`, muted) then title. Newest first.
- **Footer**: one muted line on a hairline: last updated, and the visit count delivered by the second line figure, written "12 today · 1,284 all time" (today is the calendar day in India). No credits on the page; credits live in the README.
- **Rows, as built (Dec 2026)**: every section is one 560px column with the label in an 88px column. A row is name, a short description and one value, and fits on **one line at desktop width** (two at most on a phone). One kind of value per section: Work shows years (`2025 – 2026`, `2026 – now`), Software a status (`live`, `in use`, `soon`), dated rows `Dec 2026`. Figures belong on the case study pages, not in the value column. Sub-rows are indented, no glyphs. Nothing is listed twice: the GitHub section skips repos already shown above and this site itself (`githubSkip` in `src/data/site.ts`). The Sandbox lives inside the same column, no outer border, its label on the same edge as the rest.
- **Article page**: same column, title, date, body. Code blocks use `--rule` background tint, no syntax-theme rainbow.

## 6. Motion

The page itself stays still: link color transitions of `120ms` and nothing else.

The one exception is the **live build**, in the column between About and Elsewhere, so the page still ends on how to reach me (`src/components/LiveBuild.tsx`). It is the **Sandbox** section: a muted label and one sentence of instructions like every other section, the live preview on the grid, and under it a **prompt box** in the transitions.dev composer style: a one-line description of a project goes in ("Pine Labs QR payments on an Odoo 19 till, written back to the order"), the send button is pressed, and the real site is built in below on a dotted canvas with the transitions.dev UI generation effect. Nothing in it is drawn: each project is the live site in a browser frame (an iframe rendered at twice the frame's size and scaled down). It shows hireox, Payments (the Tillwright till demo), TruTrace, the D2C shop, SicSeven and the film. On its own, the next project's line types itself into the box and a cursor named "Diwakar" presses send. A visitor can type anything, a question about my work or a description of a project, or tap a project name under the box. A typed line goes to the **agent** (`functions/api/sandbox.js`: Gemma 4 on Cloudflare Workers AI, free plan, 200 messages per visitor and 600 per site a day): it answers in one to three lines in an unhinged voice (chaotic, dramatic, deadpan; the jokes are absurd, the facts are only the public ones, and a hiring question always gets the email), just above the box, looks up questions about the wider world (a film's release date, a game, a person) in Wikipedia and tech news in live feeds (Hacker News, YC, TechCrunch for Sequoia, venture and startups; not X or Reddit) and answers from what it finds, with up to five source links as plain rows under the answer, remembers the last three exchanges while the page is open, and names a project when the line is about one, so that site builds. Past the limits, or if the model fails, the box falls back to matching the line against each project's words (no match, no build). Under the heading: the line that was sent, then one sentence on the project. How visitors find and use it: `USER-EXPERIENCE.md`. Rules for it:

- It plays once the canvas is in view, then autoplays. Focusing the box, sending, tapping a project or "Rebuild" stops the autoplay; the visitor drives from then on.
- **The box builds in first**, exactly as transitions.dev's own prompt box (`assets/community/composer-generate.js` there): the box with its glow is drawn as a dotted wireframe for 1.6s by the UI generation runtime v5 (`src/vendor/transitions/composer-generation.js`), and starts a 475ms cross-blur fade in over the drawing at 0.93s, no scan line. It is hidden from the first paint (`[data-gen-pending]`), and any click, key or focus cancels the drawing at once. Under reduced motion it is simply there.
- **The Film preview opens on the drawn pages**, not the film page's text: once shown, its own frame scrolls to `#film`.
- **The one gradient on the site** is the box's glow: Border beam (`border-beam`, libraries.dev, MIT), the same one transitions.dev puts on its prompt box. It breathes outside the box while idle (`pulse-outside`) and travels round it while a site builds (`md`). Nothing else gets a gradient.
- One build at a time: a tap that lands while the cursor is moving or a card is building is ignored, so the thread, the selected pill and the card always agree.
- The cursor's targets are measured from the real elements, never hard-coded. It moves on `cubic-bezier(.45,0,.15,1)` over `700ms` and presses at `scale(.86)`.
- Do not retune the generation runtime in `src/vendor/transitions`; its timings are tuned together.
- `prefers-reduced-motion: reduce`: no cursor, no autoplay, the effect falls back to a `200ms` fade.
- Only live sites go in, never mock-ups. A site loads only when it is about to be shown, and the build waits for it at most 8 seconds.
- **The window's buttons work, as on a Mac.** Red closes the preview (160ms fade to `scale(.96)`), yellow flies it into its project's name under the box (300ms, in-out; a dot marks the name, the site stays loaded), green shows it full screen. Their red, yellow and green are the only colours in the frame, and their signs show on hover. The empty grid keeps its height and holds one button that brings the window back; a name or a build does too. No motion for keyboard presses or under reduced motion.
- **The effects are extras.** The glow and the cursor are added in the browser after the page has loaded (never in the pre-rendered HTML, or React redraws the whole page). If the effect files can't load, the box and the sites simply appear; without JavaScript the Sandbox section is not shown.
- A frame takes no scrolling until the visitor clicks into it ("Click to use it"), so the page never scrolls into a site by accident. Each frame has an "Open ↗" link to the site.
- The plan line never states a number the live site could contradict.
- The Tillwright demo may be framed by this site only (`public/_headers`: `SAMEORIGIN`, `frame-ancestors 'self'`). A page framed inside the live build never builds frames itself.

## 7. Performance budget

- Stack: Vite, React, TypeScript, Tailwind CSS v4, framer-motion. The same stack as the design engineers whose skills this site follows (transitions.dev, libraries.dev, Stageshow).
- The generation runtime loads on demand, when the canvas scrolls into view.
- No images above the fold. Any image must be under 80 KB and have width and height set.
- GitHub repos are fetched once at build time (`scripts/fetch-repos.mjs`), never from visitors' browsers.

## 8. Voice

First person, short sentences, concrete. Every claim points at an artifact: a URL, a repo, a PR, a number. "Built X in a weekend, 300 people use it" beats "passionate full-stack developer".

## 9. Accessibility

Contrast at least 4.5:1 for all text in both themes. Visible focus ring (`2px solid var(--fg)`). Semantic HTML: one `h1`, sections with `h2`, lists as `ol`/`ul`.


## 10. The line figure: his story

A small pencil figure lives on the page (`src/components/line-figure/HeaderStory.tsx`). Original drawing code; the storyline follows Benji Taylor's site, timed from recordings of it. Every line is redrawn live and re-jittered about 8 times a second, so he always looks hand-drawn. He moves in one overlay over the page column, so he can travel from the header down to the list and back.

**On a new day, or your first visit in this browser session:**

1. **Entrance: he climbs out of the line.** He is buried inside the header line (everything below it is clipped, like benji.org's `man-above` clip). His hands push up through the line and grip it, the top of his head peeks out while he struggles, then he pulls himself out head first, crouches on the line and stands.
2. He looks around, then **ambles right in small steps** (about 6px a step, a short stop every few steps) to the end of the line.
3. He **sits at the end** with his feet on the line, then **swings his legs over the edge** and dangles them for a few seconds.
4. He **gets up and reaches past the edge**: the date is in his hands. He **walks left pulling it in** (about 17px a second); it slides in from behind a soft edge and lands exactly in place.
5. **"New"**: if the newest item (`newest: true` in `src/data/site.ts`, now TruTrace) hasn't been marked yet, he walks to the end of the line, **lowers himself over the edge and climbs down the right margin**, drops onto that row, walks to it, **bends over with his pencil and writes "New"** right after its name, then walks back, **climbs up the margin** and pulls himself onto the header line. The word stays, remembered in this browser.
6. He **walks to his seat** just before the date and **sits down**, legs swinging.

**Then, and on every later visit:** he is sitting there. His legs swing; his eyes follow your cursor; he blinks; every 9 to 17 seconds he leans back on his arms (he sits up if your cursor comes near). A few seconds after he settles, **a paper plane glides in** from the top right and lands on the line to his left. He watches it fly. A few seconds after that, **a butterfly** flutters in from the left, wanders in loops above the line, **lands on his head** for a few seconds and flutters off to the right; he watches it the whole time. It comes back about once a minute.

**The footer: the cowboy story** (`src/components/line-figure/FooterStory.tsx`). The visit count sits at the right end of the footer hairline (it comes from `/api/visits`, a Cloudflare Pages Function with one all-time number and one number per day in KV). Once per browser session, when the footer row is fully on screen:

1. He climbs out of the footer line, just before the count, the same way as in the header.
2. **A small orange bot** (an original robot drawn in a warm orange, not anyone's logo) pops up out of the line at the far right, runs to the count, **grabs it and runs off left** holding it over its head.
3. **A horse gallops in** from the right and stops beside him. He hops on and they **chase the bot the whole length of the footer**, him swinging a lasso overhead.
4. He **throws the lasso**: it arcs out and closes around the bot. A yank, the count **flies out of the bot's hands into his**, and he holds it up overhead.
5. The horse turns and **rides back to the right, dragging the bot** on the rope.
6. He lets go. The bot shakes off the loop, sulks, and **dives back into the line**.
7. He hops down, **lowers the count back into its slot**, the horse trots off the right edge, and he sits beside the count, legs swinging.

The count's text is never covered: whoever holds it keeps it above their head and inside the row.

**Manners.** He pauses when he is off screen or the tab is in the background, so nobody misses the story. With reduced motion turned on, he is simply sitting, the date, "New" and the count already in place. Positions are measured from the real page (the header hairline, the date, the row), so he lands on the lines at every width. For testing, `#story-test` in the URL lets the story run in a throttled background tab.
