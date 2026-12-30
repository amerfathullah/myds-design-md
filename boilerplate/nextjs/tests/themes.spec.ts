import { open, waitForScripts } from "./open";
import { languages } from "./pages";
import { expect, test } from "./test";
import { chooseTheme, expectTheme, themeSwitch } from "./themes";

for (const [lang, text] of Object.entries(languages)) {
  const home = { path: `/${lang}`, text, status: 200 };

  test.describe(`the theme switch in ${lang}`, () => {
    for (const width of [320, 375, 768, 1280]) {
      test(`changes the theme at ${width}px, and back`, async ({ page }) => {
        await page.setViewportSize({ width, height: 700 });
        await open(page, home);
        await expectTheme(page, "light");

        const toDark = themeSwitch(page, text, "light");
        await expect(toDark).toBeInViewport({ ratio: 1 });
        await toDark.click();
        await expectTheme(page, "dark");

        const toLight = themeSwitch(page, text, "dark");
        await expect(toLight).toBeInViewport({ ratio: 1 });
        await toLight.click();
        await expectTheme(page, "light");
      });
    }

    test("works from the keyboard", async ({ page }) => {
      await open(page, home);
      await themeSwitch(page, text, "light").focus();
      await page.keyboard.press("Enter");
      await expectTheme(page, "dark");
      await expect(themeSwitch(page, text, "dark")).toBeFocused();
    });
  });

  test(`a chosen theme stays in ${lang}, until another is chosen`, async ({
    page,
  }) => {
    await open(page, home);
    for (const theme of ["dark", "light"] as const) {
      await chooseTheme(page, text, theme);
      await page.reload();
      await waitForScripts(page, text);
      await expectTheme(page, theme);
      await expect(themeSwitch(page, text, theme)).toBeVisible();
    }
  });
}

test("a chosen theme stays on other pages and in the other language", async ({
  page,
}) => {
  const { en, ms } = languages;
  await open(page, { path: "/en/no-such-page", text: en, status: 404 });
  await chooseTheme(page, en, "dark");

  // Next.js loads the page in full when it leaves the not-found page
  await page.getByRole("link", { name: en.notFound.action }).click();
  await expect(page).toHaveURL("/en");
  await expectTheme(page, "dark");

  // Between other pages, a link doesn't reload the page
  await page.getByRole("link", { name: ms.language.name }).click();
  await expect(page).toHaveURL("/ms");
  await expectTheme(page, "dark");
  await expect(themeSwitch(page, ms, "dark")).toBeVisible();

  // Opens an address, which does
  await open(page, { path: "/ms/no-such-page", text: ms, status: 404 });
  await expectTheme(page, "dark");
});
