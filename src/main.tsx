import { StrictMode, Suspense, lazy } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import "./vendor/transitions/ui-generation.css";
import "./index.css";
import { Sandbox } from "./pages/Sandbox";

// Agentation (agentation.com): click any element, leave a note, copy it for the agent.
// Dev server only: `import.meta.env.DEV` is false in `npm run build`, so it never ships.
// For direct sync instead of copy and paste, run the MCP server and set VITE_AGENTATION_ENDPOINT
// (e.g. http://localhost:4747) in .env.local.
const Agentation = import.meta.env.DEV
  ? lazy(() => import("agentation").then((m) => ({ default: m.Agentation })))
  : null;
const endpoint = import.meta.env.VITE_AGENTATION_ENDPOINT as string | undefined;

// The page this app draws is /sandbox; the home page and the rest come from scripts/fetch-site.mjs.
// The intro plays once per browser session (see [data-in] in index.css).
try {
  if (sessionStorage.getItem("intro-seen")) document.documentElement.classList.add("intro-seen");
  else sessionStorage.setItem("intro-seen", "1");
} catch { /* private mode: play it */ }

const root = document.getElementById("root")!;
const page = (
  <StrictMode>
    <Sandbox />
    {Agentation && (
      <Suspense fallback={null}>
        <Agentation {...(endpoint ? { endpoint } : {})} />
      </Suspense>
    )}
  </StrictMode>
);
// The build puts the rendered page into #root (scripts/prerender.mjs): take it over as is.
// The dev server serves an empty #root, so there the page is drawn from scratch.
if (root.firstElementChild) hydrateRoot(root, page);
else createRoot(root).render(page);
