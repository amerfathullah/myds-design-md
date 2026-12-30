import { test as base } from "@playwright/test";

export { expect } from "@playwright/test";

type TestFixtures = { failOnPageErrors: void };
type WorkerFixtures = { debuggingPort: number };

/** Playwright's `test`, which also fails when the page logs an error. */
export const test = base.extend<TestFixtures, WorkerFixtures>({
  failOnPageErrors: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on("console", (message) => {
        if (message.type() !== "error") return;
        // The browser logs this whenever the address it opens is not found, as
        // it should be for the not-found page. Tests check the status itself.
        const isOwnStatus =
          message.location().url === page.url() &&
          message.text().includes("status of 404");
        if (!isOwnStatus) errors.push(message.text());
      });
      // Uncaught errors. React reports a hydration error as one of these
      page.on("pageerror", (error) => errors.push(String(error)));

      await use();

      // An error can come after the test's own checks have passed. The network
      // may never be idle: Next.js leaves some of what it loads ahead unread,
      // as on the dashboard after signing in, and that counts as still loading.
      if (!page.isClosed())
        await page
          .waitForLoadState("networkidle", { timeout: 3000 })
          .catch((error: Error) => {
            if (error.name !== "TimeoutError") throw error;
          });
      base.expect(errors, "errors the page logged").toEqual([]);
    },
    { auto: true },
  ],

  // Where Lighthouse finds the browser. Each worker has its own browser.
  debuggingPort: [
    // oxlint-disable-next-line no-empty-pattern -- Playwright needs the braces
    async ({}, use, { parallelIndex }) => use(19300 + parallelIndex),
    { scope: "worker" },
  ],
  launchOptions: [
    async ({ launchOptions, debuggingPort }, use) => {
      const args = launchOptions.args ?? [];
      await use({
        ...launchOptions,
        args: [...args, `--remote-debugging-port=${debuggingPort}`],
      });
    },
    { scope: "worker" },
  ],
});
