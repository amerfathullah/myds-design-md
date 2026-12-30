import { en } from "@/dictionaries/en";
import { ms } from "@/dictionaries/ms";
import { languages } from "./pages";
import { expect, test } from "./test";

test.describe("an address with no language", () => {
  const preferences = [
    { asks: "ms", gets: "ms" },
    { asks: "en", gets: "en" },
    { asks: "ms-MY,ms;q=0.9,en;q=0.8", gets: "ms" },
    { asks: "en-GB,en;q=0.9,ms;q=0.8", gets: "en" },
    // Listed first, but wanted less
    { asks: "en;q=0.5,ms;q=0.9", gets: "ms" },
    // The first choice isn't on the site, but the second is
    { asks: "zh-CN,zh;q=0.9,ms;q=0.8,en;q=0.7", gets: "ms" },
    // q=0 means not this one
    { asks: "ms;q=0,en;q=0.1", gets: "en" },
    // The fallback language in the site settings, as shipped
    { asks: "zh-CN,zh;q=0.9", gets: "en" },
    { asks: "*", gets: "en" },
  ];

  for (const { asks, gets } of preferences) {
    // Without a browser, as Chromium sends a list of its own
    test(`leads to /${gets} when asked for ${asks}`, async ({
      request,
      baseURL,
    }) => {
      const response = await request.get("/", {
        headers: { "Accept-Language": asks },
      });
      expect(response.url()).toBe(`${baseURL}/${gets}`);
    });
  }

  for (const { locale, lang } of [
    { locale: "ms-MY", lang: "ms" },
    { locale: "en-GB", lang: "en" },
  ]) {
    test.describe(`in a browser set to ${locale}`, () => {
      test.use({ locale });

      test("opens the home page in its language", async ({ page }) => {
        await page.goto("/");
        await expect(page).toHaveURL(`/${lang}`);
        await expect(page.locator("html")).toHaveAttribute("lang", lang);
      });

      test("keeps the rest of the address", async ({ page }) => {
        await page.goto("/some/page?status=new&page=2");
        await expect(page).toHaveURL(`/${lang}/some/page?status=new&page=2`);
      });
    });
  }
});

test.describe("the language control", () => {
  for (const width of [320, 375, 768, 1280]) {
    test(`changes the language at ${width}px, and back`, async ({ page }) => {
      await page.setViewportSize({ width, height: 700 });
      await page.goto("/en?status=new&page=2");
      const heading = page.getByRole("heading", { level: 1 });

      const toMalay = page.getByRole("link", { name: "Bahasa Melayu" });
      await expect(toMalay).toBeInViewport({ ratio: 1 });
      await toMalay.click();
      await expect(page).toHaveURL("/ms?status=new&page=2");
      await expect(heading).toHaveText(ms.site.name);
      await expect(page.locator("html")).toHaveAttribute("lang", "ms");
      await expect(page).toHaveTitle(ms.site.name);

      const toEnglish = page.getByRole("link", { name: "English" });
      await expect(toEnglish).toBeInViewport({ ratio: 1 });
      await toEnglish.click();
      await expect(page).toHaveURL("/en?status=new&page=2");
      await expect(heading).toHaveText(en.site.name);
      await expect(page.locator("html")).toHaveAttribute("lang", "en");
    });
  }

  test("works from the keyboard", async ({ page }) => {
    await page.goto("/en");
    await page.getByRole("link", { name: "Bahasa Melayu" }).focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL("/ms");
  });

  test("keeps keyboard focus when the page's scripts load late", async ({
    page,
  }) => {
    const { promise: focused, resolve: letScriptsRun } =
      Promise.withResolvers<void>();
    await page.route(/\.js(\?|$)/, async (route) => {
      await focused;
      await route.continue();
    });

    await page.goto("/en?page=2", { waitUntil: "commit" });
    const toMalay = page.getByRole("link", { name: "Bahasa Melayu" });
    await toMalay.focus();
    letScriptsRun();
    // Only the scripts know the query, as the page is built ahead of time
    await expect(toMalay).toHaveAttribute("href", "/ms?page=2");
    await expect(toMalay).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL("/ms?page=2");
  });

  test("keeps the place in the page that the address names", async ({
    page,
  }) => {
    await page.goto("/en?page=2#how-it-works");
    await page.getByRole("link", { name: "Bahasa Melayu" }).click();
    await expect(page).toHaveURL("/ms?page=2#how-it-works");
    await expect(
      page.getByRole("heading", {
        name: ms.home.howItWorks.title,
        exact: true,
      }),
    ).toBeInViewport();
  });

  for (const { address, inMalay } of [
    { address: "/en/no-such-page", inMalay: "/ms/no-such-page" },
    // Looks like a file, but still names its language
    { address: "/en/no-such-file.pdf", inMalay: "/ms/no-such-file.pdf" },
    // Names no language, so all of it is kept
    { address: "/foo.bar", inMalay: "/ms/foo.bar" },
  ]) {
    test(`keeps a mistyped address, ${address}`, async ({ page }) => {
      await page.goto(`${address}?page=2`);
      await page.getByRole("link", { name: "Bahasa Melayu" }).click();
      await expect(page).toHaveURL(`${inMalay}?page=2`);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(
        ms.notFound.title,
      );
      await expect(page.locator("html")).toHaveAttribute("lang", "ms");
    });
  }
});

for (const [lang, text] of Object.entries(languages)) {
  test(`not-found leads back to the home page in ${lang}`, async ({ page }) => {
    await page.goto(`/${lang}/no-such-page/at-all`);
    await page
      .getByRole("main")
      .getByRole("link", { name: text.notFound.action })
      .click();
    await expect(page).toHaveURL(`/${lang}`);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      text.site.name,
    );
  });
}
