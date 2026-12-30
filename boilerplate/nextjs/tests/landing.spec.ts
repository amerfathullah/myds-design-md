import type { Page } from "@playwright/test";
import type { Dictionary } from "@/dictionaries";
import { fillIn } from "./login-form";
import { open } from "./open";
import { languages } from "./pages";
import { expect, test } from "./test";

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
