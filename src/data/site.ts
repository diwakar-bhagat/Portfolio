// All the content of the home page lives here. Edit this file, not the page.

export const site = {
  name: "Diwakar Bhagat",
  description:
    "AI Engineer at ZenZebra. Diwakar Bhagat took Pine Labs payments live on Odoo 19 POS, built a Pine Labs MCP, and founded HireOX.AI, an AI mock interview platform.",
  updated: "2026-12-08",
};

// A row: the name (dark), a short description (grey), and one right-aligned value.
// `children` hang under it with a └ glyph. Values are facts only: no invented dates or numbers.
export type Row = { name: string; href?: string; what?: string; value?: string; children?: Row[]; newest?: boolean };
// `newest`: the line figure walks down and writes "New" beside this row (one row at most).
export type Section = { label: string; rows: Row[] };

export const sections: Section[] = [
  {
    label: "Work",
    rows: [
      {
        name: "ZenZebra",
        href: "https://zenzebra.in",
        what: "AI Engineer",
        value: "2026 – Present",
        children: [
          { name: "Payments", href: "https://zenzebra.in", what: "Pine Labs terminal and QR on Odoo 19 POS, live", value: "150–200 bills/store/day" },
          { name: "Retail intelligence", what: "founder dashboard on live Odoo data, 6 stores", value: "26K+ sales" },
          { name: "Odoo 19 migration", what: "led a team of three off Basket ERP", value: "2026" },
          { name: "D2C shop", href: "https://shop.zenzebra.in", what: "direct to consumer storefront", value: "live" },
        ],
      },
      { name: "HireOX.AI", href: "https://hireox.in", what: "Founder, AI mock interviews with scored answers", value: "2025 – Present" },
      { name: "Insee", href: "https://insee.in", what: "Founder, verified scribes for visually impaired exam candidates", value: "2026 – Present" },
    ],
  },
  {
    label: "Software",
    rows: [
      { name: "HireOX.AI", href: "https://hireox.in", what: "adaptive interviews, JSON scoring, PDF reports", value: "~10 paying users" },
      { name: "TruTrace", href: "https://trutrace.pages.dev", what: "checks LLM answers against their sources", value: "55/70 correct", newest: true },
      { name: "Pine Labs MCP", href: "https://github.com/diwakar-bhagat", what: "payment workflows for AI agents", value: "in use" },
      { name: "Live build", href: "#live-build", what: "an agent drawing what I ship, below", value: "↓" },
    ],
  },
  {
    label: "Education",
    rows: [
      { name: "B.Tech", what: "AI and Machine Learning, B.M. Institute of Engineering & Technology", value: "2024 – 2028" },
      { name: "Open source", what: "GSSoC contributor, GDG New Delhi DAIS member" },
    ],
  },
  {
    label: "Elsewhere",
    rows: [
      { name: "GitHub", href: "https://github.com/diwakar-bhagat", what: "@diwakar-bhagat" },
      { name: "LinkedIn", href: "https://www.linkedin.com/in/diwakarbhagat", what: "diwakarbhagat" },
      { name: "X", href: "https://x.com/Diwakarjiii", what: "@Diwakarjiii" },
      { name: "Reddit", href: "https://www.reddit.com/user/D_SLimSHady/", what: "u/D_SLimSHady" },
      { name: "Email", href: "mailto:diwakarbhagat.pro@gmail.com", what: "diwakarbhagat.pro@gmail.com" },
      { name: "CV", href: "/resume.pdf", what: "one page, PDF" },
    ],
  },
];
