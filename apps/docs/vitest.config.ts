import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// Tests that run the docs site's own components. `scripts/*.test.mjs` read its
// pages' text, and `node --test` runs those.
export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL(".", import.meta.url)) },
    // The library has its own React for its tests, and one page takes one React
    dedupe: ["react", "react-dom"],
  },
  test: {
    environment: "happy-dom",
    include: ["{app,components,lib}/**/*.test.{ts,tsx}"],
    server: { deps: { inline: true } },
  },
});
