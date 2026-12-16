import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useAnimationControls, useReducedMotion } from "framer-motion";

// An agent builds my work live, one project at a time, the way the Creative agent thread reads: the
// prompt, what the agent is doing, its one-line plan. Then the real site, running live in a browser
// frame, is built in on the dotted grid with the transitions.dev UI generation effect, the way
// transitions.dev shows working components instead of pictures of them. Nothing here is drawn.
// A collaborator cursor named "Diwakar" picks the next project and the frame morphs into it.
// Effect: transitions.dev UI generation, src/vendor/transitions (see its LICENSE.txt), loaded on demand.

type Gen = {
  generate: (el: Element, o?: Record<string, unknown>) => { finished: Promise<unknown>; cancel: () => void };
  transform: (a: Element, b: Element, o?: Record<string, unknown>) => { finished: Promise<unknown>; cancel: () => void };
};

const PROJECTS = [
  { id: "hireox", name: "hireox", url: "https://hireox.in", plan: "Proof reports from public code, a link for every line.",
    steps: ["Opening hireox.in", "Loading the live site"], done: "Live" },
  { id: "pos", name: "Payments", url: "/work/tillwright/demo/", plan: "The Pine Labs till I took live on Odoo 19, rebuilt to try in the browser. Nothing is charged.",
    steps: ["Opening the till demo", "Loading the terminal"], done: "Live" },
  { id: "trutrace", name: "TruTrace", url: "https://trutrace.pages.dev", plan: "Checks LLM answers against their sources: every field carries its evidence, or it is not asserted.",
    steps: ["Opening trutrace.pages.dev", "Loading the live site"], done: "Live" },
  { id: "shop", name: "D2C shop", url: "https://shop.zenzebra.in", plan: "ZenZebra's direct to consumer storefront.",
    steps: ["Opening shop.zenzebra.in", "Loading the live site"], done: "Live" },
  { id: "sic7", name: "SicSeven", url: "https://sicseven.com", plan: "A coin headed for Base with no mint button, no tax and no hobbies. Launching soon.",
    steps: ["Opening sicseven.com", "Loading the live site"], done: "Live" },
  { id: "film", name: "Film", url: "/movie", plan: "My GitHub README as a hand-drawn manga film: SVG pages played by CSS.",
    steps: ["Opening the film", "Loading the pages"], done: "Live" },
] as const;
type Id = (typeof PROJECTS)[number]["id"];
const byId = (id: Id) => PROJECTS.find((p) => p.id === id)!;
const FIRST: Id = "hireox";
const host = (url: string) => (url.startsWith("/") ? `diwakarbhagat.com${url}` : url.replace(/^https?:\/\//, ""));

const EASE_MOVE = [0.45, 0, 0.15, 1] as const;
const LOAD_WAIT = 8000; // a slow site still gets built in; it finishes loading inside the frame
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
// Pause the autoplay while the browser tab is hidden (view transitions abort there).
const whenVisible = () =>
  document.hidden
    ? new Promise<void>((r) => document.addEventListener("visibilitychange", function on() {
        if (!document.hidden) { document.removeEventListener("visibilitychange", on); r(); }
      }))
    : Promise.resolve();

// The thread's status line: "Building · 1.4s" while the agent works, "Live in 2.9s" after.
function useStopwatch(running: boolean) {
  const [ms, setMs] = useState(0);
  const start = useRef(0);
  useEffect(() => {
    if (!running) return;
    start.current = performance.now();
    setMs(0);
    const t = setInterval(() => setMs(performance.now() - start.current), 100);
    return () => { clearInterval(t); setMs(performance.now() - start.current); };
  }, [running]);
  return (ms / 1000).toFixed(1);
}

export function LiveBuild() {
  const reduced = useReducedMotion();
  const wrap = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const frames = useRef<Partial<Record<Id, HTMLElement | null>>>({});
  const chips = useRef<Partial<Record<Id, HTMLButtonElement | null>>>({});
  const loaded = useRef<Partial<Record<Id, () => void>>>({});
  const loadWaits = useRef<Partial<Record<Id, Promise<void>>>>({});
  const gen = useRef<Gen | null>(null);
  const autoplay = useRef(!reduced);
  const currentRef = useRef<Id>(FIRST);
  const lock = useRef(false);

  const [current, setCurrent] = useState<Id>(FIRST);
  const [visible, setVisible] = useState<Id[]>([FIRST]);
  const [mounted, setMounted] = useState<Id[]>([]); // frames whose site has been asked to load
  const [using, setUsing] = useState(false); // the visitor clicked into the live site
  const [busy, setBusy] = useState(true);
  const [started, setStarted] = useState(false);
  const seconds = useStopwatch(busy && started);
  const cursor = useAnimationControls();
  const [pressed, setPressed] = useState(false);

  // Start loading a site, and wait (up to LOAD_WAIT) until it has loaded.
  const load = useCallback((id: Id) => {
    if (!loadWaits.current[id]) {
      loadWaits.current[id] = new Promise<void>((r) => { loaded.current[id] = r; setTimeout(r, LOAD_WAIT); });
      setMounted((m) => (m.includes(id) ? m : [...m, id]));
    }
    return loadWaits.current[id]!;
  }, []);

  const build = useCallback(async (id: Id) => {
    const el = frames.current[id];
    if (!gen.current || !el || lock.current) return;
    const p = byId(id);
    lock.current = true;
    setStarted(true);
    setBusy(true);
    setUsing(false);
    try {
      await load(id);
      await gen.current.generate(el, { mode: "skeleton-texts", steps: [...p.steps], done: p.done }).finished;
    } finally { lock.current = false; setBusy(false); }
  }, [load]);

  const go = useCallback(async (to: Id) => {
    const from = currentRef.current;
    const a = frames.current[from], b = frames.current[to];
    if (!gen.current || !a || !b || to === from || lock.current) return;
    lock.current = true; // one build at a time: a visitor's tap and the autoplay cursor can land together
    setBusy(true);
    setUsing(false);
    setCurrent(to);
    try {
      await load(to);
      setVisible([from, to]);
      b.hidden = false; // laid out (still invisible) so it can be measured
      // morph: false keeps the change inside the frame. The default morph uses the browser's View
      // Transitions, which snapshot and cross-fade the whole page.
      await gen.current.transform(a, b, { versions: [byId(from).name, byId(to).name], morph: false }).finished;
    } finally {
      a.hidden = true;
      a.style.visibility = "";
      currentRef.current = to;
      setVisible([to]);
      lock.current = false;
      setBusy(false);
    }
  }, [load]);

  // Cursor positions are measured from the real elements, never hard-coded.
  const pointAt = (el: Element, fx = 0.55, fy = 0.6) => {
    const w = wrap.current!.getBoundingClientRect(), r = el.getBoundingClientRect();
    return { x: r.left - w.left + r.width * fx, y: r.top - w.top + r.height * fy };
  };

  const clickChip = useCallback(async (to: Id) => {
    const frame = frames.current[currentRef.current], chip = chips.current[to];
    if (!frame || !chip) return;
    load(to); // start the next site while the cursor travels
    await cursor.start({ ...pointAt(frame, 0.92, 0.8), opacity: 1, transition: { opacity: { duration: 0.2 }, x: { duration: 0 }, y: { duration: 0 } } });
    await sleep(250);
    await cursor.start({ ...pointAt(chip), transition: { duration: 0.7, ease: EASE_MOVE } });
    if (!autoplay.current) return; // the visitor took over while the cursor was on its way
    setPressed(true);
    await sleep(140);
    setPressed(false);
    await go(to);
    await cursor.start({ ...pointAt(frames.current[to]!, 0.95, 0.35), transition: { duration: 0.7, ease: EASE_MOVE } });
  }, [cursor, go, load]);

  const takeOver = () => {
    autoplay.current = false;
    cursor.start({ opacity: 0, transition: { duration: 0.2 } });
  };

  // Load the runtime, build the first site once the canvas is in view, then autoplay.
  useEffect(() => {
    let alive = true;
    const io = new IntersectionObserver(async (entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      load(FIRST);
      gen.current = await import("../vendor/transitions/ui-generation.js");
      await document.fonts.ready;
      if (!alive) return;
      await build(FIRST);
      while (alive && autoplay.current) {
        await sleep(4200); // long enough to look at the live site
        await whenVisible();
        if (!alive || !autoplay.current) break;
        const i = PROJECTS.findIndex((p) => p.id === currentRef.current);
        await clickChip(PROJECTS[(i + 1) % PROJECTS.length].id);
      }
    }, { threshold: 0.4 });
    if (stage.current) io.observe(stage.current);
    return () => { alive = false; io.disconnect(); };
  }, [build, clickChip, load]);

  const p = byId(current);
  // Inside one of these frames (this site showing itself), never build frames again.
  if (typeof window !== "undefined" && window.self !== window.top) return null;

  return (
    <section aria-label="Live build" className="mx-auto mt-14 max-w-[1120px] overflow-x-clip px-5">
      <div ref={wrap} className="relative">
        {/* The thread: prompt, status, plan. The Creative agent's reading order, in this page's voice. */}
        <div aria-live="polite" className="mx-auto mb-4 grid max-w-[600px] gap-2">
          <p className="ml-auto max-w-[85%] rounded-[14px_14px_4px_14px] bg-card-2 px-3.5 py-2 text-[14px] leading-[1.45]">
            Show {p.name}, live
          </p>
          <div className="flex items-center justify-between gap-3">
            <p className="font-mono text-[12px] leading-[1.4] text-muted tabular-nums">
              {!started ? "▸ Waiting for the canvas" : busy ? `▸ Building · ${seconds}s` : `✓ Live in ${seconds}s`}
            </p>
            <button
              type="button"
              disabled={busy}
              onClick={() => { takeOver(); build(currentRef.current); }}
              className="-my-2 min-h-9 cursor-pointer rounded-full px-2 font-mono text-[12px] text-muted transition-colors duration-150 hover:text-fg active:scale-[0.97] disabled:cursor-progress disabled:opacity-50"
            >
              ↻ Rebuild
            </button>
          </div>
          <p className="text-[14px] leading-[1.55]">{p.plan}</p>
        </div>

        <div
          ref={stage}
          className="dot-grid relative grid min-h-[480px] place-items-center overflow-hidden rounded-[18px] border border-rule px-3 py-10 sm:min-h-[560px] sm:px-6 sm:py-14"
        >
          <span aria-hidden className="pointer-events-none absolute inset-y-0 left-1/2 border-l border-dashed border-rule" />
          <span aria-hidden className="pointer-events-none absolute inset-x-0 top-1/2 border-t border-dashed border-rule" />
          <div className="relative z-[1] grid w-full max-w-[640px] [&>*]:[grid-area:1/1]">
            {PROJECTS.map(({ id, name, url }) => (
              <article
                key={id}
                ref={(el) => { frames.current[id] = el; }}
                aria-label={`${name}, live preview`}
                hidden={!visible.includes(id)}
                // hidden frames stay laid out (invisible) so the morph can measure them
                className="overflow-hidden rounded-2xl border border-card-line bg-card shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-12px_rgba(0,0,0,0.12)] [&[hidden]]:invisible [&[hidden]]:block"
              >
                <div className="flex h-10 items-center gap-2 border-b border-card-line px-3">
                  <span aria-hidden className="flex gap-1.5">
                    <i className="size-2.5 rounded-full bg-card-line" /><i className="size-2.5 rounded-full bg-card-line" /><i className="size-2.5 rounded-full bg-card-line" />
                  </span>
                  <span className="min-w-0 flex-1 truncate rounded-md bg-card-2 px-2.5 py-1 text-center font-mono text-[12px] text-muted">{host(url)}</span>
                  <a href={url} target="_blank" rel="noopener" className="whitespace-nowrap rounded-md px-1.5 py-1 text-[12px] text-muted transition-colors duration-150 hover:text-fg">
                    Open ↗<span className="sr-only"> {name} in a new tab</span>
                  </a>
                </div>
                {/* The site renders at twice the frame's size and is scaled down, so it lays out like a laptop screen. */}
                <div className="relative aspect-[4/5] overflow-hidden bg-card-2 sm:aspect-[16/10]">
                  {mounted.includes(id) && (
                    <iframe
                      src={url}
                      title={`${name}, live`}
                      referrerPolicy="strict-origin-when-cross-origin"
                      sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
                      onLoad={() => loaded.current[id]?.()}
                      className="absolute left-0 top-0 h-[200%] w-[200%] origin-top-left scale-50 border-0 bg-white"
                    />
                  )}
                  {/* Until the visitor clicks, the page scrolls past the frame instead of into it. */}
                  {!(using && current === id) && (
                    <button
                      type="button"
                      aria-label={`Use the live ${name} site here`}
                      onClick={() => { takeOver(); setUsing(true); }}
                      className="group absolute inset-0 flex cursor-pointer items-end justify-end p-3"
                    >
                      <span className="rounded-full bg-fg px-2.5 py-1 text-[12px] text-bg opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100">
                        Click to use it
                      </span>
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* What to show next: every live project, one tap each. */}
        <div role="group" aria-label="Show a project" className="mx-auto mt-4 flex max-w-[600px] flex-wrap gap-1.5">
          {PROJECTS.map((x) => (
            <button
              key={x.id}
              ref={(el) => { chips.current[x.id] = el; }}
              type="button"
              aria-pressed={current === x.id}
              disabled={busy}
              onClick={(e) => { if (e.isTrusted) takeOver(); go(x.id); }}
              className="min-h-9 cursor-pointer whitespace-nowrap rounded-full border border-rule px-3 text-[13px] text-muted transition-colors duration-150 ease-out-soft hover:border-muted hover:text-fg active:scale-[0.97] disabled:cursor-progress aria-pressed:border-fg aria-pressed:bg-fg aria-pressed:text-bg"
            >
              {x.name}
            </button>
          ))}
        </div>

        {!reduced && (
          <motion.div aria-hidden initial={{ opacity: 0, x: 0, y: 0 }} animate={cursor} className="pointer-events-none absolute left-0 top-0 z-30">
            <motion.svg width="18" height="20" viewBox="0 0 18 20" animate={{ scale: pressed ? 0.86 : 1 }} transition={{ duration: 0.12 }}
              style={{ originX: "2px", originY: "2px" }} className="block drop-shadow-[0_1px_1px_rgba(0,0,0,0.25)]">
              <path d="M2 2 L2 16.5 L6 12.8 L8.8 18.6 L11.4 17.4 L8.7 11.8 L14.2 11.6 Z" fill="var(--accent)" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
            </motion.svg>
            <span className="absolute left-4 top-[18px] whitespace-nowrap rounded-[6px_6px_6px_2px] bg-accent px-[7px] py-[2px] font-sans text-[11px] font-semibold leading-[1.5] text-white">
              Diwakar
            </span>
          </motion.div>
        )}
      </div>
    </section>
  );
}
