# The Secret Life of Diwakar Bhagat — plan

A film told as a manga chapter, for the GitHub profile README. Original cast, the site's pencil.
Emotional reference: quiet, wide, wordless manga pages (big skies, small figures, a back turned to
the sea, a face half in shadow), with the action scenes as the loud pages between them.

## The problem that decides the format

A README can't run code. Every image starts playing the moment the page loads, **all at once**. So
if chapter 3 is a separate image, it is already halfway through when you scroll to it. Separate
animated images can never play *in sequence*. Two ways around it:

| | A. One film | B. A manga chapter (recommended) |
| --- | --- | --- |
| What | One image plays the whole movie in order: title, chapters, page turns, credits, timecode ticking in the corner. | Each image is one manga **page**, read top to bottom in story order. Pages are mostly still compositions that breathe (wind in the grass, clouds, hair, a looping key beat). |
| Chronology | Perfect: one clock. | Perfect: the reader's eyes are the clock, the way manga works. |
| Weight | Heavy: ~90 s of drawings in one file (several MB). GitHub's image proxy may refuse it, and phones may stutter. | Light: each page is small and loads on its own. |
| Risk | All or nothing: one failure blanks the README. | One page failing still leaves the story. |
| Feel | A movie in a tiny box. | A chapter you scroll through, which is what the reference pages are. |

**Pick B.** It keeps the chronology without fighting GitHub, and it looks like the pages you sent.
The film feel comes from the title page, timecodes, page turns and credits.

## The story (chronological twist + cliffhanger)

**MacGuffin: his pencil.** The line he lives on is drawn by it. Iron Mask wants to erase the line.

**Twist: it opens at the end.** The first page is the quiet aftermath: he kneels in tall grass under
a huge sky, the panda's paw on his shoulder (a nod to the first reference page). No idea why yet.
Then: **72時間前** (72 hours earlier), and the chapter runs in order to explain that page.

**Second twist, at the climax:** Iron Mask's mask cracks and falls. Under it is **him**, drawn in
smudged, unsure pencil: his own doubt. The fight was never with a stranger. That's why the
opening page is grief, then relief.

| # | Page | Beat | Motion (loops) | Words (Japanese bubbles, as manga) |
| --- | --- | --- | --- | --- |
| — | **Header** | His name **Diwakar Bhagat** hand-lettered in pencil on the line. He climbs out of the line, pushes the crooked "g" upright with his shoulder, then sits on the "B" swinging his legs. | Pixar-style title play with the letters (original, not the lamp). | none, just the name |
| 0 | **Cold open** | 00:00:00. Kneeling in tall grass, the panda's paw on his shoulder, clouds drifting. Silence. | Grass and clouds sway; his shoulders shake once. | 「…強くなりたい。」 (I want to be stronger.) |
| 1 | **Title card** | **THE SECRET LIFE OF DIWAKAR BHAGAT.** Then 72時間前. | A page turn reveals it. | |
| 2 | **Ch.1 荒野の決闘** | The orange gang steal his pencil at high noon. The standoff, he wins, but the pencil is gone: a bot on the horizon rides off with it. | The draw (existing scene), plus the thief at the end. | 「日が沈む前に、決めようか。」 |
| 3 | **Ch.2 弾丸の時間** | He chases them to the rooftops. Bullet time. An agent drops a clue: a cherry petal. | The lean-back (existing). | 「遅いな。」 |
| 4 | **Ch.3 刀の決闘** | The petal leads to the panda samurai. They duel, then the panda becomes an ally: it knows where the pencil is. | The duel (existing). | 「…見事。」「案内しよう。」 (I'll show you the way.) |
| 5 | **Quiet page** | Dusk. He sits alone on a rock by the sea, back to us, sparkles on the water (reference page 2). | Waves, sparkles, his cloak in the wind. | 「もっと優しく…もっと強く。」 (Kinder… stronger.) |
| 6 | **Ch.4 鋼の決戦** | Iron Mask holds the pencil and is erasing the line itself: the line breaks, segment by segment. Beam clash; Rope swings in. | The clash (existing) with the line being rubbed out. | 「降伏しろ。」「断る。」「待たせたな！」 |
| 7 | **The face** | Close-up: the mask cracks and falls. Half the face is in heavy shadow (reference page 3). It's his face. | Only the crack and one blink. | 鉄仮面: 「俺は…お前だ。」 (I… am you.) |
| 8 | **The answer** | He doesn't hit him. He holds out the pencil. The shadow-him takes it, and fades into the line, which redraws itself. **This is the moment the cold open was about.** | The line redraws left to right. | 「一緒に描こう。」 (Let's draw it together.) |
| 9 | **Credits** | Black page, rolling credits. **Diwakar Bhagat**: the sketch figure bows. **Claude sensei**: the orange bot bows. Then the panda, Rope and the orange gang each take a bow. | A slow roll, each bow on its line. | Names in English (credits are the one place for them) |
| — | **Footer (post-credits)** | The line is calm. Then two horn tips poke up through it, far right. A beat. A third, unknown silhouette is drawn on the horizon. **つづく** (to be continued). | Horn tips rise and twitch; the silhouette sketches itself in. | 「まだ…終わってない。」 |

**Film grammar on every page:**
- **Timecode** bottom right, like a film print (`00:03:12:04`), ticking while the page plays. It also orders the pages: each starts where the last left off.
- **Page turn** at load: each page arrives with a page-curl sweep from the right edge (a paper fold plus shadow), so scrolling feels like turning pages.
- **Ma (silence):** every action page has one panel with no words before its big beat.
- **Panel cuts (komawari):** action pages split into 2–3 slanted panels; quiet pages are a single wide panel.
- **Light and dark** versions; reduced motion shows each page as a still. That's still a complete manga.

## The hook that keeps people coming back

The post-credits silhouette is the next villain. Each time you push a new chapter, a new page appears
in the README and the footer changes. The README becomes a **serial**, and people check back to see what
happened. Chapter 2's villain can be one of your real problems as a story (a crashing server, a
deadline), drawn as a creature.

## Build order

1. Page engine: page-turn reveal, timecode, slanted panels, the shadow-face renderer, grass, clouds, sea.
2. Header (letters) and footer (cliffhanger): the frame of the whole thing.
3. Cold open, quiet page, the face, the answer: the new emotional pages.
4. Re-cut the four existing scenes into pages with the story threads (stolen pencil, petal clue, erased line).
5. Credits.
6. Check every page at desktop and phone width, light and dark, then publish.
