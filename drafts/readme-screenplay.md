# The README screenplay

For the GitHub profile README (`diwakar-bhagat/diwakar-bhagat`). It replaces the readme-aura banners, the snake and the badge buttons.

Choreographed with the `choreograph` skill (roles, relationships, stillness, reduced motion). Motion values follow `emil-design-eng`: the figure is drawn on twos (12 drawings a second, 83 ms each), exactly like the site.

## What GitHub allows, and what that decides

| Fact | Consequence |
| --- | --- |
| No JavaScript and no page CSS in a README. An SVG image keeps its own `<style>` and CSS animations. | The figure is a pre-rendered animated SVG. Every drawing is one `<g>` frame, and a `steps()` animation shows one frame at a time. |
| The image restarts on every page load. | Anything "once" plays on every visit. Keep the entrance short (under 6 s), with a calm loop after it. |
| `<picture>` with `prefers-color-scheme` sources works in READMEs. | Two files per drawing, light and dark, using the site's tokens (`#fdfdfc`/`#1d1d1b`, `#0c0d0e`/`#e6e6e1`). |
| `@media (prefers-reduced-motion: reduce)` inside the SVG is honoured. | Reduced motion shows one still frame (him sitting) and nothing moves. |
| The README column is about 830 px wide on desktop, and the image scales down to about 350 px on a phone. | Lines are drawn 1.4× heavier than on the site so he survives the shrink. Nothing important is smaller than 6 px at phone size. |
| GitHub proxies images through its cache (camo). | A live image (the visit count) can lag by minutes to hours. Say "visits", never "live now". |

The words stay in plain markdown under the drawings, so the README reads fully with images off, in a screen reader and in search. The animation never holds back the text (hard rule 4).

## The script (the words, same for every direction)

Everything comes from `src/data/site.ts` and the CV. Nothing is new.

```md
<picture>…header.svg…</picture>

AI engineer in Model Town, New Delhi. I build backend and payment systems that run in stores every day, and AI products I ship on my own.

- **Pine Labs payments on Odoo 19 POS**, live in 6 stores, 150–200 bills a store a day. [Case study](https://diwakarbhagat.com/work/pine-labs-odoo)
- **HireOX.AI**, AI mock interviews with scored answers, about 10 paying users. [hireox.in](https://hireox.in)
- **TruTrace**, checks LLM answers against their sources: 38/70 → 55/70 correct in internal runs. [Case study](https://diwakarbhagat.com/work/trutrace)

Open to freelance and full-time work in AI and software engineering.
[diwakarbhagat.pro@gmail.com](mailto:diwakarbhagat.pro@gmail.com) · [+91 70489 80055](tel:+917048980055) · [diwakarbhagat.com](https://diwakarbhagat.com)

<picture>…footer.svg…</picture>
```

Fix on the way: the current README links `diwakarkumarbhagat7@gmail.com`, and the site uses `diwakarbhagat.pro@gmail.com`. The new one uses the site's address. [FILL IN: confirm which address you want public]

---

## Direction 1: The line (header)

**Logline.** Your name sits on a hairline. Something pushes up through the line, and it's him. He climbs out, stands, looks at the reader, and sits on the end of the line with his legs over the edge. He stays there.

**Canvas.** 830 × 96. The hairline is at y 72 and runs the full width. Your name is set left on the line (14 px, weight 500, the site's look). He emerges at x 700, near the right end, so there's no long walk.

### Screenplay

| # | Time | Beat | What the reader sees |
| --- | --- | --- | --- |
| 1 | 0.0 s | **Still.** | The name and the line, nothing moving. The reader reads the name first; that's the point of the hold. |
| 2 | 0.6 s | **Hands.** | Two small hands push up through the line and grip it. The line is drawn over the wrists, so they come *out of* it. Below the line is clipped. |
| 3 | 1.6 s | **Peek.** | The top of his head rises, eyes level with the line. Two short struggles, 1 px down and up, the second smaller. |
| 4 | 2.5 s | **Pull out.** | He hauls himself up, crouches on the line and stands. |
| 5 | 3.6 s | **Look.** | He looks left at your name, then at the reader. The eyes move and the body doesn't. |
| 6 | 4.4 s | **Sit.** | He turns, sits on the end of the line, and his legs drop over the edge. |
| 7 | 5.1 s → | **Loop (4 s).** | Legs swing out of phase. One blink in the loop. The pencil boil keeps every line alive at 12 drawings a second. |

### Choreography (choreograph, Part 1)

| Element | Role | Starts | Duration | Motion | Relationship |
| --- | --- | --- | --- | --- | --- |
| Figure | Lead | 0.6 s | 4.5 s, then a 4 s loop | climb out, stand, look, sit | — |
| Line under his hands | Support | 0.6 s | 1.0 s | dips about 1 px where he grips, springs back on the pull | **Together** with the hands (cause and effect: his weight) |
| Name | Static | — | — | — | Read first. It never moves. |
| Hairline (rest) | Static | — | — | — | — |

### What doesn't move, and why (Part 2)

- **Your name.** It's the one thing the reader came for. Motion would compete with him.
- **No sparkles, dust or "pop" lines on the pull-out.** He is the only event.
- **No typing effect on the text below.** That would be a second entrance in the same container (hard rule 1).

### Feel check (Part 3)

Scrub frames 7 to 14 (the grip). The hands must read as coming *through* the line, not sliding in front of it. If they look pasted on, draw the line over the knuckles for one more frame. Then watch the sit at 50% size: if his legs blur into the line, push them 1 px further from the edge.

**Weight.** About 62 entrance frames and 48 loop frames, near 120 KB per theme.

---

## Direction 2: He writes it (header, alternative)

**Logline.** He stands at the left end of the line with a pencil and writes one line of your bio by hand, walking as he writes, then caps the pencil and sits at the end of what he wrote.

**Canvas.** 830 × 110. The sentence must stay short to read at phone size. Script: **"AI engineer, New Delhi. I ship payments and AI."** It's 47 characters, set in a single-stroke pencil hand at 18 px so it is still about 8 px tall on a phone.

### Screenplay

| # | Time | Beat | What the reader sees |
| --- | --- | --- | --- |
| 1 | 0.0 s | **Ready.** | The name on the line. He is already standing at the left end, pencil up. |
| 2 | 0.4 s | **Writes.** | The pencil tip draws each letter as he walks right with planted feet. The ink appears exactly under the tip, never ahead of it. |
| 3 | 4.6 s | **Done.** | He lifts the pencil, steps back one step and looks at the line. |
| 4 | 5.3 s | **Sits.** | He sits on the end of the sentence, legs over. |
| 5 | 6.0 s → | **Loop.** | Legs swing, blink. The handwriting stays. |

### Choreography (choreograph, Part 1)

| Element | Role | Starts | Duration | Motion | Relationship |
| --- | --- | --- | --- | --- | --- |
| Handwriting | Lead | 0.4 s | 4.2 s | strokes revealed letter by letter | — |
| Figure and pencil | Support | 0.4 s | 4.2 s | walks with the writing | **Carry**: the pencil tip *is* the stroke's head. Both come from one position per frame. |
| Name | Static | — | — | — | — |

**What doesn't move:** the finished letters. No wobble once written; only the figure keeps his boil.

**Feel check:** scrub any frame where the tip changes letters. The ink must never lead the tip. One frame of lead breaks the illusion.

**Risk.** It replays on every visit, so return visitors watch 4 seconds of writing again. The text also exists as plain markdown below, so nobody waits on it. That's why it's the alternative, not the pick.

---

## Direction 3: The cowboy (footer, live count)

**Logline.** The visit count sits at the right end of a bottom hairline. The orange bot pops out of the line, grabs it and runs. He gallops in on the horse, lassos the bot, rides back with the count held overhead, puts it back and sits beside it. Then quiet.

**Canvas.** 830 × 90, served live by a Cloudflare Pages Function (`/readme/foot.svg?theme=light|dark`). The function draws today's real count into the frames. The bot is the site's original orange robot (`#d97757`), not anyone's logo.

### Screenplay (cut down from the site's 22 s story to about 11 s)

| # | Time | Beat | What the reader sees |
| --- | --- | --- | --- |
| 1 | 0.0 s | **Still.** | "1,234 visits" at the right end of the line. He sits beside it, legs swinging. |
| 2 | 1.2 s | **Bot.** | The bot rises out of the line at the far right, grabs the count, lifts it overhead and runs left. |
| 3 | 2.6 s | **Horse.** | The horse gallops in from the right. He's already riding it; the mount is cut. |
| 4 | 3.2 s | **Chase.** | They gain on the bot across the line, him swinging the lasso. |
| 5 | 6.0 s | **Throw.** | The loop arcs out and closes on the bot. A yank, and the count flies into his raised hand. |
| 6 | 7.2 s | **Ride back.** | Right, dragging the bot. The count is held up clear of his head. |
| 7 | 9.4 s | **Release.** | The bot shakes off the loop and dives into the line. |
| 8 | 10.2 s | **Home.** | He hops down and lowers the count into its place. The horse trots off the right edge, and he sits. |
| 9 | 11.0 s → | **Rest (30 s), then repeat from 2.** | Legs swing. Thirty seconds of quiet between chases, so it's an event, not noise (attention loop rule). |

### Choreography (choreograph, Part 1)

| Element | Role | Starts | Duration | Motion | Relationship |
| --- | --- | --- | --- | --- | --- |
| Visit count | Lead | 1.2 s | 9 s | carried, thrown, carried home | — (the thing everyone is after) |
| Bot | Support | 1.2 s | 8.6 s | pops, runs, caught, dragged, dives | **Sequence** before the horse (cause: the theft) |
| Rider and horse | Support | 2.6 s | 8.4 s | gallop, lasso, ride back | **Overlap** with the bot's run |
| Rope | Support | 6.0 s | 3.4 s | from hand to bot | **Carry**: both ends come from the hand and the bot each frame, never animated on their own |
| Hairline | Static | — | — | — | — |

### What doesn't move, and why (Part 2)

- **The count's text never animates on its own.** It only goes where a hand takes it, and it's always above heads and inside the row (fixed in the site's footer tonight).
- **No dust clouds or speed lines.** The gallop cycle carries the speed.

### Feel check (Part 3)

Scrub 5.8 to 6.4 s, where the loop closes. The ring must land *on* the bot as the yank starts, not a frame before. Then check at phone width that "1,234 visits" is still at least 9 px tall.

**Live caveat.** GitHub's image cache decides when the number refreshes. The function sends `Cache-Control: no-cache`, which usually means minutes. If the function fails, the README shows nothing rather than a broken image: the `<picture>` falls back to a still footer.

---

## Recommended cut

**Direction 1 on top, Direction 3 at the bottom.** It's the same top-and-bottom structure as diwakarbhagat.com: he climbs out of the header line, and he guards the count on the footer line. The words sit between them in plain markdown. Direction 2 stays on the shelf.

## How it's produced (no hand-drawn frames)

1. `scripts/readme/render.mjs` imports the existing figure code (`draw`, poses, `gait`, `horse`, `bot`). It runs each timeline with a fixed clock at 83 ms steps and writes every drawing as an SVG `<g>`, with coordinates rounded to 1 decimal.
2. Each file holds its frames plus one `<style>`: an entrance animation that plays once, a loop animation that starts when the entrance ends, a reduced-motion rule showing only the sitting frame, and light or dark colours.
3. The header SVGs are static files in the profile repo. The footer is the Pages Function, which reuses the same renderer with the live count.
4. `README.md` for the profile is generated from `src/data/site.ts`, so the site and the README never disagree. A local script writes it before you push the profile repo.

## Not used, and why

- **Vertical MP4 skills (the mavgpt.ai pack, Remotion, Hyperframes).** They make videos. GitHub shows an MP4 as a player you have to press, and never as an autoplaying loop in a README, so the figure wouldn't move by itself. They'd also need reviewing before going into `~/.claude/skills`, per your global rules.
- **GIF.** It's blurry at retina, has no dark mode and no reduced motion, and would be about 5 to 10× the size of the SVG.
- **Stats cards, snake, badges.** These are the slop being removed.
