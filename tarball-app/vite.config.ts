import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { copyFileSync } from "node:fs";
import { resolve } from "node:path";

// GitHub Pages serves the site under /<repo-name>/. Override with VITE_BASE if the repo is renamed.
const base = process.env.VITE_BASE ?? "/usedevhooks/";

export default defineConfig({
  base,
  plugins: [
    react(),
    tailwindcss(),
    {
      // Pages has no SPA fallback: a copy of index.html as 404.html makes deep links work.
      name: "spa-404",
      closeBundle() {
        copyFileSync(resolve("dist/index.html"), resolve("dist/404.html"));
      },
    },
  ],
  build: {
    sourcemap: false, // must stay false: the pro packages are never exposed through source maps
  },
});
