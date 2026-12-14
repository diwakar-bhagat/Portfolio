// Case studies: one page each at /work/<slug>, rendered to static HTML at build time.
// Facts only, all from the CV (public/resume.pdf). No invented numbers.

export type Case = {
  slug: string;
  title: string; // page heading
  seoTitle: string; // <title>: what someone would search for
  description: string; // meta description, about 150 characters
  role: string; // right-aligned under the heading
  link?: { href: string; label: string };
  demo?: { href: string; label: string }; // a working demo of the project, on this domain
  context: string[];
  built: string[];
  result: string[];
  stack: string;
};

export const cases: Case[] = [
  {
    slug: "pine-labs-odoo",
    title: "Pine Labs payments on Odoo 19 POS",
    seoTitle: "Pine Labs payment integration on Odoo 19 POS · Diwakar Bhagat",
    description:
      "How Diwakar Bhagat took Pine Labs terminal and dynamic QR payments live on Odoo 19 POS for six retail stores in New Delhi, from UAT to go-live.",
    role: "ZenZebra, 2026",
    // The till rebuilt in the browser on a 3D terminal (built in the diwakar-bhagat.github.io repo, copied to
    // public/work/tillwright/demo/). Nothing is charged; it talks to no Odoo or payment server.
    demo: { href: "/work/tillwright/demo/", label: "Try the working demo" },
    context: [
      "ZenZebra runs lifestyle retail stores inside coworking spaces in New Delhi. Every store bills on Odoo 19 POS, 150 to 200 bills a store a day, about 300 at peak.",
      "The stores needed payments on Pine Labs terminals and dynamic QR, with each result written back to the POS order.",
    ],
    built: [
      "An Android payment app in Kotlin and Java that drives the Pine Labs terminal and dynamic QR flows and writes each result back to the POS order.",
      "I carried it through UAT, production merchant registration, go-live and the fixes after, under Git version control.",
      "After a payment, Odoo events send the customer a WhatsApp message and add loyalty points.",
    ],
    result: [
      "Go-live was blocked by INVALID MERCHANT errors and expiring payment sessions. I cleared both through UAT and production merchant registration, and payments run live in production.",
      "Stores sharing one API hit HTTP 429 errors at billing time. Centralised request handling and controlled sync fixed it.",
      "It runs every day across the stores, and I maintain it.",
    ],
    stack: "Odoo 19 POS · Kotlin / Java (Android) · Pine Labs terminal and dynamic QR",
  },
  {
    slug: "trutrace",
    title: "TruTrace: checking LLM answers against their sources",
    seoTitle: "TruTrace, an LLM evaluation platform · Diwakar Bhagat",
    description:
      "TruTrace checks LLM-generated answers against source transcripts with versioned prompts, Promptfoo and DeepEval runs and a human review queue. Built by Diwakar Bhagat.",
    role: "Side project, 2026",
    link: { href: "https://trutrace.pages.dev", label: "trutrace.pages.dev" },
    context: [
      "Language models write fluent answers that are sometimes not supported by the source they were given. Without measuring that, a prompt change is a guess.",
    ],
    built: [
      "A FastAPI, Pydantic and PostgreSQL pipeline that validates each LLM-generated answer against its source transcript.",
      "Versioned prompts, with Promptfoo and DeepEval runs for every version.",
      "A human review queue. Approved labels are saved as ground truth for the next run.",
    ],
    result: [
      "In recorded benchmark runs, correct fields rose from 38 of 70 (54.3%) to 55 of 70 (78.6%).",
      "Unsupported claims fell from 32 of 65 to 12 of 41.",
      "These are internal benchmark numbers, not production accuracy.",
    ],
    stack: "Python · FastAPI · Pydantic · PostgreSQL · Promptfoo · DeepEval",
  },
  {
    slug: "hireox",
    title: "hireox: show your work before the interview",
    seoTitle: "hireox, proof reports from public code · Diwakar Bhagat",
    description:
      "hireox reads public GitHub, Codeforces, LeetCode and Stack Overflow work and builds a report with a link for every line. Built solo by Diwakar Bhagat.",
    role: "Figuring out, 2025 – present",
    link: { href: "https://hireox.in", label: "hireox.in" },
    context: [
      "A resume says what someone can do. An interviewer still has to find out whether anyone checked it.",
    ],
    built: [
      "A proof report from public GitHub, Codeforces, LeetCode and Stack Overflow names. Every line links to its source and is sorted by who checked it: another person, a judge, or only the author. There is never one overall score.",
      "Where the report finds a gap it points to real work: open issues in other people's projects, or one of three coding assignments with eight checks each.",
      "The site, a command-line tool and an MCP server for AI agents all run on the same code, so they give the same answer.",
      "The first version ran AI mock interviews: adaptive questions, answers scored as structured JSON, a PDF report, and Razorpay credits that charge once.",
    ],
    result: ["The report, open work and assignments are live at hireox.in.", "The first version, the mock interviews, had about 10 paying users. Interviews are paused for now."],
    stack: "Next.js · React · TypeScript · Model Context Protocol (MCP) · Node.js",
  },
];
