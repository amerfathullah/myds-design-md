import { join } from "node:path";
import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";
import { playwright } from "@vitest/browser-playwright";
import { defineConfig, mergeConfig } from "vitest/config";
import viteConfig from "./vite.config";

// The accessibility tests: each story is a test, which fails if axe finds a
// violation in it (`a11y` in .storybook/preview.ts)
export default mergeConfig(
  viteConfig,
  defineConfig({
    plugins: [
      storybookTest({
        configDir: join(import.meta.dirname, ".storybook"),
        // Stories with this tag aren't tested, e.g. pill.stories.tsx
        tags: { exclude: ["skip"] },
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
