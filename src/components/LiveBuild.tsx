import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useAnimationControls, useReducedMotion } from "framer-motion";
import { BorderBeam } from "border-beam";

// A prompt box (transitions.dev's composer look, with libraries.dev's Border beam): a one-line
// description of a project goes in, and the real site, running live in a browser
// frame, is built in on the dotted grid with the transitions.dev UI generation effect, the way
// transitions.dev shows working components instead of pictures of them. Nothing here is drawn.
// A collaborator cursor named "Diwakar" picks the next project and the frame morphs into it.
// Effect: transitions.dev UI generation, src/vendor/transitions (see its LICENSE.txt), loaded on demand.

type Gen = {
  generate: (el: Element, o?: Record<string, unknown>) => { finished: Promise<unknown>; cancel: () => void };
  transform: (a: Element, b: Element, o?: Record<string, unknown>) => { finished: Promise<unknown>; cancel: () => void };
};

const PROJECTS = [
  { id: "hireox", ask: "A proof report from public code, every line linked to its source", keys: "hireox proof report resume interview github code", name: "hireox", url: "https://hireox.in", plan: "Proof reports from public code, a link for every line.",
    steps: ["Opening hireox.in", "Loading the live site"], done: "Live" },
  { id: "pos", ask: "Pine Labs QR payments on an Odoo 19 till, written back to the order", keys: "pine labs payment payments pos till odoo qr upi terminal tillwright", name: "Payments", url: "/work/tillwright/demo/", plan: "The Pine Labs till I took live on Odoo 19, rebuilt to try in the browser. Nothing is charged.",
    steps: ["Opening the till demo", "Loading the terminal"], done: "Live" },
  { id: "trutrace", ask: "A checker that tests LLM answers against their sources", keys: "trutrace llm eval evaluation hallucination answers sources check", name: "TruTrace", url: "https://trutrace.pages.dev", plan: "Checks LLM answers against their sources: every field carries its evidence, or it is not asserted.",
    steps: ["Opening trutrace.pages.dev", "Loading the live site"], done: "Live" },
  { id: "shop", ask: "ZenZebra's direct to consumer storefront", keys: "shop store storefront d2c ecommerce zenzebra buy", name: "D2C shop", url: "https://shop.zenzebra.in", plan: "ZenZebra's direct to consumer storefront.",
    steps: ["Opening shop.zenzebra.in", "Loading the live site"], done: "Live" },
  { id: "sic7", ask: "A coin headed for Base with no mint button and no tax", keys: "sicseven sic7 coin token crypto base", name: "SicSeven", url: "https://sicseven.com", plan: "A coin headed for Base with no mint button, no tax and no hobbies. Launching soon.",
    steps: ["Opening sicseven.com", "Loading the live site"], done: "Live" },
  { id: "film", ask: "My GitHub README as a hand-drawn manga film", keys: "film movie manga readme anime github svg", name: "Film", url: "/movie", plan: "My GitHub README as a hand-drawn manga film: SVG pages played by CSS.",
    steps: ["Opening the film", "Loading the pages"], done: "Live" },
] as const;
type Id = (typeof PROJECTS)[number]["id"];
const byId = (id: Id) => PROJECTS.find((p) => p.id === id)!;
const FIRST: Id = "hireox";
// A visitor's own line goes to the project whose words it shares most; none shared, no build.
const match = (text: string): Id | null => {
  const words = text.toLowerCase().match(/[a-z0-9]+/g) ?? [];
  let best: Id | null = null, top = 0;
  for (const p of PROJECTS) {
    const keys = p.keys.split(" ");
    const score = words.filter((w) => w.length > 2 && keys.some((k) => k.startsWith(w) || w.startsWith(k))).length;
    if (score > top) { top = score; best = p.id; }
  }
  return best;
};
const host = (url: string) => (url.startsWith("/") ? `diwakarbhagat.com${url}` : url.replace(/^https?:\/\//, ""));

// The window's three buttons, as on a Mac: close, minimize into the project's name under the box, full screen.
const LIGHTS = [
  { act: "closed", label: "Close", fill: "#ff5f57", glyph: "M3.5 3.5l5 5M8.5 3.5l-5 5" },
  { act: "min", label: "Minimize", fill: "#febc2e", glyph: "M3 6h6" },
  { act: "full", label: "Full screen", fill: "#28c840", glyph: "M6 3v6M3 6h6" },
] as const;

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

function Glow({ on, busy, children }: { on: boolean; busy: boolean; children: ReactNode }) {
  return on ? <BorderBeam size={busy ? "md" : "pulse-outside"} theme="auto" strength={busy ? 0.9 : 0.55}>{children}</BorderBeam> : <>{children}</>;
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
  const [win, setWin] = useState<"open" | "min" | "closed">("open"); // the preview window
  const winRef = useRef(win);
  const reopenBtn = useRef<HTMLButtonElement>(null);
  const [busy, setBusy] = useState(true);
  const [started, setStarted] = useState(false);
  const seconds = useStopwatch(busy && started);
  const cursor = useAnimationControls();
  const [pressed, setPressed] = useState(false);
  // The glow and the cursor are drawn in the browser only: the glow writes its own CSS with ids that differ
  // between server and browser, which made React throw the pre-rendered page away and draw it again.
  const [drawn, setDrawn] = useState(false);
  useEffect(() => setDrawn(true), []);
  const [draft, setDraft] = useState(""); // what is in the box
  const [asked, setAsked] = useState<string>(byId(FIRST).ask); // the last line sent
  const [miss, setMiss] = useState(false); // the visitor's line matched no project
  const [reply, setReply] = useState<string | null>(null); // the agent's answer to the visitor's own line
  const [links, setLinks] = useState<{ title: string; url: string; from: string }[]>([]); // what a live answer was read from
  const history = useRef<{ q: string; a: string }[]>([]); // the last few turns, sent along so "who's in it?" makes sense
  const [thinking, setThinking] = useState(false); // waiting for the agent (functions/api/sandbox.js)
  const asking = useRef(false);
  const sendBtn = useRef<HTMLButtonElement>(null);
  const box = useRef<HTMLDivElement>(null); // the box with its glow, as transitions.dev draws #cm-beam


  // Start loading a site, and wait (up to LOAD_WAIT) until it has loaded.
  const load = useCallback((id: Id) => {
    if (!loadWaits.current[id]) {
      loadWaits.current[id] = new Promise<void>((r) => { loaded.current[id] = r; setTimeout(r, LOAD_WAIT); });
      setMounted((m) => (m.includes(id) ? m : [...m, id]));
    }
    return loadWaits.current[id]!;
  }, []);

  const setWindow = useCallback((to: "open" | "min" | "closed") => { winRef.current = to; setWin(to); }, []);

  const build = useCallback(async (id: Id) => {
    const el = frames.current[id];
    if (!el || lock.current) return;
    const p = byId(id);
    lock.current = true;
    setStarted(true);
    setBusy(true);
    setUsing(false);
    try {
      await load(id);
      if (winRef.current !== "open") { // closed or minimized: the build brings the window back
        el.hidden = false;
        setVisible([id]);
        setWindow("open");
      }
      await gen.current?.generate(el, { mode: "skeleton-texts", steps: [...p.steps], done: p.done }).finished;
    } finally { lock.current = false; setBusy(false); }
  }, [load, setWindow]);

  const go = useCallback(async (to: Id) => {
    const from = currentRef.current;
    const a = frames.current[from], b = frames.current[to];
    if (!a || !b || to === from || lock.current) return;
    if (winRef.current !== "open") { // no window on screen to morph from
      currentRef.current = to;
      setCurrent(to);
      return build(to);
    }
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
      await gen.current?.transform(a, b, { versions: [byId(from).name, byId(to).name], morph: false }).finished;
    } finally {
      a.hidden = true;
      a.style.visibility = "";
      currentRef.current = to;
      setVisible([to]);
      lock.current = false;
      setBusy(false);
    }
  }, [load, build]);

  // Fly the window into its name under the box, or back out of it. It stays loaded while minimized.
  const fly = async (id: Id, out: boolean) => {
    const el = frames.current[id], chip = chips.current[id], st = stage.current;
    if (!el || !chip || !st) return;
    const a = el.getBoundingClientRect(), b = chip.getBoundingClientRect();
    const small = {
      transform: `translate(${b.left + b.width / 2 - a.left - a.width / 2}px, ${b.top + b.height / 2 - a.top - a.height / 2}px) scale(${b.width / a.width}, ${b.height / a.height})`,
      opacity: 0,
    };
    const near = { ...small, opacity: 1, offset: out ? 0.92 : 0.08 };
    const full = { transform: "none", opacity: 1 };
    st.style.overflow = "visible"; // let it leave the grid, above the box
    st.style.zIndex = "20";
    // Moving between two places on screen: in-out. The last stretch is only the fade into the name.
    await el.animate(out ? [full, near, small] : [small, near, full], { duration: 300, easing: "cubic-bezier(0.45, 0, 0.15, 1)" }).finished.catch(() => {});
    st.style.overflow = "";
    st.style.zIndex = "";
  };

  // Keyboard presses and reduced motion change the window at once, without the flight.
  const press = async (act: (typeof LIGHTS)[number]["act"], still: boolean) => {
    const id = currentRef.current, el = frames.current[id];
    if (!el || lock.current) return;
    takeOver();
    setDraft("");
    if (act === "full") {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (document.fullscreenEnabled) await el.requestFullscreen().then(() => setUsing(true), () => {}); // refused: stays as it is
      else window.open(byId(id).url, "_blank", "noopener"); // iPhone: no full screen for page elements
      return;
    }
    lock.current = true;
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      if (!still && act === "min") await fly(id, true);
      if (!still && act === "closed") await el.animate([{ transform: "none", opacity: 1 }, { transform: "scale(0.96)", opacity: 0 }], { duration: 160, easing: "cubic-bezier(0.23, 1, 0.32, 1)" }).finished.catch(() => {});
      setWindow(act);
      el.hidden = true;
      setVisible([]);
      setUsing(false);
    } finally { lock.current = false; }
    if (still) requestAnimationFrame(() => reopenBtn.current?.focus());
  };

  // Back from minimized as it was left; a closed one is built again.
  const reopen = async (still: boolean) => {
    const id = currentRef.current, el = frames.current[id];
    if (!el || lock.current) return;
    if (winRef.current === "closed") return send(id, byId(id).ask);
    lock.current = true;
    try {
      el.hidden = false;
      setVisible([id]);
      setWindow("open");
      if (!still) await fly(id, false);
    } finally { lock.current = false; }
  };

  // Cursor positions are measured from the real elements, never hard-coded.
  const pointAt = (el: Element, fx = 0.55, fy = 0.6) => {
    const w = wrap.current!.getBoundingClientRect(), r = el.getBoundingClientRect();
    return { x: r.left - w.left + r.width * fx, y: r.top - w.top + r.height * fy };
  };

  // Send a project's line: build it in place if it is already shown, else morph to it.
  const send = useCallback(async (to: Id, text: string) => {
    if (lock.current) return; // a build is running: the line shown must stay the line being built
    setAsked(text);
    setMiss(false);
    setDraft("");
    if (to === currentRef.current) await build(to);
    else await go(to);
  }, [build, go]);

  // Autoplay: the line types itself into the box, the cursor presses send.
  const typeAndSend = useCallback(async (to: Id) => {
    const btn = sendBtn.current;
    if (!btn) return;
    const text = byId(to).ask;
    setReply(null); setLinks([]);
    load(to); // start the next site while the line is typed
    for (let n = 1; n <= text.length; n++) {
      if (!autoplay.current) return; // the visitor took over mid-line
      setDraft(text.slice(0, n));
      await sleep(text[n - 1] === " " ? 34 : 22);
    }
    await cursor.start({ ...pointAt(btn, 0.5, 1.6), opacity: 1, transition: { opacity: { duration: 0.2 }, x: { duration: 0 }, y: { duration: 0 } } });
    await cursor.start({ ...pointAt(btn, 0.5, 0.55), transition: { duration: 0.5, ease: EASE_MOVE } });
    if (!autoplay.current) return;
    setPressed(true);
    await sleep(140);
    setPressed(false);
    cursor.start({ opacity: 0, transition: { duration: 0.3, delay: 0.2 } });
    await send(to, text);
  }, [cursor, load, send]);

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
      // The effects are extras: if their files can't load (offline, blocked, or a page left open across a
      // deploy), the box and the sites simply appear.
      gen.current = await import("../vendor/transitions/ui-generation.js").catch(() => null);
      await document.fonts.ready;
      if (!alive) return;
      // The prompt box first: its own outline and parts in fine dots, then the real box fades in
      // (the runtime's "generation" variant, the one transitions.dev plays on its prompt box).
      // transitions.dev's own recipe (assets/community/composer-generate.js): the box with its glow is
      // drawn as a dotted wireframe for 1.6s, and starts its cross-blur fade in over the drawing at 0.93s,
      // for 475ms, no scan line. Any click, key or focus cancels it at once, so it never blocks typing.
      const el = box.current;
      if (el) {
        const composer = await import("../vendor/transitions/composer-generation.js").catch(() => null);
        if (composer) {
        (el as HTMLDivElement & { __tGenOpacity?: string }).__tGenOpacity = ""; // restored to this at the reveal
        const run = composer.generate(el, { mode: "skeleton", duration: 1600, reveal: "fade", fadeDuration: 475, revealAt: 930 });
        el.removeAttribute("data-gen-pending"); // the runtime holds it hidden now
        const kinds = ["pointerdown", "keydown", "focusin"] as const;
        const off = () => kinds.forEach((k) => document.removeEventListener(k, stop, true));
        const stop = () => { run.cancel(); off(); };
        kinds.forEach((k) => document.addEventListener(k, stop, true));
        try { await run.finished; } catch { /* cancelled: the box is already shown */ }
        off();
        }
        el.removeAttribute("data-gen-pending");
        el.style.opacity = "";
      }
      if (!alive) return;
      await build(FIRST);
      while (alive && autoplay.current) {
        await sleep(3600); // long enough to look at the live site
        await whenVisible();
        if (!alive || !autoplay.current) break;
        const i = PROJECTS.findIndex((p) => p.id === currentRef.current);
        await typeAndSend(PROJECTS[(i + 1) % PROJECTS.length].id);
      }
    }, { threshold: 0.3 });
    if (stage.current) io.observe(stage.current);
    return () => { alive = false; io.disconnect(); };
  }, [build, typeAndSend, load]);

  // The film page opens on text; once its frame is shown, scroll that frame (never this page) to the drawn pages.
  useEffect(() => {
    if (current !== "film" || busy) return;
    const w = frames.current.film?.querySelector("iframe")?.contentWindow;
    const at = w?.document.getElementById("film");
    if (w && at && w.scrollY < 8) w.scrollTo(0, at.offsetTop - 16);
  }, [current, busy]);

  const p = byId(current);
  // Inside one of these frames (this site showing itself), never build frames again.
  if (typeof window !== "undefined" && window.self !== window.top) return null;

  return (
    <section aria-labelledby="s-sandbox" className="overflow-x-clip">
      <div ref={wrap} className="relative">
        {/* The sandbox, introduced like the page's other sections, so a visitor knows the box is there. */}
        <div className="mb-4 grid gap-y-2 sm:grid-cols-[88px_minmax(0,1fr)]">
          <h2 id="s-sandbox" className="font-normal text-muted">Sandbox</h2>
          <div className="grid gap-1">
            <p className="text-pretty">Ask about my work in the box below, or describe a project. An agent answers and builds the live site.</p>
            <p className="mt-1 truncate font-mono text-[12px] text-muted">› {asked}</p>
            <p className="text-[14px] leading-[1.55]">{miss ? "I only build what I have shipped. Try one of the names under the box." : p.plan}</p>
          </div>
        </div>

        <div
          ref={stage}
          className="dot-grid relative grid place-items-center overflow-hidden rounded-[14px] px-3 py-6 sm:px-5 sm:py-8"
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
                className="overflow-hidden rounded-2xl border border-card-line bg-card [&:fullscreen]:flex [&:fullscreen]:flex-col [&:fullscreen]:rounded-none [&:fullscreen]:border-0 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-12px_rgba(0,0,0,0.12)]"
              >
                <div className="flex h-10 items-center gap-2 border-b border-card-line px-3">
                  <span role="group" aria-label="Window" className="group/lights -ml-1.5 flex shrink-0">
                    {LIGHTS.map((l) => (
                      <button
                        key={l.act}
                        type="button"
                        disabled={busy}
                        aria-label={`${l.label} ${name}`}
                        title={l.label}
                        onClick={(e) => press(l.act, !!reduced || e.detail === 0)}
                        className="grid h-10 w-6 cursor-pointer place-items-center transition-transform duration-150 ease-out active:scale-[0.9] disabled:cursor-default"
                      >
                        <svg aria-hidden width="12" height="12" viewBox="0 0 12 12" className="block">
                          <circle cx="6" cy="6" r="6" fill={l.fill} />
                          <path d={l.glyph} stroke="rgba(0,0,0,0.6)" strokeWidth="1.2" strokeLinecap="round" className="opacity-0 transition-opacity duration-100 group-hover/lights:opacity-100 group-focus-within/lights:opacity-100" />
                        </svg>
                      </button>
                    ))}
                  </span>
                  <span className="min-w-0 flex-1 truncate rounded-md bg-card-2 px-2.5 py-1 text-center font-mono text-[12px] text-muted">{host(url)}</span>
                  <a href={url} target="_blank" rel="noopener" className="whitespace-nowrap rounded-md px-1.5 py-1 text-[12px] text-muted transition-colors duration-150 hover:text-fg">
                    Open ↗<span className="sr-only"> {name} in a new tab</span>
                  </a>
                </div>
                {/* The site renders at twice the frame's size and is scaled down, so it lays out like a laptop screen. */}
                <div className="relative aspect-[4/5] overflow-hidden bg-card-2 sm:aspect-[16/10] [:fullscreen>&]:aspect-auto [:fullscreen>&]:flex-1">
                  {mounted.includes(id) && (
                    <iframe
                      src={url}
                      title={`${name}, live`}
                      referrerPolicy="strict-origin-when-cross-origin"
                      sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
                      // Hidden until the site has painted, so a refresh never flashes a white box on the dark card.
                      onLoad={(e) => { e.currentTarget.style.opacity = "1"; loaded.current[id]?.(); }}
                      className="absolute left-0 top-0 h-[200%] w-[200%] origin-top-left scale-50 border-0 [:fullscreen_&]:h-full [:fullscreen_&]:w-full [:fullscreen_&]:scale-100 opacity-0 transition-opacity duration-200 ease-out"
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
            {/* Holds the window's place at any width, so the page doesn't jump while it is away. */}
            {win !== "open" && <div aria-hidden className="border border-transparent pt-10"><div className="aspect-[4/5] sm:aspect-[16/10]" /></div>}
            {win !== "open" && (
              <button
                ref={reopenBtn}
                type="button"
                disabled={busy}
                onClick={(e) => reopen(!!reduced || e.detail === 0)}
                className="min-h-9 cursor-pointer place-self-center rounded-full border border-rule bg-bg px-3 text-[13px] text-muted transition-colors duration-150 hover:border-muted hover:text-fg active:scale-[0.97] disabled:cursor-progress"
              >
                {win === "min" ? `Bring back ${p.name}` : `Open ${p.name} again`}
              </button>
            )}
          </div>
        </div>

        {/* The prompt box: a one-line description of a project goes in, the grid builds its live site below.
            The glow is Border beam (libraries.dev, MIT), the same one on transitions.dev's prompt box. */}
        <div className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-2.5">
          {/* The agent's answer, just above the box the visitor typed in, like a chat thread. */}
          <p aria-live="polite" className="text-pretty break-words px-1 text-[14px] leading-[1.55] empty:hidden">
            {thinking ? <span className="text-muted">…</span> : reply}
          </p>
          {/* Where a live answer came from: today's headlines, or the article it read. */}
          {links.length > 0 && !thinking && (
            <ul aria-label="Sources" className="grid grid-cols-[minmax(0,1fr)] gap-1 px-1 text-[14px] leading-[1.55]">
              {links.map((l) => (
                <li key={l.url} className="flex items-baseline justify-between gap-4">
                  <a href={l.url} target="_blank" rel="noopener" className="min-w-0 [overflow-wrap:anywhere] underline decoration-rule underline-offset-4 transition-colors duration-150 hover:decoration-current">{l.title}</a>
                  <span className="shrink-0 text-muted">{l.from}</span>
                </li>
              ))}
            </ul>
          )}
          <div ref={box} data-gen-pending="">
          <Glow on={drawn} busy={busy && started}>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const text = draft.trim();
                if (!text || busy || asking.current) return;
                asking.current = true; // a ref, not state: a double press lands before the next render
                takeOver();
                setAsked(text);
                setMiss(false);
                setReply(null); setLinks([]);
                setDraft("");
                setThinking(true);
                // The agent answers first; if it can't (daily limit, model down), the keyword match decides.
                fetch("/api/sandbox", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text, history: history.current }), signal: AbortSignal.timeout(30000) })
                  .then((r) => (r.ok ? r.json() : null))
                  .catch(() => null)
                  .then((out: { reply?: string; links?: { title: string; url: string; from: string }[]; project?: string | null; limited?: boolean; why?: string } | null) => {
                    asking.current = false;
                    setThinking(false);
                    if (out?.reply) {
                      setReply(out.reply);
                      setLinks(out.links ?? []);
                      history.current = [...history.current, { q: text, a: out.reply }].slice(-3);
                      const to = PROJECTS.find((x) => x.id === out.project)?.id;
                      if (to) send(to, text);
                      return;
                    }
                    // No answer: say why in a line, then the keyword match decides.
                    if (out?.limited) setReply(out.why === "visitor" ? "You've used up all my answers for today. I'm lying face down until midnight, India time. The builds still work." : out.why === "day" ? "The internet has emptied me for the day. No words left, but the builds still work." : "My brain fell down the stairs. Ask again in a moment; the builds still work.");
                    else setReply("My brain fell down the stairs. Ask again in a moment; the builds still work.");
                    const to = match(text);
                    if (to) send(to, text);
                    else setMiss(true);
                  });
              }}
              className="rounded-[20px] border border-card-line bg-card p-3 shadow-[0_1px_0_rgba(255,255,255,0.04)_inset,0_2px_6px_rgba(0,0,0,0.05),0_4px_42px_rgba(0,0,0,0.12)]"
            >
              <label htmlFor="live-build-ask" className="sr-only">Ask about my work, or describe a project</label>
              <textarea
                id="live-build-ask"
                rows={2}
                maxLength={300} // what the agent reads (functions/api/sandbox.js)
                value={draft}
                placeholder="Ask about my work, or “what's on Hacker News today?”"
                onFocus={() => { if (autoplay.current) { takeOver(); setDraft(""); } }}
                onChange={(e) => { setDraft(e.target.value); setMiss(false); }}
                onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); e.currentTarget.form?.requestSubmit(); } }}
                className="block w-full resize-none bg-transparent px-1.5 text-[15px] leading-[1.5] text-fg outline-none placeholder:text-muted"
              />
              <div className="mt-2 flex items-center gap-2">
                <span className="truncate font-mono text-[12px] text-muted tabular-nums" aria-live="polite">
                  {thinking ? "▸ Thinking" : miss ? "No project of mine matches that" : !started ? "▸ Waiting for the canvas" : busy ? `▸ Building ${p.name} · ${seconds}s` : win === "min" ? `${p.name} is minimized` : win === "closed" ? `${p.name} is closed` : `✓ ${p.name} is live · ${seconds}s`}
                </span>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => { takeOver(); setReply(null); setLinks([]); send(currentRef.current, byId(currentRef.current).ask); }}
                  aria-label="Rebuild"
                  className="ml-auto min-h-9 min-w-9 shrink-0 cursor-pointer rounded-full px-2 font-mono text-[12px] text-muted transition-colors duration-150 hover:text-fg active:scale-[0.97] disabled:cursor-progress disabled:opacity-50"
                >
                  ↻<span className="hidden sm:inline"> Rebuild</span>
                </button>
                <button
                  ref={sendBtn}
                  type="submit"
                  aria-label="Build it"
                  disabled={busy || (!draft.trim() && !autoplay.current)}
                  className={`grid size-9 shrink-0 cursor-pointer place-items-center rounded-full bg-fg text-bg transition-[transform,opacity] duration-150 active:scale-[0.94] disabled:cursor-default disabled:opacity-40 ${pressed ? "scale-[0.94]" : ""}`}
                >
                  <svg aria-hidden width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M7 12V2M2.5 6.5 7 2l4.5 4.5" /></svg>
                </button>
              </div>
            </form>
          </Glow>
          </div>
        </div>

        {/* Starter lines: every live project, one tap each. */}
        <div role="group" aria-label="Try a project" className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-[13px] text-muted">Try</span>
          {PROJECTS.map((x) => (
            <button
              key={x.id}
              ref={(el) => { chips.current[x.id] = el; }}
              type="button"
              aria-pressed={current === x.id && win === "open"}
              disabled={busy}
              onClick={(e) => { takeOver(); if (win === "min" && current === x.id) { reopen(!!reduced || e.detail === 0); return; } setReply(null); setLinks([]); send(x.id, x.ask); }}
              className="relative min-h-9 cursor-pointer whitespace-nowrap rounded-full border border-rule px-3 text-[13px] text-muted transition-colors duration-150 ease-out-soft hover:border-muted hover:text-fg active:scale-[0.97] disabled:cursor-progress aria-pressed:border-fg aria-pressed:bg-fg aria-pressed:text-bg"
            >
              {x.name}
              {/* the Dock's dot: this one is minimized, still open */}
              {win === "min" && current === x.id && <span aria-hidden className="absolute bottom-1 left-1/2 size-[3px] -translate-x-1/2 rounded-full bg-fg" />}
            </button>
          ))}
        </div>

        {drawn && !reduced && (
          <motion.div aria-hidden initial={{ opacity: 0, x: 0, y: 0 }} animate={cursor} className="pointer-events-none absolute left-0 top-0 z-30">
            {/* A collaborator pointer in today's design-tool style: a rounded arrowhead, no tail, and a
                pill name tag (on its left: the pointer works at the column's right edge, where a tag on the right
                would be cut off). Drawn here, in the page's own ink (no accent colour), outlined in the background. */}
            <motion.svg width="20" height="20" viewBox="0 0 20 20" animate={{ scale: pressed ? 0.86 : 1 }} transition={{ duration: 0.12 }}
              style={{ originX: "3px", originY: "3px" }} className="block drop-shadow-[0_1px_2px_rgba(0,0,0,0.3)]">
              <path d="M3.4 2.6 L16.6 8.1 Q17.6 8.6 16.6 9.1 L10.6 11 L8.4 16.8 Q7.9 17.8 7.4 16.8 L2.6 3.4 Q2.3 2.3 3.4 2.6 Z"
                fill="var(--fg)" stroke="var(--bg)" strokeWidth="1.5" strokeLinejoin="round" />
            </motion.svg>
            <span className="absolute right-[12px] top-[17px] whitespace-nowrap rounded-full bg-fg px-2 py-[2px] font-sans text-[11px] font-medium leading-[1.5] text-bg shadow-[0_1px_2px_rgba(0,0,0,0.25)]">
              Diwakar
            </span>
          </motion.div>
        )}
      </div>
    </section>
  );
}
