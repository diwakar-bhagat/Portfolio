import { forwardRef, type ReactNode } from "react";

// Faux product UI for the live build: one shared card chassis, three products.
// Real words only where the story is; everything else is quiet structure.

type CardProps = { hidden?: boolean };

const Card = forwardRef<HTMLElement, { label: string; hidden?: boolean; children: ReactNode }>(function Card({ label, hidden, children }, ref) {
  return (
    <article
      ref={ref}
      aria-label={label}
      hidden={hidden}
      // hidden cards stay laid out (invisible) so the morph can measure them
      className="w-[440px] max-w-[calc(100vw-72px)] rounded-2xl border border-card-line bg-card p-[18px] font-sans text-[14px] leading-[1.45] text-fg shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-12px_rgba(0,0,0,0.12)] [&[hidden]]:invisible [&[hidden]]:block"
    >
      {children}
    </article>
  );
});

function Head({ mark, name, chip }: { mark: string; name: string; chip: string }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="grid size-6 place-items-center rounded-[7px] bg-fg font-mono text-[11px] font-bold leading-none text-bg">{mark}</span>
      <span className="font-semibold">{name}</span>
      <span className="ml-auto whitespace-nowrap rounded-full border border-card-line px-2 py-[5px] font-mono text-[12px] leading-none text-muted">{chip}</span>
    </div>
  );
}

const Eyebrow = ({ children }: { children: ReactNode }) => <p className="mb-1 mt-[18px] font-mono text-[12px] leading-[1.4] text-muted">{children}</p>;
const Big = ({ children }: { children: ReactNode }) => <p className="text-[20px] font-semibold leading-[1.3] tracking-[-0.01em]">{children}</p>;
const Well = ({ className = "", children }: { className?: string; children: ReactNode }) => (
  <div className={`mt-4 rounded-xl border border-card-line bg-card-2 p-3.5 ${className}`}>{children}</div>
);
const Btn = ({ primary, children }: { primary?: boolean; children: ReactNode }) => (
  <span className={`h-[34px] rounded-[9px] border px-3.5 text-[13px] font-medium leading-8 ${primary ? "border-fg bg-fg text-bg" : "border-card-line bg-card text-fg"}`}>{children}</span>
);
const Actions = ({ children }: { children: ReactNode }) => <div className="mt-4 flex justify-end gap-2">{children}</div>;

// A recorded answer: 23 bars played (accent), the rest still to come.
const HEIGHTS = [30, 55, 80, 45, 95, 60, 35, 70, 100, 50, 40, 85, 65, 30, 75, 90, 45, 60, 35, 80, 55, 70, 40];
const WAVE = Array.from({ length: 36 }, (_, i) => ({ on: i < 23, h: HEIGHTS[i % HEIGHTS.length] }));
const SCORES = [["Structure", 8.4], ["Clarity", 7.9], ["Depth", 8.8]] as const;

export const HireoxCard = forwardRef<HTMLElement, CardProps>(function HireoxCard({ hidden }, ref) {
  return (
    <Card ref={ref} label="HireOX mock interview" hidden={hidden}>
      <Head mark="HX" name="HireOX" chip="question 3 of 8 · 01:42" />
      <Eyebrow>Mock interview · Backend engineer</Eyebrow>
      <Big>Walk me through a payment flow you took to production.</Big>
      <Well>
        <div aria-hidden className="flex h-[34px] items-center gap-[3px]">
          {WAVE.map((b, i) => (
            <i key={i} className={`flex-1 rounded-[2px] ${b.on ? "bg-accent" : "bg-muted opacity-45"}`} style={{ height: `${b.h}%` }} />
          ))}
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {SCORES.map(([k, v]) => (
            <div key={k} className="rounded-[10px] border border-card-line bg-card p-2.5">
              <span className="block font-mono text-[11px] leading-[1.3] text-muted">{k}</span>
              <b className="mt-0.5 block text-[18px] tabular-nums">{v}</b>
              <div className="mt-1.5 h-1 overflow-hidden rounded-sm bg-card-line">
                <i className="block h-full rounded-sm bg-fg" style={{ width: `${v * 10}%` }} />
              </div>
            </div>
          ))}
        </div>
      </Well>
      <Actions><Btn>Retry</Btn><Btn primary>Next question</Btn></Actions>
    </Card>
  );
});

// A 9×9 QR-like pattern with three finder squares (decorative, not scannable).
const QR = Array.from({ length: 81 }, (_, i) => {
  const x = i % 9, y = Math.floor(i / 9);
  const finder = (x < 3 && y < 3) || (x > 5 && y < 3) || (x < 3 && y > 5);
  return finder ? !(x % 6 === 1 && y % 6 === 1) : (x * 7 + y * 11 + x * y) % 3 === 0;
});

export const PosCard = forwardRef<HTMLElement, CardProps>(function PosCard({ hidden }, ref) {
  return (
    <Card ref={ref} label="ZenZebra point of sale payment" hidden={hidden}>
      <Head mark="ZZ" name="ZenZebra POS" chip="Odoo 19 · counter 2" />
      <Eyebrow>Pine Labs · dynamic QR</Eyebrow>
      <Big>₹2,499.00</Big>
      <Well className="grid items-center gap-3.5 sm:grid-cols-[112px_1fr]">
        <div aria-hidden className="mx-auto grid size-28 grid-cols-9 gap-0.5 rounded-[10px] border border-card-line bg-card p-2.5 sm:mx-0">
          {QR.map((on, i) => <i key={i} className={`rounded-[1px] ${on ? "bg-fg" : ""}`} />)}
        </div>
        <ul className="grid gap-2 text-[13px]">
          {["Sent to terminal", "Paid by UPI", "Written back to the POS order"].map((s) => (
            <li key={s} className="flex items-center gap-2">
              <span aria-hidden className="grid size-[18px] flex-none place-items-center rounded-full bg-ok text-[10px] text-card">✓</span>
              {s}
            </li>
          ))}
        </ul>
      </Well>
      <Actions><Btn>Void</Btn><Btn primary>Print receipt</Btn></Actions>
    </Card>
  );
});

export const McpCard = forwardRef<HTMLElement, CardProps>(function McpCard({ hidden }, ref) {
  return (
    <Card ref={ref} label="Pine Labs MCP in an agent" hidden={hidden}>
      <Head mark="PL" name="Pine Labs MCP" chip="agent · 2 tools" />
      <Eyebrow>Claude, connected to payments</Eyebrow>
      <Big>Create a ₹2,499 payment link and tell me when it's paid.</Big>
      <Well className="!border-[#23252a] !bg-[#0f1012] font-mono text-[12.5px] leading-[1.7] text-[#d6d6d1]">
        <p className="truncate"><span className="text-[#8c8c86]">›</span> <span className="text-[#f28c4b]">create_payment_link</span> amount=249900 currency=INR</p>
        <p className="truncate"><span className="text-[#4ade80]">✓</span> link created, shared with customer</p>
        <p className="truncate"><span className="text-[#8c8c86]">›</span> <span className="text-[#f28c4b]">get_payment_status</span> link_id=…</p>
        <p className="truncate"><span className="text-[#4ade80]">✓</span> PAID · UPI · 14:02</p>
      </Well>
      <div className="mt-3 flex h-[38px] items-center gap-2 rounded-[10px] border border-card-line pl-3 pr-1.5 text-[13px] text-muted">
        Ask about a payment…
        <span aria-hidden className="ml-auto grid size-7 place-items-center rounded-lg bg-fg text-[14px] text-bg">↑</span>
      </div>
    </Card>
  );
});
