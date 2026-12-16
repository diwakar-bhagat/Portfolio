import { useCallback, useEffect, useRef, useState, type ComponentType, type RefAttributes } from "react";
import { motion, useAnimationControls, useReducedMotion } from "framer-motion";
import { FilmCard, HireoxCard, InseeCard, McpCard, PosCard, RetailCard, TruTraceCard } from "./ProductCards";

// An agent builds my work, one project at a time, the way the Creative agent thread reads: the
// prompt, what the agent is doing, its one-line plan, then the card drawn on a dotted canvas.
// A collaborator cursor named "Diwakar" picks the next project and the card morphs into it.
// Effect: transitions.dev UI generation, src/vendor/transitions (see its LICENSE.txt), loaded on demand.

type Gen = {
  generate: (el: Element, o?: Record<string, unknown>) => { finished: Promise<unknown>; cancel: () => void };
  transform: (a: Element, b: Element, o?: Record<string, unknown>) => { finished: Promise<unknown>; cancel: () => void };
};
type CardComp = ComponentType<{ hidden?: boolean } & RefAttributes<HTMLElement>>;

const PROJECTS = [
  { id: "hireox", name: "hireox", Card: HireoxCard, plan: "One proof report: every line linked to its source, sorted by who checked it.",
    steps: ["Reading public work", "Finding who checked it", "Linking every line"], done: "Proof report ready" },
  { id: "pos", name: "Payments", Card: PosCard, plan: "A Pine Labs QR payment on the Odoo 19 till, written back to the order.",
    steps: ["Reading the order", "Opening the QR flow", "Writing back to Odoo"], done: "Payment captured" },
  { id: "retail", name: "Retail", Card: RetailCard, plan: "The founder's dashboard: six stores on live Odoo data, one screen.",
    steps: ["Reading live Odoo sales", "Splitting by store"], done: "Dashboard ready" },
  { id: "trutrace", name: "TruTrace", Card: TruTraceCard, plan: "A benchmark run: answers checked against their transcript, two prompts compared.",
    steps: ["Loading the transcript", "Checking each claim", "Comparing prompts"], done: "Run scored" },
  { id: "mcp", name: "Pine Labs MCP", Card: McpCard, plan: "An agent taking a payment through two MCP tools.",
    steps: ["Connecting the MCP server", "Calling payment tools"], done: "Agent answer ready" },
  { id: "insee", name: "Insee", Card: InseeCard, plan: "A match between a student who needs a scribe and a scribe who is free.",
    steps: ["Reading the exam", "Finding a free scribe"], done: "Match found" },
  { id: "film", name: "Film", Card: FilmCard, plan: "My GitHub README as a film strip: SVG pages played by CSS.",
    steps: ["Drawing the pages", "Threading the strip"], done: "Film ready" },
] as const satisfies readonly { id: string; name: string; Card: CardComp; plan: string; steps: readonly string[]; done: string }[];
type Id = (typeof PROJECTS)[number]["id"];
const byId = (id: Id) => PROJECTS.find((p) => p.id === id)!;
const FIRST: Id = "hireox";

const EASE_MOVE = [0.45, 0, 0.15, 1] as const;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
// Pause the autoplay while the browser tab is hidden (view transitions abort there).
const whenVisible = () =>
  document.hidden
    ? new Promise<void>((r) => document.addEventListener("visibilitychange", function on() {
        if (!document.hidden) { document.removeEventListener("visibilitychange", on); r(); }
      }))
    : Promise.resolve();

// The thread's status line: "Building · 1.4s" while the agent works, "Built in 2.9s" after.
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
  const cards = useRef<Partial<Record<Id, HTMLElement | null>>>({});
  const chips = useRef<Partial<Record<Id, HTMLButtonElement | null>>>({});
  const gen = useRef<Gen | null>(null);
  const autoplay = useRef(!reduced);
  const currentRef = useRef<Id>(FIRST);
  const lock = useRef(false);

  const [current, setCurrent] = useState<Id>(FIRST);
  const [visible, setVisible] = useState<Id[]>([FIRST]);
  const [busy, setBusy] = useState(true);
  const [started, setStarted] = useState(false);
  const seconds = useStopwatch(busy && started);
  const cursor = useAnimationControls();
  const [pressed, setPressed] = useState(false);

  const build = useCallback(async (id: Id) => {
    const el = cards.current[id];
    if (!gen.current || !el || lock.current) return;
    const p = byId(id);
    lock.current = true;
    setStarted(true);
    setBusy(true);
    try { await gen.current.generate(el, { mode: "skeleton-texts", steps: [...p.steps], done: p.done }).finished; }
    finally { lock.current = false; setBusy(false); }
  }, []);

  const go = useCallback(async (to: Id) => {
    const from = currentRef.current;
    const a = cards.current[from], b = cards.current[to];
    if (!gen.current || !a || !b || to === from || lock.current) return;
    lock.current = true; // one build at a time: a visitor's tap and the autoplay cursor can land together
    setBusy(true);
    setCurrent(to);
    setVisible([from, to]);
    b.hidden = false; // laid out (still invisible) so it can be measured
    // morph: false keeps the change inside the card. The default morph uses the browser's View
    // Transitions, which snapshot and cross-fade the whole page, so every autoplay step looked like
    // the page refreshing (and froze the line figure for the length of the morph).
    try { await gen.current.transform(a, b, { versions: [byId(from).name, byId(to).name], morph: false }).finished; }
    finally {
      a.hidden = true;
      a.style.visibility = "";
      currentRef.current = to;
      setVisible([to]);
      lock.current = false;
      setBusy(false);
    }
  }, []);

  // Cursor positions are measured from the real elements, never hard-coded.
  const pointAt = (el: Element, fx = 0.55, fy = 0.6) => {
    const w = wrap.current!.getBoundingClientRect(), r = el.getBoundingClientRect();
    return { x: r.left - w.left + r.width * fx, y: r.top - w.top + r.height * fy };
  };

  const clickChip = useCallback(async (to: Id) => {
    const card = cards.current[currentRef.current], chip = chips.current[to];
    if (!card || !chip) return;
    const rest = pointAt(card, 0.92, 0.8);
    await cursor.start({ ...rest, opacity: 1, transition: { opacity: { duration: 0.2 }, x: { duration: 0 }, y: { duration: 0 } } });
    await sleep(250);
    await cursor.start({ ...pointAt(chip), transition: { duration: 0.7, ease: EASE_MOVE } });
    if (!autoplay.current) return; // the visitor took over while the cursor was on its way
    setPressed(true);
    await sleep(140);
    setPressed(false);
    await go(to);
    await cursor.start({ ...pointAt(cards.current[to]!, 0.95, 0.35), transition: { duration: 0.7, ease: EASE_MOVE } });
  }, [cursor, go]);

  const takeOver = () => {
    autoplay.current = false;
    cursor.start({ opacity: 0, transition: { duration: 0.2 } });
  };

  // Load the runtime, build the first card once the canvas is in view, then autoplay.
  useEffect(() => {
    let alive = true;
    const io = new IntersectionObserver(async (entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      gen.current = await import("../vendor/transitions/ui-generation.js");
      await document.fonts.ready;
      if (!alive) return;
      await build(FIRST);
      while (alive && autoplay.current) {
        await sleep(2600);
        await whenVisible();
        if (!alive || !autoplay.current) break;
        const i = PROJECTS.findIndex((p) => p.id === currentRef.current);
        await clickChip(PROJECTS[(i + 1) % PROJECTS.length].id);
      }
    }, { threshold: 0.4 });
    if (stage.current) io.observe(stage.current);
    return () => { alive = false; io.disconnect(); };
  }, [build, clickChip]);

  const p = byId(current);

  return (
    <section aria-label="Live build" className="mx-auto mt-14 max-w-[1120px] overflow-x-clip px-5">
      <div ref={wrap} className="relative">
        {/* The thread: prompt, status, plan. The Creative agent's reading order, in this page's voice. */}
        <div aria-live="polite" className="mx-auto mb-4 grid max-w-[600px] gap-2">
          <p className="ml-auto max-w-[85%] rounded-[14px_14px_4px_14px] bg-card-2 px-3.5 py-2 text-[14px] leading-[1.45]">
            Build the {p.name} card
          </p>
          <div className="flex items-center justify-between gap-3">
            <p className="font-mono text-[12px] leading-[1.4] text-muted tabular-nums">
              {!started ? "▸ Waiting for the canvas" : busy ? `▸ Building · ${seconds}s` : `✓ Built in ${seconds}s`}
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
          className="dot-grid relative grid min-h-[520px] place-items-center overflow-hidden rounded-[18px] border border-rule px-3 py-12 sm:min-h-[560px] sm:px-4 sm:py-[72px]"
        >
          <span aria-hidden className="pointer-events-none absolute inset-y-0 left-1/2 border-l border-dashed border-rule" />
          <span aria-hidden className="pointer-events-none absolute inset-x-0 top-1/2 border-t border-dashed border-rule" />
          <div className="relative z-[1] grid [&>*]:[grid-area:1/1]">
            {PROJECTS.map(({ id, Card }) => (
              <Card key={id} ref={(el: HTMLElement | null) => { cards.current[id] = el; }} hidden={!visible.includes(id)} />
            ))}
          </div>
        </div>

        {/* What to build next: every project, one tap each. */}
        <div className="mx-auto mt-4 max-w-[600px]">
          <div role="group" aria-label="Build a project" className="flex flex-wrap gap-1.5">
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
        </div>
        <p className="mx-auto mt-3 max-w-[600px] text-[12px] text-muted">Drawings of my work, not live data.</p>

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
