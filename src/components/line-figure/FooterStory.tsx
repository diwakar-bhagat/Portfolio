import { useEffect, useRef } from "react";
import "./line-figure.css";
import { cadence } from "./gait";
import { type P, draw, hangPose, setSeed, sitPose } from "./HeaderStory";
import { type Ph, bot, footerPhases, footerScene, horse, seatX as seatXOf } from "./footerScene";

// The footer's story: the visit count, a thief and a cowboy. Original drawing code, the same pencil
// as the header figure. Plays once per browser session when the footer comes into view.
//
//   1. He climbs out of the footer line (buried in it, like the header figure) beside the count.
//   2. A little orange bot pops out of the line past the count, grabs it and runs off left with it.
//   3. He whistles; a horse gallops in from the right; he hops on.
//   4. He chases the bot along the whole line, swinging a lasso over his head.
//   5. Close to the left end he throws it: the loop lands around the bot, the horse skids,
//      the count flies back into his hand.
//   6. He rides back dragging the bot on the rope. At his spot he lets go; the bot shakes off the
//      loop, sulks, and dives back into the line.
//   7. He hops down, puts the count back and sits. The horse trots off to the right.
// Otherwise (and with reduced motion) he is simply sitting beside the count.
//
// Choreography: the rider and horse lead, the bot supports, the count only moves when carried.
// Steps are sequenced only where one causes the next (the theft, the throw, the return).

const SESSION_KEY = "lf-foot";

export function FooterStory({ text, label }: { text: string; label: string }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const svg = svgRef.current, real = textRef.current;
    const row = svg?.closest<HTMLElement>('[data-story="foot"]');
    if (!svg || !real || !row) return;
    const parts = Object.fromEntries(Array.from(svg.querySelectorAll<SVGElement>("[data-p]")).map((p) => [p.dataset.p!, p]));
    const set = (n: string, d: string) => { parts[n]?.setAttribute("d", d); parts[n + "In"]?.setAttribute("d", d); };
    const carried = svg.querySelector<SVGTextElement>("[data-text]")!;
    const figBody = svg.querySelector<SVGGElement>("[data-g='fig']")!;
    const botBody = svg.querySelector<SVGGElement>("[data-g='bot']")!;

    // geometry, relative to the footer row
    let G = { W: 0, lineY: 0, slotL: 0, slotMid: 0, textW: 0, baseline: 0 };
    const measure = () => {
      const r = row.getBoundingClientRect(), t = real.getBoundingClientRect();
      const bw = parseFloat(getComputedStyle(row).borderBottomWidth) || 1;
      G = { W: r.width, lineY: r.height - bw, slotL: t.left - r.left, slotMid: t.left - r.left + t.width / 2, textW: t.width, baseline: t.bottom - r.top - 3 };
      svg.setAttribute("viewBox", `0 0 ${G.W} ${r.height}`);
      svg.setAttribute("width", String(G.W)); svg.setAttribute("height", String(r.height));
      const rect = svg.querySelector("#lf-foot-above rect");
      rect?.setAttribute("x", "-300"); rect?.setAttribute("y", "-300");
      rect?.setAttribute("width", String(G.W + 600)); rect?.setAttribute("height", String(G.lineY + 300));
    };
    measure();
    const ro = new ResizeObserver(measure); ro.observe(row);
    const settle = window.setTimeout(measure, 1200);

    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let seen = false; try { seen = sessionStorage.getItem(SESSION_KEY) === "1"; } catch { /* private mode */ }
    const play = !reduced && !seen;

    const seatX = () => seatXOf(G);
    const showReal = (on: boolean) => { real.style.visibility = on ? "visible" : "hidden"; };
    const carry = (at: P | null) => {
      if (!at) { carried.setAttribute("visibility", "hidden"); return; }
      carried.setAttribute("visibility", "visible");
      // centred on whoever holds it, but never past either end of the row
      const x = Math.max(0, Math.min(G.W - G.textW, at[0] - G.textW / 2));
      carried.setAttribute("x", x.toFixed(1)); carried.setAttribute("y", at[1].toFixed(1));
    };

    // ----- the timeline (footerScene.ts), built once the footer is measured -----
    let P_: Ph[] = footerPhases(G);

    let started = false, clock = 0, raf = 0, prev = performance.now(), sinceDraw = 0, drawings = 0, done = !play, swingT = 0;
    let cursor: P | null = null;
    const onMove = (e: PointerEvent) => { const r = row.getBoundingClientRect(); cursor = [e.clientX - r.left, e.clientY - r.top]; };
    window.addEventListener("pointermove", onMove, { passive: true });
    let onScreen = false;
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      if (onScreen && !started && play) { started = true; measure(); P_ = footerPhases(G); try { sessionStorage.setItem(SESSION_KEY, "1"); } catch { /* ignore */ } }
    }, { threshold: 0.9 });
    io.observe(row);
    const drawNow = cadence();
    let look: P = [40, -6];

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(location.hash === "#story-test" ? 5000 : 64, now - prev); prev = now;
      if (!onScreen || document.hidden) return;
      if (started) clock += dt;
      sinceDraw += dt; swingT += dt;
      if (!drawNow(dt)) return;
      sinceDraw = 0; const fi = ++drawings;
      const t = clock;
      const y = G.lineY;

      const sc = footerScene(t, swingT, G, P_, started && !done);
      if (sc.done) done = true;
      let { fig } = sc;
      const { hz, bz, rope, lasso, countAt, real, gaze } = sc;
      if (!started && play) { fig = { x: seatX(), y: y + 45, face: 1, j: hangPose(swingT, 0), buried: true }; } // waiting, inside the line

      // gaze: the story's, else the cursor, else the page
      const target: P = gaze ?? (cursor && fig ? [cursor[0] - fig.x, cursor[1] - (fig.y - 20)] : [40, -6]);
      const g = 1 - Math.exp(-dt / 160);
      look = [look[0] + (target[0] * (fig?.face ?? 1) - look[0]) * g, look[1] + (target[1] - look[1]) * g];

      setSeed((fi % 997) * 7919 + 101);
      // horse (behind the rider)
      if (hz) { const h = horse(hz.x, y, hz.face, hz.phase, hz.gallop, t); for (const k of ["hLegs", "hBody", "hNeck", "hDetail"] as const) set(k, h[k]); }
      else for (const k of ["hLegs", "hBody", "hNeck", "hDetail"]) set(k, "");
      // rider / figure
      if (fig) {
        let j = fig.j;
        if (fig.hand) { const sh = j.shoulder; const lx = (fig.hand[0] - fig.x) * fig.face, ly = fig.hand[1] - fig.y; j = { ...j, hand: [lx, ly], elbow: [(sh[0] + lx) / 2 + 1.5, (sh[1] + ly) / 2 + 1] }; }
        const f = draw({ x: fig.x, y: fig.y, face: fig.face, j, look, t, pencil: false });
        for (const [k, d] of Object.entries(f)) set(k, d);
        if (fig.buried) figBody.setAttribute("clip-path", "url(#lf-foot-above)"); else figBody.removeAttribute("clip-path");
      }
      // bot
      if (bz) {
        const b = bot(bz.x, bz.y, bz.face, bz.run, bz.carry, t, bz.sulk);
        for (const [k, d] of Object.entries(b)) set(k, d);
        if (bz.buried) botBody.setAttribute("clip-path", "url(#lf-foot-above)"); else botBody.removeAttribute("clip-path");
      } else for (const k of ["bShell", "bLines", "bBulb", "bEyes"]) set(k, "");
      set("rope", rope); set("lasso", lasso);
      showReal(real); carry(countAt);
    };

    if (reduced) {
      setSeed(7);
      const f = draw({ x: seatX(), y: G.lineY, face: 1, j: sitPose(1.2, 0), look: [40, -6], t: 1000, pencil: false });
      for (const [k, d] of Object.entries(f)) set(k, d);
    } else raf = requestAnimationFrame(frame);

    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); clearTimeout(settle); window.removeEventListener("pointermove", onMove); showReal(true); };
  }, [text]);

  return (
    <>
      <svg ref={svgRef} className="line-story foot-story" aria-hidden="true" focusable="false">
        <defs><clipPath id="lf-foot-above"><rect /></clipPath></defs>
        <g data-g="horse">
          <path data-p="hLegs" className="lf-horse" /><path data-p="hBody" className="lf-horse lf-fill" />
          <path data-p="hNeck" className="lf-horse lf-fill" /><path data-p="hDetail" className="lf-horse" />
        </g>
        <g data-g="bot">
          <path data-p="bLines" className="lf-bot-line" /><path data-p="bShell" className="lf-bot" />
          <path data-p="bBulb" className="lf-bot" /><path data-p="bEyes" className="lf-bot-eye" />
        </g>
        <path data-p="rope" className="lf-rope" /><path data-p="lasso" className="lf-rope" />
        <g data-g="fig">
          <path data-p="farLeg" className="lf-limb" /><path data-p="farLegIn" className="lf-in" />
          <path data-p="farShoe" className="lf-limb" /><path data-p="farShoeIn" className="lf-in" />
          <path data-p="torso" className="lf-torso" /><path data-p="torsoIn" className="lf-torso-in" />
          <path data-p="nearLeg" className="lf-limb" /><path data-p="nearLegIn" className="lf-in" />
          <path data-p="nearShoe" className="lf-limb" /><path data-p="nearShoeIn" className="lf-in" />
          <path data-p="arm" className="lf-limb" /><path data-p="armIn" className="lf-in" />
          <path data-p="pencil" className="lf-pencil" />
          <path data-p="head" className="lf-head" /><path data-p="hair" className="lf-hair" />
          <path data-p="eyeA" className="lf-eye" /><path data-p="eyeB" className="lf-eye" />
        </g>
        <text data-text className="lf-carried" visibility="hidden">{text}</text>
      </svg>
      <span data-story="count" ref={textRef} aria-label={label} className="tabular-nums">{text}</span>
    </>
  );
}
