import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useAnimationControls, useReducedMotion } from "framer-motion";
import { HireoxCard, McpCard, PosCard } from "./ProductCards";

// An agent draws one of my projects on a dotted canvas, then a collaborator
// cursor clicks the next project and the card morphs into it.
// Effect: transitions.dev UI generation, src/vendor/transitions (see its LICENSE.txt), loaded on demand.

type Gen = {
  generate: (el: Element, o?: Record<string, unknown>) => { finished: Promise<unknown>; cancel: () => void };
  transform: (a: Element, b: Element, o?: Record<string, unknown>) => { finished: Promise<unknown>; cancel: () => void };
};

const PROJECTS = [
  { id: "hireox", tab: "HireOX.AI", short: "HireOX", steps: ["Reading the brief", "Laying out the interview", "Scoring the answer", "Adding motion"], done: "HireOX card ready" },
  { id: "pos", tab: "ZenZebra POS", short: "POS", steps: ["Reading the order", "Opening the QR flow", "Writing back to Odoo"], done: "Payment captured" },
  { id: "mcp", tab: "Pine Labs MCP", short: "MCP", steps: ["Connecting the MCP server", "Calling payment tools"], done: "Agent answer ready" },
] as const;
type Id = (typeof PROJECTS)[number]["id"];

const EASE_MOVE = [0.45, 0, 0.15, 1] as const;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
// Pause the autoplay while the browser tab is hidden (view transitions abort there).
const whenVisible = () =>
  document.hidden
    ? new Promise<void>((r) => document.addEventListener("visibilitychange", function on() {
        if (!document.hidden) { document.removeEventListener("visibilitychange", on); r(); }
      }))
    : Promise.resolve();

export function LiveBuild() {
  const reduced = useReducedMotion();
  const wrap = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const cards = useRef<Record<Id, HTMLElement | null>>({ hireox: null, pos: null, mcp: null });
  const tabs = useRef<Record<Id, HTMLButtonElement | null>>({ hireox: null, pos: null, mcp: null });
  const gen = useRef<Gen | null>(null);
  const autoplay = useRef(!reduced);
  const currentRef = useRef<Id>("hireox");

  const [current, setCurrent] = useState<Id>("hireox");
  const [visible, setVisible] = useState<Id[]>(["hireox"]);
  const [busy, setBusy] = useState(true);
  const cursor = useAnimationControls();
  const [pressed, setPressed] = useState(false);

  const build = useCallback(async (id: Id) => {
    const el = cards.current[id];
    if (!gen.current || !el) return;
    const p = PROJECTS.find((x) => x.id === id)!;
    setBusy(true);
    await gen.current.generate(el, { mode: "skeleton-texts", steps: [...p.steps], done: p.done }).finished;
    setBusy(false);
  }, []);

  const go = useCallback(async (to: Id) => {
    const from = currentRef.current;
    const a = cards.current[from], b = cards.current[to];
    if (!gen.current || !a || !b || to === from) return;
    setBusy(true);
    setCurrent(to);
    b.hidden = false; // laid out (still invisible) so it can be measured
    // morph: false keeps the change inside the card. The default morph uses the browser's View
    // Transitions, which snapshot and cross-fade the whole page, so every autoplay step looked like
    // the page refreshing (and froze the line figure for the length of the morph).
    await gen.current.transform(a, b, { versions: [from.toUpperCase(), to.toUpperCase()], morph: false }).finished;
    a.hidden = true;
    a.style.visibility = "";
    currentRef.current = to;
    setVisible([to]);
    setBusy(false);
  }, []);

  // Cursor positions are measured from the real elements, never hard-coded.
  const pointAt = (el: Element, fx = 0.55, fy = 0.6) => {
    const w = wrap.current!.getBoundingClientRect(), r = el.getBoundingClientRect();
    return { x: r.left - w.left + r.width * fx, y: r.top - w.top + r.height * fy };
  };

  const clickTab = useCallback(async (to: Id) => {
    const card = cards.current[currentRef.current], tab = tabs.current[to];
    if (!card || !tab) return;
    const rest = pointAt(card, 0.92, 0.8);
    await cursor.start({ ...rest, opacity: 1, transition: { opacity: { duration: 0.2 }, x: { duration: 0 }, y: { duration: 0 } } });
    await sleep(250);
    await cursor.start({ ...pointAt(tab), transition: { duration: 0.7, ease: EASE_MOVE } });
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
      await build("hireox");
      while (alive && autoplay.current) {
        await sleep(2600);
        await whenVisible();
        if (!alive || !autoplay.current) break;
        const i = PROJECTS.findIndex((p) => p.id === currentRef.current);
        await clickTab(PROJECTS[(i + 1) % PROJECTS.length].id);
      }
    }, { threshold: 0.4 });
    if (stage.current) io.observe(stage.current);
    return () => { alive = false; io.disconnect(); };
  }, [build, clickTab]);

  const cardRef = (id: Id) => (el: HTMLElement | null) => { cards.current[id] = el; };

  return (
    <section aria-label="Live build" className="mx-auto mt-14 max-w-[1120px] px-5">
      <div ref={wrap} className="relative">
        <div className="mx-auto mb-4 flex max-w-[640px] flex-wrap items-center justify-between gap-3">
          <div role="tablist" aria-label="Project" className="flex gap-1 rounded-[10px] border border-rule bg-card p-[3px]">
            {PROJECTS.map((p) => (
              <button
                key={p.id}
                ref={(el) => { tabs.current[p.id] = el; }}
                role="tab"
                aria-selected={current === p.id}
                disabled={busy}
                onClick={(e) => { if (e.isTrusted) takeOver(); go(p.id); }}
                className="cursor-pointer whitespace-nowrap rounded-[7px] px-3 py-1.5 text-[13px] text-muted transition-colors duration-150 ease-out-soft hover:text-fg active:scale-[0.97] disabled:cursor-progress aria-selected:bg-fg aria-selected:text-bg"
              >
                <span className="sm:hidden">{p.short}</span>
                <span className="hidden sm:inline">{p.tab}</span>
              </button>
            ))}
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={() => { takeOver(); build(currentRef.current); }}
            className="cursor-pointer rounded-lg border border-rule px-3 py-1.5 text-[13px] text-muted transition-colors duration-150 hover:border-muted hover:text-fg active:scale-[0.97] disabled:cursor-progress"
          >
            ↻ rebuild
          </button>
        </div>

        <div
          ref={stage}
          className="dot-grid relative grid min-h-[520px] place-items-center overflow-hidden rounded-[18px] border border-rule px-3 py-12 sm:min-h-[560px] sm:px-4 sm:py-[72px]"
        >
          <span aria-hidden className="pointer-events-none absolute inset-y-0 left-1/2 border-l border-dashed border-rule" />
          <span aria-hidden className="pointer-events-none absolute inset-x-0 top-1/2 border-t border-dashed border-rule" />
          <div className="relative z-[1] grid [&>*]:[grid-area:1/1]">
            <HireoxCard ref={cardRef("hireox")} hidden={!visible.includes("hireox")} />
            <PosCard ref={cardRef("pos")} hidden={!visible.includes("pos")} />
            <McpCard ref={cardRef("mcp")} hidden={!visible.includes("mcp")} />
          </div>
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
