import type { Locator, Page } from "@playwright/test";
import type { Dictionary } from "@/dictionaries";
import { open } from "./open";
import { languages } from "./pages";
import { expect, test } from "./test";

/** The page frame's lists of links, and how to find a link in each. */
const places = [
  {
    place: "the Navbar",
    width: 1280,
    find: async (page: Page, text: Dictionary, name: string) =>
      page
        .getByRole("navigation", { name: text.navbar.navigation })
        .getByRole("link", { name }),
  },
  {
    place: "the mobile menu",
    width: 375,
    find: async (page: Page, text: Dictionary, name: string) => {
      await page.getByRole("button", { name: text.navbar.menu }).press("Enter");
      return page
        .getByRole("dialog", { name: text.navbar.menu })
        .getByRole("link", { name });
    },
  },
  {
    place: "the Footer",
    width: 1280,
    find: async (page: Page, _text: Dictionary, name: string) =>
      page.getByRole("contentinfo").getByRole("link", { name }),
  },
];

/** The heading of "How it works", which the links lead to. */
function sectionHeading(page: Page, text: Dictionary) {
  const name = text.home.howItWorks.title;
  return page.getByRole("heading", { name, exact: true });
}

/** The first control after the section's start. The section has none. */
function nextControl(page: Page, text: Dictionary) {
  return page
    .getByRole("contentinfo")
    .getByRole("link", { name: text.navbar.home });
}

/** Follows a link with the keyboard, from the top of the page. */
async function follow(page: Page, link: Locator) {
  await link.focus();
  // Focus may still be scrolling the page smoothly. This ends that.
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.keyboard.press("Enter");
}

for (const [lang, text] of Object.entries(languages)) {
  const name = text.home.howItWorks.title;

  test.describe(`the link to "${name}" in ${lang}`, () => {
    for (const path of [`/${lang}`, `/${lang}/login`]) {
      for (const { place, width, find } of places) {
        test(`moves focus there from ${place} on ${path}, each time`, async ({
          page,
        }) => {
          // Too short to show the section from the top of the page
          await page.setViewportSize({ width, height: 500 });
          await open(page, { path, text, status: 200 });
          const documents: string[] = [];
          page.on("request", (request) => {
            if (request.resourceType() === "document")
              documents.push(request.url());
          });

          for (const time of ["first", "second"]) {
            await follow(page, await find(page, text, name));
            await expect(page).toHaveURL(`/${lang}#how-it-works`);
            const heading = sectionHeading(page, text);
            await expect(heading, `the ${time} time`).toBeFocused();
            await expect(heading).toBeInViewport({ ratio: 1 });

            await expect(
              page.getByRole("dialog", { name: text.navbar.menu }),
              "the mobile menu",
            ).toHaveCount(0);

            await page.keyboard.press("Tab");
            await expect(nextControl(page, text)).toBeFocused();
            await expect(nextControl(page, text)).toBeInViewport({ ratio: 1 });
          }
          expect(documents, "pages the browser loaded in full").toEqual([]);
        });
      }
    }

    test("leaves focus alone when the language changes after it", async ({
      page,
    }) => {
      await open(page, { path: `/${lang}`, text, status: 200 });
      await follow(page, await places[0].find(page, text, name));
      await expect(sectionHeading(page, text)).toBeFocused();

      const other = lang === "en" ? "ms" : "en";
      await page
        .getByRole("link", { name: languages[other].language.name })
        .press("Enter");
      await expect(page).toHaveURL(`/${other}#how-it-works`);
      const heading = sectionHeading(page, languages[other]);
      await expect(heading).toBeInViewport();
      await expect(heading).not.toBeFocused();
    });

    test("leads to a heading that Tab alone skips", async ({ page }) => {
      await open(page, { path: `/${lang}`, text, status: 200 });

      // The last control before the section
      await page
        .getByRole("main")
        .getByRole("link", { name: text.home.hero.action })
        .focus();
      await page.keyboard.press("Tab");
      await expect(nextControl(page, text)).toBeFocused();
    });

    test.describe("with JavaScript off", () => {
      test.use({ javaScriptEnabled: false });

      for (const path of [`/${lang}`, `/${lang}/login`]) {
        test(`still leads there from ${path}`, async ({ page }) => {
          await page.goto(path);
          await follow(page, await places[0].find(page, text, name));
          await expect(page).toHaveURL(`/${lang}#how-it-works`);
          await expect(sectionHeading(page, text)).toBeInViewport({ ratio: 1 });

          await page.keyboard.press("Tab");
          await expect(nextControl(page, text)).toBeFocused();
        });
      }
    });
  });
}
