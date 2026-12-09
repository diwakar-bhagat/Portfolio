import { site } from "../data/site";
import { cases, type Case } from "../data/cases";

// A case study page. Rendered to static HTML at build time (scripts/prerender.mjs); it ships no
// JavaScript, so it reads the same to a person, a search engine and a link preview.
// Same column, type and tokens as the home page.

function Block({ label, items }: { label: string; items: string[] }) {
  return (
    <section className="grid gap-y-2 sm:grid-cols-[88px_minmax(0,1fr)]">
      <h2 className="font-normal text-muted">{label}</h2>
      <div className="space-y-3">
        {items.map((t) => <p key={t} className="text-pretty">{t}</p>)}
      </div>
    </section>
  );
}

export function CaseStudy({ c }: { c: Case }) {
  const others = cases.filter((x) => x.slug !== c.slug);
  return (
    <main className="mx-auto max-w-[600px] px-5 pt-14 pb-16 sm:pt-24">
      <header className="flex items-end justify-between gap-6 border-b border-rule pb-2">
        <a href="/" className="row-name font-medium">{site.name}</a>
        <span className="shrink-0 text-muted">{c.role}</span>
      </header>

      <article className="mt-8 space-y-9">
        <div className="space-y-1">
          <h1 className="font-medium text-balance">{c.title}</h1>
          {(c.demo || c.link) && (
            <p className="text-muted">
              {c.demo && <a href={c.demo.href} className="row-name underline decoration-rule underline-offset-4">{c.demo.label}</a>}
              {c.demo && c.link && " / "}
              {c.link && <a href={c.link.href} className="row-name">{c.link.label}</a>}
            </p>
          )}
        </div>
        <Block label="Context" items={c.context} />
        <Block label="What I built" items={c.built} />
        <Block label="Result" items={c.result} />
        <Block label="Stack" items={[c.stack]} />
        <section className="grid gap-y-2 sm:grid-cols-[88px_minmax(0,1fr)]">
          <h2 className="font-normal text-muted">Hire me</h2>
          <p className="text-pretty">
            I take freelance and full-time work in AI and software engineering, from New Delhi.{" "}
            <a href="mailto:diwakarbhagat.pro@gmail.com?subject=Work%20with%20Diwakar" className="row-name underline decoration-rule underline-offset-4">Email me</a>{" "}
            or <a href="tel:+917048980055" className="row-name underline decoration-rule underline-offset-4">call +91 70489 80055</a>.
          </p>
        </section>
        <section className="grid gap-y-2 sm:grid-cols-[88px_minmax(0,1fr)]">
          <h2 className="font-normal text-muted">More work</h2>
          <ul className="space-y-1">
            {others.map((o) => <li key={o.slug}><a href={`/work/${o.slug}`} className="row-name">{o.title}</a></li>)}
            <li><a href="/" className="row-name">Everything else</a><span className="text-muted">, diwakarbhagat.com</span></li>
          </ul>
        </section>
      </article>
    </main>
  );
}
