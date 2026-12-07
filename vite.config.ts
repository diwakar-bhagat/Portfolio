import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Static site, served at the root of https://diwakarbhagat.com.
export default defineConfig({
  base: "/",
  plugins: [react(), tailwindcss()],
});
