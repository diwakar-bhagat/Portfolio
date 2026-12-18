# USER-EXPERIENCE.md

How a visitor meets and uses the **Sandbox** on the home page (`src/components/LiveBuild.tsx`).
DESIGN.md says how it looks; this file says what the visitor does and what they get back.

## 1. How they find it

1. **By scrolling.** Between About and Elsewhere, in the same column, the sandbox opens like every other section: the muted label
   **Sandbox** on the left, and one sentence on the right that says what to do: "Ask about my work in the box below, or describe a project. An agent answers and builds the live site."
2. **It is already moving.** As soon as the grid is on screen, the box itself is built in from fine dots, then the first project is built in, then the
   next project's line types itself into the box and a cursor named "Diwakar" presses send. Nobody has
   to guess that the box takes text: they watch it being used.
3. **The box glows.** The prompt box carries the Border beam: a soft glow that breathes outside it while
   it waits, and travels round it while a site builds. It is the one gradient on the page, so it reads
   as the thing to touch.

## 2. What they can do

| They… | What happens |
| --- | --- |
| Do nothing | Every few seconds the next project's line is typed in and sent. The grid builds that live site. |
| Click into the box | The autoplay stops and the box clears. From now on they drive. |
| Type a line and press Enter (or ↑) | The line goes to the project whose words it shares most, and the grid builds that live site. |
| Type a question ("what did you do at ZenZebra?") or any line | The status says "Thinking". The agent (Gemma 4 on Workers AI, `functions/api/sandbox.js`) answers in one to three unhinged but true lines just above the box, from the site's public facts only. If the line is about a project, that site builds. |
| Ask about the wider world ("when does Avengers: Doomsday come out?"), then "who's in it?" | The agent looks it up in Wikipedia and answers from that, with today's date in mind; it remembers the last three exchanges. It takes a few seconds longer and counts as three of the site's 600. |
| Ask for tech news ("what's on Hacker News?", "new YC launches", "Sequoia news", "what's happening in SF?") | A short unhinged take, and the top five headlines as links under it, from feeds at most ten minutes old. X and Reddit can't be read; it says so and shows Hacker News. |
| Send more than 200 lines in a day, or the site passes 600 for the day | A line above the box says the answers have run out; the box matches the line against the projects' words, as below. |
| Type a line that matches nothing ("a weather app") | Nothing is built. The box says "No project of mine matches that", and the line under the heading says to try a name under the box. |
| Tap a name under the box ("Try: hireox, Payments, …") | That project's line is sent, as if typed. |
| Press ↻ Rebuild | The project on screen is built again. |
| Click the preview | The live site takes their clicks and scrolling ("Click to use it"). Until then, the page scrolls past it. |
| Press the window's red, yellow or green button | Red closes the preview; yellow shrinks it into its name under the box, still loaded; green shows it full screen (on an iPhone it opens the site in a new tab). "Bring back" / "Open again" on the empty grid, or the name, returns it. |
| Click "Open ↗" | The real site opens in a new tab. |

While a site is building, the box, Rebuild and the names wait (they are disabled), so the line sent, the
name selected and the site shown always agree.

## 3. What they see back

- Under the heading: the line that was sent (`› A checker that tests LLM answers against their sources`)
  and one sentence on the project.
- In the box: the status, "▸ Building TruTrace · 1.4s", then "✓ TruTrace is live · 2.7s".
- On the grid: the real site, running live in a browser frame, never a drawing of it.

## 4. Edges

- **A slow site** is built in after 8 seconds at most and finishes loading inside the frame.
- **A site that refuses to be framed** would show an empty frame. Check every new project's headers
  (`X-Frame-Options`, `frame-ancestors`) before adding it. The Tillwright demo allows this site only.
- **Phones**: the frame turns taller (4:5) so the site's first screen shows; Rebuild shrinks to ↻; nothing
  scrolls sideways.
- **Reduced motion**: no autoplay, no typing and no cursor. The build falls back to a short fade, and the
  visitor drives from the start.
- **Keyboard**: the box has a label, Enter sends, Shift+Enter makes a new line, every control is a real
  button with a name.

## 5. Adding a project

One entry in `PROJECTS` in `LiveBuild.tsx`: `name`, the live `url`, the one-line `ask` that gets typed,
the `keys` a visitor's own line is matched against, a `plan` sentence (no number the live site could
contradict), and the build `steps`. Then check its frame headers (section 4).
