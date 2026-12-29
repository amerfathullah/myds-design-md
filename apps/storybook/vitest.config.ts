import { join } from "node:path";
import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";
import { playwright } from "@vitest/browser-playwright";
import { defineConfig, mergeConfig } from "vitest/config";
import viteConfig from "./vite.config";

// Each story is a test. It fails if the story doesn't render, if its play
// function fails, or if axe finds an accessibility violation in it (`a11y` in
// .storybook/preview.ts).
export default mergeConfig(
  viteConfig,
  defineConfig({
    plugins: [
      storybookTest({
        configDir: join(import.meta.dirname, ".storybook"),
        // Stories with this tag aren't tested, e.g. pill.stories.tsx
        tags: { exclude: ["skip"] },
        // 1280px wide, unless the story sets its own viewport. The default,
        // 1200px, is below `xl`, so the Navbar would hide its menu.
        initialGlobals: { viewport: { value: "desktop" } },
      }),
    ],
    test: {
      setupFiles: [".storybook/vitest.setup.ts"],
      browser: {
        enabled: true,
        headless: true,
        provider: playwright(),
        instances: [{ browser: "chromium" }],
      },
    },
  }),
);
