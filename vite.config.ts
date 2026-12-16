import { existsSync } from "node:fs";
import { join } from "node:path";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// In dev, a folder address with its own page in public/ (the Tillwright demo, /movie) gets that page,
// as Cloudflare Pages serves it, instead of the home page. Without this the sandbox previews show the
// portfolio inside the frame on localhost only.
const publicFolderPages = (): Plugin => ({
  name: "public-folder-pages",
  configureServer(server) {
    server.middlewares.use((req, _res, next) => {
      const path = (req.url ?? "/").split("?")[0];
      if (path !== "/" && !/\.[a-z0-9]+$/i.test(path)) {
        const dir = path.endsWith("/") ? path : `${path}/`;
        if (existsSync(join(server.config.publicDir, dir, "index.html"))) req.url = `${dir}index.html`;
      }
      next();
    });
  },
});

// Static site, served at the root of https://diwakarbhagat.com.
export default defineConfig({
  base: "/",
  plugins: [publicFolderPages(), react(), tailwindcss()],
});
