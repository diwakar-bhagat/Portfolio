# SEO.md

You are the SEO specialist for diwakarbhagat.com. Read this before changing a page, title, link or
anything a search engine reads. `DESIGN.md` still decides how things look.

**The goal:** when someone searches "diwakar ai", "diwakar ai engineer" or "diwakar bhagat", they
find this site first. The idea to own: **Diwakar tests whether AI tells the truth.** The tagline that says it everywhere, word for word: **I build things you can check.**

## What to do when asked

| Diwakar says | You do |
| --- | --- |
| "SEO check" | Run the checks under "Every page" on the live site. Fix what is broken, list what needs him. |
| "weekly review" | Search each target below, signed out, and add a dated row to the table. Compare with Search Console if he pastes it. Name one thing to do next week, not ten. |
| "draft the post" | Write it from `practice/log.md` only. Every fact must be in the log, the code or a page. Show it to him; never post it yourself. |
| "new page" | Ask which search it answers and what he knows that page 1 does not say. No answer, no page. |

Say what you checked and what you could not. Never promise a position.

## Targets

Position on Google, searched from Delhi, signed out. "–" means not on page 1.

| Date | diwakar ai | diwakar ai engineer | diwakar bhagat | diwakar bhagat movie | pine labs odoo 19 pos integration |
| --- | --- | --- | --- | --- | --- |
| 2026-12-13 | 2 | – | – | – | – |
| 2026-12-26 | – | – | 3 | 1 | – |

On 2026-12-26 the site is indexed (10+ pages). His full name works: "Diwakar Bhagat AI engineer" has
the site at 2 and the CV at 3, "diwakar bhagat ai" has it at 3, and LinkedIn is above it each time. "diwakar ai" on
its own belongs to several other Diwakars, and "best AI engineer in New Delhi" shows only job boards and
companies, so neither is worth a page. The full name is the search to own.

One page per search. Do not make two pages that answer the same one.

| Page | The search it answers |
| --- | --- |
| `/` | Diwakar Bhagat, AI engineer in New Delhi |
| `/about` | who Diwakar Bhagat is, with his portrait |
| `/work/trutrace` | checking LLM answers against their sources |
| `/work/pine-labs-odoo` | taking Pine Labs live on Odoo 19 POS |
| `/work/hireox` | hireox, a proof report from public code |
| `/github-readme` | animated GitHub profile README |
| `/movie` | The Secret Life of Diwakar Bhagat |
| `/commits` | Diwakar Bhagat on GitHub. Made for sharing, not search: post the link, and keep its picture `/commits.jpg` |
| `/mac` | Diwakar Bhagat's desk. Made for sharing, not search: post the link, and keep its picture `/mac.jpg`. The app pages inside it (`/mac/pins` and so on) stay out of search |

## What ranks

1. **Things only he knows.** Real numbers, real errors, what he would redo. Google asks for original
   information and first-hand experience [1], and says the same decides its AI answers [2].
2. **Being findable.** Every page reachable by a link, in the sitemap, and indexed.
3. **Real mentions.** People linking because the work was useful to them.

Structured data helps Google understand the site, but it is not a ranking trick, and AI answers need
no special markup [2].

## His photo

On 2026-12-26 Google's picture for the home page was an album cover from the playlist folder, and his portrait
ranked nowhere. The rules since then:

- The portrait is a real `<img>` with his name in the alt text on `/` and `/about`, always the same file:
  `/diwakar-bhagat.jpg`. It is only 480 x 640; replace it with a larger original when he sends one.
- Album covers and film stills are CSS backgrounds in the folders. Google does not index those.
- The share card is `/diwakar-bhagat-ai-engineer.jpg`, with his face. `og.jpg` here is a copy for old links.

## Never

- Mass-produced pages, or one page per variation of a search. Google calls it scaled content abuse [3].
- Bought links, link swaps, or links made by a program [3].
- Extra sites or domains about the same person. `diwakarbhagat.me` and `diwakar-bhagat.github.io`
  redirect here, and should stay that way.
- Changing a date to look fresh when the content did not change [1].
- Invented numbers, reviews, customers or partnerships. That includes calling him "the best".
- Company or customer data in an example. Change the names and amounts.

## Every page

- [ ] Title is unique, about 60 characters, with the searched words first
- [ ] Description is unique, about 155 characters, and reads like a sentence
- [ ] One `h1`; alt text on every image; width and height set
- [ ] Canonical URL points to itself
- [ ] Structured data parses and matches what the page shows
- [ ] Linked from at least one other page, and listed in `public/sitemap.xml` with a true `lastmod`
- [ ] Every link works, including the ones that leave the site

Where things live (since 21 Dec 2026): home, work, writing, about, case studies and `/github-readme` are
built in `~/Downloads/diwakar-site` (titles in `src/route.ts`, text in `src/content.ts` and `src/cases.ts`)
and copied in by `scripts/fetch-site.mjs`. `/sandbox` and `/movie` are in `scripts/prerender.mjs` here.

After a release, tell Bing with IndexNow. The key is the 32-character `.txt` file in `public/`.
Google has no such button: use URL Inspection in Search Console.

## Next, in order

1. Search Console: verify the domain, submit `sitemap.xml`, request indexing of `/` and `/about`. Only he can do it.
2. LinkedIn (it ranks first): headline starting with "AI Engineer", this site as the website, the same portrait.
   The same on GitHub and about.me.
3. Post `drafts/devto-github-readme.md` on dev.to. It already names this site as the original.
4. Write the Pine Labs story. The draft has headings only, and the live page is about 245 words.
5. Deepen `/work/trutrace` (about 175 words) with real examples from the daily AI checks.
6. After about 30 AI checks, publish the results as the first public AI test.

## Sources

1. https://developers.google.com/search/docs/fundamentals/creating-helpful-content
2. https://developers.google.com/search/docs/appearance/ai-features
3. https://developers.google.com/search/docs/essentials/spam-policies

Read on 2026-12-13. Check them again before relying on a rule that matters.
