import { StrictMode, Suspense, lazy } from "react";
import { createRoot } from "react-dom/client";
import "./vendor/transitions/ui-generation.css";
import "./index.css";
import App from "./App";

// Agentation (agentation.com): click any element, leave a note, copy it for the agent.
// Dev server only: `import.meta.env.DEV` is false in `npm run build`, so it never ships.
// For direct sync instead of copy and paste, run the MCP server and set VITE_AGENTATION_ENDPOINT
// (e.g. http://localhost:4747) in .env.local.
const Agentation = import.meta.env.DEV
  ? lazy(() => import("agentation").then((m) => ({ default: m.Agentation })))
  : null;
const endpoint = import.meta.env.VITE_AGENTATION_ENDPOINT as string | undefined;

// The intro plays once per browser session (see [data-in] in index.css).
try {
  if (sessionStorage.getItem("intro-seen")) document.documentElement.classList.add("intro-seen");
  else sessionStorage.setItem("intro-seen", "1");
} catch { /* private mode: play it */ }

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
    {Agentation && (
      <Suspense fallback={null}>
        <Agentation {...(endpoint ? { endpoint } : {})} />
      </Suspense>
    )}
  </StrictMode>,
);
