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
// `children` sit indented under it. Values are facts only: no invented dates or numbers.
export type Row = { name: string; href?: string; what?: string; value?: string; children?: Row[]; newest?: boolean };
// `newest`: the line figure walks down and writes "New" beside this row (one row at most).
export type Section = { label: string; rows: Row[] };

// One line per row at the column's width: short descriptions, and one kind of value per section
// (Work: years, Software: status, dated rows: "Dec 2026"). Figures live on the case study pages.
export const sections: Section[] = [
  {
    label: "Work",
    rows: [
      {
        name: "ZenZebra",
        href: "https://zenzebra.in",
        what: "AI engineer, retail and payments",
        value: "2026 – now",
        children: [
          { name: "Payments", href: "/work/pine-labs-odoo", what: "Pine Labs card and QR on Odoo 19" },
          { name: "Retail intelligence", what: "live Odoo data across 6 stores" },
          { name: "Odoo 19 migration", what: "led three people off Basket ERP" },
          { name: "D2C shop", href: "https://shop.zenzebra.in", what: "the online store" },
        ],
      },
      { name: "hireox", href: "/work/hireox", what: "proof reports from public code", value: "2025 – 2026" },
      { name: "TA Apparels", what: "order and production tracking", value: "2025 – 2026" },
      { name: "Insee", what: "scribes for visually impaired students", value: "2025" },
    ],
  },
  {
    label: "Software",
    rows: [
      { name: "TruTrace", href: "/work/trutrace", what: "checks LLM answers against sources", value: "live", newest: true },
      { name: "Pine Labs MCP", href: "https://github.com/diwakar-bhagat", what: "payments for AI agents", value: "in use" },
      { name: "The Secret Life of Diwakar Bhagat", href: "/movie", what: "a manga film", value: "live" },
      { name: "SicSeven", href: "https://sicseven.com", what: "a coin for Base, no tax", value: "soon" },
    ],
  },
  {
    label: "Writing",
    rows: [
      { name: "My GitHub README as a manga film", href: "/github-readme", value: "Dec 2026" },
    ],
  },
  {
    label: "Education",
    rows: [
      { name: "B.Tech", what: "AI and machine learning, BMIET", value: "2024 – 2028" },
      { name: "Open source", what: "GSSoC contributor, GDG DAIS member" },
    ],
  },
  {
    label: "Elsewhere",
    rows: [
      { name: "Hire me", href: "mailto:diwakarbhagat.pro@gmail.com?subject=Work%20with%20Diwakar", what: "freelance or full time", value: "New Delhi" },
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

// GitHub repos already shown above, or this site itself, stay out of the GitHub section.
export const githubSkip = ["Portfolio", "diwakar-bhagat", "diwakarbhagathireox", "trutrace"];
// Shorter lines for repos whose GitHub description runs long.
export const githubWhat: Record<string, string> = {
  "creative-agent": "an agent that makes images and video",
  tillwright: "an Android POS till on Odoo",
};
