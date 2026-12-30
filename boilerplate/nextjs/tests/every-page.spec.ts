import type { Page } from "@playwright/test";
import { scoreAccessibility } from "./lighthouse";
import { pages } from "./pages";
import { expect, test } from "./test";

/** Opens a page, finds its Masthead and waits until its scripts have run. */
async function open(
  page: Page,
  { path, text, status }: (typeof pages)[number],
) {
  const response = await page.goto(path);
  expect(response?.status(), "the status it returns").toBe(status);
  // The Masthead becomes a region, named by its title, only then
  const masthead = page.getByRole("region", { name: text.masthead.title });
  await expect(masthead).toBeVisible();
}

for (const entry of pages) {
  const { path, lang, text, content } = entry;

  test.describe(path, () => {
    test("has the page frame around its content", async ({ page }) => {
      await open(page, entry);

      const main = page.getByRole("main");
      await expect(main.getByRole("heading", { level: 1 })).toHaveText(
        content.title,
      );
      await expect(
        page.getByRole("banner").getByRole("navigation", {
          name: text.navbar.navigation,
        }),
      ).toBeVisible();
      await expect(page.getByRole("contentinfo")).toBeVisible();
    });

    test("declares its language, title and description", async ({ page }) => {
      await open(page, entry);

      await expect(page.locator("html")).toHaveAttribute("lang", lang);
      await expect(page).toHaveTitle(`${content.title} | ${text.site.name}`);
      await expect(page.locator("meta[name=description]")).toHaveAttribute(
        "content",
        content.description,
      );
    });

    test("starts with a skip link to its content", async ({ page }) => {
      await open(page, entry);

      await page.keyboard.press("Tab");
      const skipLink = page.getByRole("link", { name: text.skipLink });
      await expect(skipLink).toBeFocused();
      await expect(skipLink).toBeInViewport();

      await page.keyboard.press("Enter");
      await expect(page.getByRole("main")).toBeFocused();
    });

    for (const width of [320, 375]) {
      test(`fits a ${width}px screen`, async ({ page }) => {
        await page.setViewportSize({ width, height: 700 });
        await open(page, entry);

        const scrolledBy = await page.evaluate(() => {
          window.scrollTo({ left: 1000, behavior: "instant" });
          return window.scrollX;
        });
        expect(scrolledBy, "pixels it scrolls sideways").toBe(0);
      });

      test(`has a working menu on a ${width}px screen`, async ({ page }) => {
        await page.setViewportSize({ width, height: 700 });
        await open(page, entry);

        const toggle = page.getByRole("button", { name: text.navbar.menu });
        const menu = page.getByRole("dialog", { name: text.navbar.menu });
        const links = menu.getByRole("link");
        await toggle.click();
        await expect(links.first()).toBeFocused();
        await page.keyboard.press("Escape");
        await expect(menu).toHaveCount(0);

        await toggle.click();
        const href = await links.last().getAttribute("href");
        await links.last().click();
        await expect(page).toHaveURL(href!);
        await expect(menu, "the menu once a link is followed").toHaveCount(0);
      });
    }

    test("scores 100 for accessibility in Lighthouse", async ({
      page,
      baseURL,
      debuggingPort,
    }) => {
      // Lighthouse opens a tab of its own
      await page.close();
      const { score, failures } = await scoreAccessibility(
        new URL(path, baseURL).href,
        debuggingPort,
      );

      expect(failures, "audits that failed").toEqual([]);
      expect(score).toBe(100);
    });
  });
}
