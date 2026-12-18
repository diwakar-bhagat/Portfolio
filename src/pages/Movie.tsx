import { Fragment } from "react";
import { site } from "../data/site";
import { FILM } from "../readme/profile";

// /movie: "The Secret Life of Diwakar Bhagat", the film from the GitHub profile README, on the site,
// so search engines can read it (README images are pictures; this page is text plus the pictures).
// Rendered to static HTML at build time (scripts/prerender.mjs). Same column, type, header line and
// footer line as the home page.
const SITE = "https://diwakarbhagat.com";

function Block({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-y-2 sm:grid-cols-[88px_minmax(0,1fr)]">
      <h2 className="font-normal text-muted">{label}</h2>
      <div className="space-y-3">{children}</div>
    </section>
  );
}

export function Movie() {
  return (
    <>
      <main className="mx-auto max-w-[600px] px-5 pt-14 sm:pt-24">
        <header className="flex items-end justify-between gap-6 border-b border-rule pb-2">
          <a href="/" className="row-name font-medium">{site.name}</a>
          <span className="shrink-0 text-muted">A movie on GitHub</span>
        </header>

        <article className="mt-8 space-y-9">
          <div className="space-y-1">
            <h1 className="font-medium text-balance">The Secret Life of Diwakar Bhagat <span className="text-muted">(2026)</span></h1>
            <p className="text-muted">The first GitHub movie from Diwakar Bhagat Productions. 日本語: ディワカル・バガットの秘密の人生</p>
          </div>

          <Block label="Watch">
            <p className="text-pretty">
              It plays as a manga chapter on <a href="https://github.com/diwakar-bhagat" className="row-name underline decoration-rule underline-offset-4">my GitHub profile</a>,
              read top to bottom, in Japanese with English beneath. Every page is below too.
            </p>
          </Block>

          <Block label="Story">
            <p className="text-pretty">
              A pencil-drawn man lives on a single line. In a thunderstorm he wishes he were stronger, and something answers: "I can fix you."
              Then a gang of small orange robots steals his pencil, the thing that draws his world. The chase runs through a ghost town at high
              noon, bullet time on a rooftop under a green sky, and an oar against a katana on a shoreline at dawn. On a sea cliff he meets the
              gang with empty hands. At the end of the line a masked tyrant is erasing it, and when the iron mask cracks, the face under it is
              his own. The two of them hold the pencil together and draw the line back. Then a panda brings tea.
            </p>
          </Block>

          <Block label="Made of">
            <p className="text-pretty">
              Code, not footage: every frame is drawn by TypeScript and played as animated SVG, with no JavaScript, GIFs or video.{" "}
              <a href="/github-readme" className="row-name underline decoration-rule underline-offset-4">How I made it</a>.
            </p>
          </Block>

          <Block label="Details">
            <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1">
              {FILM.details.map(([k, v]) => (<Fragment key={k}><dt className="text-muted">{k}</dt><dd>{v}</dd></Fragment>))}
            </dl>
          </Block>

          <Block label="Cast & crew">
            <ul className="space-y-1">
              {FILM.cast.map(([who, role]) => <li key={who}>{who}<span className="text-muted">, {role}</span></li>)}
            </ul>
          </Block>
        </article>
      </main>

      {/* the film, page by page, full width of the column */}
      <section id="film" aria-label="The film" className="mx-auto mt-12 max-w-[860px] space-y-3 px-5">
        {FILM.pages.map(([id, h, alt]) => (
          <picture key={id}>
            <source media="(prefers-color-scheme: dark)" srcSet={`${SITE}/readme/${id}-dark.svg`} />
            <img src={`${SITE}/readme/${id}-light.svg`} alt={alt} width={830} height={h} loading="lazy" decoding="async" className="block h-auto w-full" />
          </picture>
        ))}
      </section>

      <footer className="mx-auto max-w-[600px] px-5 pt-10 pb-16 text-[13px] text-muted">
        <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1 border-b border-rule pb-2 sm:flex-nowrap">
          <span className="min-w-0 [overflow-wrap:anywhere]">{FILM.tags.join(" ")}</span>
          <a href="/" className="row-name shrink-0">diwakarbhagat.com</a>
        </div>
      </footer>
    </>
  );
}
