import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { copyFileSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

// GitHub Pages serves the site under /<repo-name>/. Set VITE_BASE=/<repo-name>/ in CI.
const base = process.env.VITE_BASE ?? "/";

// The ui-pro version shown in the footer is read from the installed package at build time.
const proPkg = JSON.parse(readFileSync(resolve("node_modules/@usedevhooks/ui-pro/package.json"), "utf8")) as { version: string };

export default defineConfig({
  base,
  define: { __UI_PRO_VERSION__: JSON.stringify(proPkg.version) },
  plugins: [
    react(),
    tailwindcss(),
    {
      // Pages has no SPA fallback: a copy of index.html as 404.html keeps deep links working.
      name: "spa-404",
      closeBundle() {
        copyFileSync(resolve("dist/index.html"), resolve("dist/404.html"));
      },
    },
  ],
  server: { port: 5176 },
  build: {
    sourcemap: false, // must stay false: the pro packages are never exposed through source maps
  },
});
