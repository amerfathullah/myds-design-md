import { scoreAccessibility } from "./lighthouse";
import { expectMarkOnlyOn, navbarLinks } from "./navbar";
import { open } from "./open";
import { documentTitle, languages, pages } from "./pages";
import { expect, test } from "./test";
import {
  chooseTheme,
  chooseThemeInBrowser,
  themePictured,
  openAndRecordThemes,
} from "./themes";

for (const entry of pages) {
  const { path, lang, text, status, content } = entry;
  const otherLanguage = (lang === "en" ? languages.ms : languages.en).language;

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

    test("links only to what exists from its Navbar and Footer", async ({
      page,
    }) => {
      await open(page, entry);
      const links = page
        .getByRole("navigation", { name: text.navbar.navigation })
        .or(page.getByRole("contentinfo"))
        .getByRole("link");
      const addresses = await links.evaluateAll((all) =>
        all.map((link) => (link as HTMLAnchorElement).href),
      );
      expect(addresses).not.toEqual([]);

      for (const address of new Set(addresses)) {
        const response = await page.request.get(address);
        expect(response.status(), address).toBe(200);
        const section = new URL(address).hash.slice(1);
        if (section)
          expect(await response.text(), address).toContain(`id="${section}"`);
      }
    });

    test("marks only its own link in the Navbar", async ({ page }) => {
      await open(page, entry);
      await expectMarkOnlyOn(navbarLinks(page, text), path);
    });

    test("declares its language, title and description", async ({ page }) => {
      await open(page, entry);

      await expect(page.locator("html")).toHaveAttribute("lang", lang);
      await expect(page).toHaveTitle(documentTitle(content, text));
      await expect(page.locator("meta[name=description]")).toHaveAttribute(
        "content",
        content.description,
      );
    });

    test.describe("before its scripts run", () => {
      test.use({ javaScriptEnabled: false });

      test("has its frame, text, title, description and language", async ({
        page,
      }) => {
        const response = await page.goto(path);
        expect(response?.status(), "the status it returns").toBe(status);

        await expect(page.locator("html")).toHaveAttribute("lang", lang);
        await expect(page).toHaveTitle(documentTitle(content, text));
        await expect(page.locator("meta[name=description]")).toHaveAttribute(
          "content",
          content.description,
        );
        await expect(page.getByText(text.masthead.title)).toBeVisible();
        await expect(
          page.getByRole("navigation", { name: text.navbar.navigation }),
        ).toBeVisible();
        await expectMarkOnlyOn(navbarLinks(page, text), path);
        const main = page.getByRole("main");
        await expect(main.getByRole("heading", { level: 1 })).toHaveText(
          content.title,
        );
        await expect(main.getByText(content.description)).toBeVisible();
        await expect(page.getByRole("contentinfo")).toBeVisible();
      });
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

    test("is dark from the first paint once dark is chosen", async ({
      page,
    }) => {
      await open(page, entry);
      await chooseTheme(page, text, "dark");

      expect(await openAndRecordThemes(page, entry)).toEqual(["dark"]);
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

      test(`shows its name clear of the controls at ${width}px`, async ({
        page,
      }) => {
        await page.setViewportSize({ width, height: 700 });
        await open(page, entry);

        const banner = page.getByRole("banner");
        const name = await banner.getByText(text.site.name).boundingBox();
        const control = await banner
          .getByRole("link", { name: otherLanguage.name })
          .boundingBox();
        expect(name!.x + name!.width).toBeLessThanOrEqual(control!.x);
      });

      test(`has a working menu on a ${width}px screen`, async ({ page }) => {
        await page.setViewportSize({ width, height: 700 });
        await open(page, entry);

        const toggle = page.getByRole("button", { name: text.navbar.menu });
        const menu = page.getByRole("dialog", { name: text.navbar.menu });
        const links = menu.getByRole("link");
        await expect(toggle).toBeInViewport({ ratio: 1 });
        await toggle.click();
        await expect(links.first()).toBeFocused();
        await expectMarkOnlyOn(links, path);
        await page.keyboard.press("Escape");
        await expect(menu).toHaveCount(0);

        await toggle.click();
        const href = await links.last().getAttribute("href");
        await links.last().click();
        await expect(page).toHaveURL(href!);
        await expect(menu, "the menu once a link is followed").toHaveCount(0);
      });
    }

    for (const theme of ["light", "dark"] as const) {
      test(`scores 100 for accessibility in Lighthouse, in ${theme}`, async ({
        page,
        browser,
        baseURL,
        debuggingPort,
      }) => {
        // Lighthouse opens a tab of its own
        await page.close();
        const url = new URL(path, baseURL).href;
        await chooseThemeInBrowser(
          debuggingPort,
          { ...entry, path: url },
          theme,
        );

        const { score, failures, picture } = await scoreAccessibility(
          url,
          debuggingPort,
        );

        expect(
          await themePictured(await browser.newPage(), picture),
          "the theme of the page it scored",
        ).toBe(theme);
        expect(failures, "audits that failed").toEqual([]);
        expect(score).toBe(100);
      });
    }
  });
}
