import type { Page } from "@playwright/test";
import type { Dictionary } from "@/dictionaries";
import { fillIn } from "./login-form";
import { open } from "./open";
import { languages } from "./pages";
import { expect, test } from "./test";

/**
 * Checks that the keyboard is at "How it works": it has focus, and Tab goes on
 * from there, to the first link after it. That's in the Footer, as the section
 * has no controls and nothing comes between them.
 */
async function expectKeyboardAtHowItWorks(page: Page, text: Dictionary) {
  const { title } = text.home.howItWorks;
  const heading = page.getByRole("heading", { name: title, exact: true });
  await expect(heading).toBeInViewport({ ratio: 1 });
  await expect(heading).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("contentinfo").getByRole("link").first(),
  ).toBeFocused();
}

/** The section that opens the landing page, named by its heading. */
function hero(page: Page, text: Dictionary) {
  return page.getByRole("main").getByRole("region", { name: text.site.name });
}

for (const [lang, text] of Object.entries(languages)) {
  const entry = { path: `/${lang}`, text, status: 200 };

  test.describe(`the landing page in ${lang}`, () => {
    test("opens with the service's name, what it is and one main action", async ({
      page,
    }) => {
      await open(page, entry);

      await expect(
        hero(page, text).getByRole("heading", { level: 1 }),
      ).toHaveText(text.site.name);
      await expect(
        hero(page, text).getByText(text.home.hero.description),
      ).toBeVisible();
      await expect(hero(page, text).getByRole("link")).toHaveText([
        text.home.hero.action,
      ]);
      await expect(hero(page, text).getByRole("button")).toHaveCount(0);
    });

    test("says what a citizen can do there", async ({ page }) => {
      await open(page, entry);

      const { title, apply, follow, language } = text.home.highlights;
      const highlights = page
        .getByRole("region", { name: title })
        .getByRole("listitem");
      await expect(highlights).toHaveText(
        [apply, follow, language].map((item) => item.title + item.text),
      );
    });

    test("says how it works, step by step", async ({ page }) => {
      await open(page, entry);

      const { title, signIn, send, decision } = text.home.howItWorks;
      const steps = page
        .getByRole("region", { name: title })
        .getByRole("listitem");
      await expect(steps).toHaveText(
        [signIn, send, decision].map(
          (step, index) => `${index + 1}${step.title}${step.text}`,
        ),
      );
    });

    test("shows how it works from the mobile menu", async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 700 });
      await open(page, entry);

      const { title } = text.home.howItWorks;
      await page.getByRole("button", { name: text.navbar.menu }).click();
      const menu = page.getByRole("dialog", { name: text.navbar.menu });
      await menu.getByRole("link", { name: title }).click();
      await expect(menu).toHaveCount(0);
      await expect(
        page.getByRole("heading", { name: title, exact: true }),
      ).toBeInViewport({ ratio: 1 });
    });

    for (const from of ["", "/login"]) {
      test(`takes the keyboard to how it works, from /${lang}${from}`, async ({
        page,
      }) => {
        await open(page, { ...entry, path: `/${lang}${from}` });

        const { title } = text.home.howItWorks;
        await page
          .getByRole("banner")
          .getByRole("link", { name: title })
          .press("Enter");
        await expect(page).toHaveURL(`/${lang}#how-it-works`);
        await expectKeyboardAtHowItWorks(page, text);
      });

      test(`takes the keyboard there from the mobile menu, from /${lang}${from}`, async ({
        page,
      }) => {
        await page.setViewportSize({ width: 375, height: 700 });
        await open(page, { ...entry, path: `/${lang}${from}` });

        const { title } = text.home.howItWorks;
        await page
          .getByRole("button", { name: text.navbar.menu })
          .press("Enter");
        const menu = page.getByRole("dialog", { name: text.navbar.menu });
        await menu.getByRole("link", { name: title }).press("Enter");
        await expect(menu).toHaveCount(0);
        await expect(page).toHaveURL(`/${lang}#how-it-works`);
        await expectKeyboardAtHowItWorks(page, text);
      });

      test(`takes the keyboard there from the Footer, from /${lang}${from}`, async ({
        page,
      }) => {
        await open(page, { ...entry, path: `/${lang}${from}` });

        const { title } = text.home.howItWorks;
        await page
          .getByRole("contentinfo")
          .getByRole("link", { name: title })
          .press("Enter");
        await expect(page).toHaveURL(`/${lang}#how-it-works`);
        await expectKeyboardAtHowItWorks(page, text);
      });
    }

    test("leads through login to the dashboard", async ({ page }) => {
      await open(page, entry);
      const documents: string[] = [];
      page.on("request", (request) => {
        if (request.resourceType() === "document")
          documents.push(request.url());
      });

      await hero(page, text)
        .getByRole("link", { name: text.home.hero.action })
        .click();
      await expect(page).toHaveURL(`/${lang}/login`);
      const main = page.getByRole("main");
      await expect(main.getByRole("heading", { level: 1 })).toHaveText(
        text.login.title,
      );
      expect(documents, "pages the browser loaded in full").toEqual([]);

      await fillIn(page, text);
      await expect(page).toHaveURL(`/${lang}/dashboard`);
      await expect(main.getByRole("heading", { level: 1 })).toHaveText(
        text.dashboard.title,
      );
    });
  });
}
