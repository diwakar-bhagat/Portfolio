import { Fragment } from "react";
import { site, sections, type Row as RowData, type Section as SectionData } from "./data/site";
import { cases } from "./data/cases";
import repos from "./data/repos.json";
import { LiveBuild } from "./components/LiveBuild";
import { FooterStory } from "./components/line-figure/FooterStory";
import { HeaderStory } from "./components/line-figure/HeaderStory";
import { useVisitTotal } from "./components/VisitorCount";

type Repo = { name: string; url: string; description: string | null; stars: number; pushed: string };

const today = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long" });
const monthYear = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", { month: "short", year: "numeric" });

// One row: name and description lead and wrap; the value trails on the same baseline.
function Row({ row, child = false }: { row: RowData; child?: boolean }) {
  return (
    <li>
      <div className="flex items-baseline justify-between gap-6">
        <p className="flex min-w-0">
          {/* hanging indent: wrapped lines align with the text, not under the glyph */}
          {child && <span aria-hidden className="me-2 shrink-0 text-faint">└</span>}
          <span className="min-w-0">
            {row.href ? <a href={row.href} className="row-name">{row.name}</a> : <span className="text-fg">{row.name}</span>}
            {/* room for the handwritten "New" the line figure adds, right after the name */}
            {row.newest && <span data-story="new" aria-hidden className="inline-block w-6" />}
            {row.what && <span className="text-muted">, {row.what}</span>}
          </span>
        </p>
        {row.value && <span className="shrink-0 whitespace-nowrap text-muted tabular-nums">{row.value}</span>}
      </div>
      {row.children && (
        <ul className="ms-1 mt-1 space-y-1">
          {row.children.map((c) => <Row key={c.name} row={c} child />)}
        </ul>
      )}
    </li>
  );
}

// A section: the label sits in its own narrow column, the rows in the other.
function Section({ section, index }: { section: SectionData; index: number }) {
  const id = `s-${section.label.toLowerCase()}`;
  return (
    <section aria-labelledby={id} data-in style={{ ["--i" as string]: index }} className="grid gap-y-2 sm:grid-cols-[88px_minmax(0,1fr)]">
      <h2 id={id} className="font-normal text-muted">{section.label}</h2>
      <ul className="space-y-1">
        {section.rows.map((r) => <Row key={r.name} row={r} />)}
      </ul>
    </section>
  );
}

// About: the one photo on the page, below the fold (DESIGN.md: no images above the fold, under 80 KB,
// width and height set). Named diwakar-bhagat.jpg with matching alt text, so it can be found by name.
function About({ index }: { index: number }) {
  return (
    <section aria-labelledby="s-about" data-in style={{ ["--i" as string]: index }} className="grid gap-y-2 sm:grid-cols-[88px_minmax(0,1fr)]">
      <h2 id="s-about" className="font-normal text-muted">About</h2>
      <div className="flex items-start gap-4">
        <img
          src="/diwakar-bhagat.jpg" alt="Diwakar Bhagat" width={480} height={640}
          loading="lazy" decoding="async"
          className="h-[120px] w-[90px] shrink-0 rounded-md bg-rule object-cover"
        />
        <p className="min-w-0 text-pretty">
          {site.about}
        </p>
      </div>
    </section>
  );
}

export default function App() {
  const visits = useVisitTotal();
  const recent = (repos as Repo[]).slice(0, 4);
  const github: SectionData | null = recent.length
    ? { label: "GitHub", rows: recent.map((r) => ({ name: r.name, href: r.url, what: r.description ?? undefined, value: monthYear(r.pushed) })) }
    : null;
  const studies: SectionData = { label: "Case studies", rows: cases.map((c) => ({ name: c.title, href: `/work/${c.slug}` })) };
  const rest = sections.slice(2); // Education, Elsewhere
  const all = [sections[0], sections[1], studies, ...(github ? [github] : []), ...rest];
  const aboutAt = all.findIndex((s) => s.label === "Elsewhere");

  return (
    <>
      <main data-story="main" className="relative mx-auto max-w-[600px] px-5 pt-14 sm:pt-24">
        <header data-story="line" data-in style={{ ["--i" as string]: 0 }} className="flex items-end justify-between border-b border-rule pb-2">
          <h1 className="font-medium">{site.name}</h1>
          <span className="lf-slot text-muted">
            <time data-story="date" className="lf-text" suppressHydrationWarning dateTime={new Date().toISOString().slice(0, 10)}>{today}</time>
          </span>
        </header>

        <div className="mt-8 space-y-9">
          {all.map((s, i) => (
            <Fragment key={s.label}>
              {i === aboutAt && <About index={2 + i * 2} />}
              <Section section={s} index={3 + i * 2} />
            </Fragment>
          ))}
        </div>
        <HeaderStory today={today} newest={sections.flatMap((x) => x.rows).find((r) => r.newest)?.name ?? ""} />
      </main>

      <div id="live-build" data-in style={{ ["--i" as string]: 3 + all.length * 2 }} className="mt-16 scroll-mt-8">
        <LiveBuild />
      </div>

      <footer data-in style={{ ["--i" as string]: 4 + all.length * 2 }} className="mx-auto max-w-[600px] px-5 pt-10 pb-16 text-[13px] text-muted">
        <div data-story="foot" className="relative flex min-h-[1.4em] items-end justify-end border-b border-rule pb-2">
          {visits && (
            <FooterStory
              text={`${visits.toLocaleString("en-US")} ${visits === 1 ? "visit" : "visits"}`}
              label={`${visits} visits, counted without cookies`}
            />
          )}
        </div>
      </footer>
    </>
  );
}
