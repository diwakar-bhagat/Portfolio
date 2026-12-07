# DESIGN.md

The design rules for this site. Any AI agent or human editing this repo reads this file first and follows it. If a change needs to break a rule, change the rule here first.

## 1. Intent

A builder's notebook, not a landing page. It should read like a clean README or an executive memo: who I am, what I'm building, what I've shipped, what I think. A visitor gets the whole picture in 15 seconds without clicking anything.

Not allowed: gradients, glassmorphism, hero illustrations, stock photos, animated headers, skill bars, "tech stack" logo walls, testimonials carousels, emoji as decoration.

## 2. Color

Two themes, chosen by the visitor's system setting. Never more colors than these.

| Token        | Light (cream)  | Dark (terminal) | Use                                  |
|--------------|----------------|-----------------|--------------------------------------|
| `--bg`       | `#F6F6EF`      | `#0C0D0E`       | Page background                      |
| `--fg`       | `#1A1A17`      | `#E6E6E1`       | Body text, headings                  |
| `--muted`    | `#6B6B63`      | `#8C8C86`       | Dates, metadata, secondary text      |
| `--rule`     | `#DCDCD2`      | `#24262A`       | Hairlines and dividers               |
| `--accent`   | `#C2410C`      | `#F28C4B`       | Links on hover, the status dot, one highlight per section at most |

Links are `--fg` with an underline in `--rule`; on hover the underline and text go `--accent`.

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
- **Footer**: one muted line on a hairline: last updated, and the visit count delivered by the second line figure. No credits on the page; credits live in the README.
- **Article page**: same column, title, date, body. Code blocks use `--rule` background tint, no syntax-theme rainbow.

## 6. Motion

The page itself stays still: link color transitions of `120ms` and nothing else.

The one exception is the **live build** under the header (`src/components/LiveBuild.tsx`): an agent draws one of my products on a dotted canvas with the transitions.dev UI generation effect, then a cursor named "Diwakar" clicks the next project tab and the card morphs into it. Rules for it:

- It plays once the canvas is in view, then autoplays. Any real click on a tab or "rebuild" stops the autoplay; the visitor drives from then on.
- The cursor's targets are measured from the real elements, never hard-coded. It moves on `cubic-bezier(.45,0,.15,1)` over `700ms` and presses at `scale(.86)`.
- Do not retune the generation runtime in `src/vendor/transitions`; its timings are tuned together.
- `prefers-reduced-motion: reduce`: no cursor, no autoplay, the effect falls back to a `200ms` fade.
- The product cards are illustrations: real words only where the story is, and a visible caption says they are not live data.

## 7. Performance budget

- Stack: Vite, React, TypeScript, Tailwind CSS v4, framer-motion. The same stack as the design engineers whose skills this site follows (transitions.dev, libraries.dev, Stageshow).
- The generation runtime loads on demand, when the canvas scrolls into view.
- No images above the fold. Any image must be under 80 KB and have width and height set.
- GitHub repos are fetched once at build time (`scripts/fetch-repos.mjs`), never from visitors' browsers.

## 8. Voice

First person, short sentences, concrete. Every claim points at an artifact: a URL, a repo, a PR, a number. "Built X in a weekend, 300 people use it" beats "passionate full-stack developer".

## 9. Accessibility

Contrast at least 4.5:1 for all text in both themes. Visible focus ring (`2px solid var(--accent)`). Semantic HTML: one `h1`, sections with `h2`, lists as `ol`/`ul`.


## 10. The line figure: his story

A small pencil figure lives on the hairlines (`src/components/line-figure`). Original drawing code, inspired by Benji Taylor's site. Every line is drawn live and re-jittered about 8 times a second, so he always looks hand-drawn and never repeats exactly.

**Where he lives.** On the header hairline, just before the date. A second one lives on the footer hairline, just before the visit count (shown once GoatCounter is on).

**His job: delivering the text.** He looks after the piece of text beside him.

1. **The text is new** (a new day, a new visit count, or your first look in this browser session): the slot beside him is empty. He is sitting on the line.
2. **He gets up** (0.9s pause, then 0.65s to stand), feet on the line.
3. **He walks off to the right**, past the end of the line, at a stroll (about 42px a second), stepping as he goes.
4. **He reaches out** (0.45s) for the text waiting just beyond the edge.
5. **He walks back, pulling it in** with both hands. The text rides at his hands and slides in from the edge: the first letters appear, then the rest, until it settles exactly in its place. He looks at what he is carrying.
6. **He lets go and sits down** in his spot (0.7s). The text stays.
7. His browser storage remembers the text and the session, so on the next visit he is already sitting there and the text is already in place. Tomorrow, or when the count changes, he delivers again.

**While he sits.**

- His legs swing slowly below the line.
- His eyes and head follow your cursor; he blinks now and then.
- Every 9 to 17 seconds he leans back on his arms for 4 to 7 seconds, then sits up. If your cursor comes near, he sits up straight away.
- **The paper plane** (header only): 2.5 to 5 seconds after he has settled, a paper plane glides in from the top right, dips, flares and lands on the line to his left, where it stays. He watches it fly.

**Manners.** He pauses when he is off screen or the tab is in the background. With reduced motion turned on, he is simply sitting, with the text already in place. His seat is measured from the real hairline on load, not assumed, so he sits on the line in the header and the footer alike.
