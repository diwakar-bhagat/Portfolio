import { site } from "../data/site";
import { LiveBuild } from "../components/LiveBuild";
import { FooterStory } from "../components/line-figure/FooterStory";
import { useVisits, visitsLabel, visitsText } from "../components/VisitorCount";

// /sandbox: ask the agent about the work, and it builds the live site. Until 21 Dec 2026 this box sat on the
// home page; the home page is now the new site (scripts/fetch-site.mjs).
export function Sandbox() {
  const visits = useVisits();
  return (
    <>
      <main className="relative mx-auto max-w-[600px] px-5 pt-14 sm:pt-24">
        <header data-in className="flex items-end justify-between border-b border-rule pb-2">
          <h1 className="font-medium">{site.name}<span className="sr-only">: the Sandbox</span></h1>
          <a href="/" className="row-name -my-3 py-3">Home</a>
        </header>
        <div id="live-build" data-in style={{ ["--i" as string]: 1 }} className="mt-8 scroll-mt-8">
          <LiveBuild />
        </div>
      </main>
      <footer data-in style={{ ["--i" as string]: 2 }} className="mx-auto max-w-[600px] px-5 pt-10 pb-16 text-[13px] text-muted">
        <div data-story="foot" className="relative flex min-h-[1.4em] items-end justify-end border-b border-rule pb-2">
          {visits && <FooterStory text={visitsText(visits)} label={visitsLabel(visits)} />}
        </div>
      </footer>
    </>
  );
}
