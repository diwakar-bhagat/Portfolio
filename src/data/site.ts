// All the content of the home page lives here. Edit this file, not the page.

export const site = {
  name: "Diwakar Bhagat",
  description:
    "Diwakar Bhagat is an AI engineer in New Delhi who builds things you can check: hireox, TruTrace and live Pine Labs payments on Odoo 19. Open to work.",
  tagline: "AI engineer. I build things you can check.",
  updated: "2026-12-14",
  about:
    "I'm Diwakar Bhagat, an AI engineer in Model Town, New Delhi. I build things you can check: backend and payment systems that run in stores every day, and AI products that show their sources. Studying AI and machine learning at B.M. Institute of Engineering & Technology.",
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
        what: "AI Engineer, Retail Operating Intelligence and Pine Labs × Odoo POS",
        value: "2026 – Present",
        children: [
          { name: "Payments", href: "/work/pine-labs-odoo", what: "Pine Labs terminal and QR on Odoo 19 POS, live", value: "150–200 bills/store/day" },
          { name: "Retail intelligence", what: "founder dashboard on live Odoo data, 6 stores", value: "26K+ sales" },
          { name: "Odoo 19 migration", what: "led a team of three off Basket ERP", value: "2026" },
          { name: "D2C shop", href: "https://shop.zenzebra.in", what: "direct to consumer storefront", value: "live" },
        ],
      },
      { name: "hireox", href: "https://hireox.in", what: "Builder & Full-Stack Engineer, proof reports from public code, a link for every line", value: "2025 – 2026" },
      { name: "TA Apparels LTD", what: "Full Stack Engineer, order tracking and production coordination dashboard", value: "2025 – 2026" },
      { name: "Insee", what: "Builder & Systems Architect, scribe matching for visually impaired students", value: "2025" },
    ],
  },
  {
    label: "Software",
    rows: [
      { name: "SicSeven (SIC7)", href: "https://sicseven.com", what: "a coin headed for Base with no mint button, no tax and no hobbies", value: "launching soon" },
      { name: "hireox", href: "/work/hireox", what: "proof reports, open issues and coding assignments", value: "live" },
      { name: "TruTrace", href: "/work/trutrace", what: "checks LLM answers against their sources", value: "55/70 correct", newest: true },
      { name: "Pine Labs MCP", href: "https://github.com/diwakar-bhagat", what: "payment workflows for AI agents", value: "in use" },
      { name: "The Secret Life of Diwakar Bhagat", href: "/movie", what: "a hand-drawn manga film on my GitHub", value: "2026" },
      { name: "Sandbox", href: "#live-build", what: "describe a project in one line, watch an agent build it live", value: "↓" },
    ],
  },
  {
    label: "Writing",
    rows: [
      { name: "How I turned my GitHub README into a manga film", href: "/github-readme", what: "SVG, no JavaScript, no Actions", value: "2026-12-08" },
    ],
  },
  {
    label: "Education",
    rows: [
      { name: "B.Tech", what: "AI and Machine Learning, B.M. Institute of Engineering & Technology", value: "2024 – 2028" },
      { name: "Open source", what: "GSSoC contributor, GDG DAIS member" },
    ],
  },
  {
    label: "Elsewhere",
    rows: [
      { name: "Hire me", href: "mailto:diwakarbhagat.pro@gmail.com?subject=Work%20with%20Diwakar", what: "freelance or full time, AI and software engineering", value: "New Delhi" },
      { name: "GitHub", href: "https://github.com/diwakar-bhagat", what: "@diwakar-bhagat" },
      { name: "LinkedIn", href: "https://www.linkedin.com/in/diwakarbhagat", what: "diwakarbhagat" },
      { name: "X", href: "https://x.com/Diwakarjiii", what: "@Diwakarjiii" },
      { name: "Reddit", href: "https://www.reddit.com/user/D_SLimSHady/", what: "u/D_SLimSHady" },
      { name: "Email", href: "mailto:diwakarbhagat.pro@gmail.com", what: "diwakarbhagat.pro@gmail.com" },
      { name: "Call", href: "tel:+917048980055", what: "+91 70489 80055" },
      { name: "CV", href: "/resume.pdf", what: "one page, PDF" },
    ],
  },
];
