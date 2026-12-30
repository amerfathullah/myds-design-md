import { chromium, type Page } from "@playwright/test";
import type { Dictionary } from "@/dictionaries";
import { type Entry, open, waitForScripts } from "./open";
import { expect } from "./test";

export type Theme = "light" | "dark";

/** The Navbar's theme switch, whose name says which theme the page is in. */
export function themeSwitch(page: Page, text: Dictionary, theme: Theme) {
  return page
    .getByRole("banner")
    .getByRole("button", { name: text.theme[theme], exact: true });
}

/** Checks which theme a page is in, by the colour behind its content. */
export async function expectTheme(page: Page, theme: Theme) {
  await expect
    .poll(() => page.evaluate(themeShown), { message: "the theme it shows" })
    .toBe(theme);
}

/** Chooses a theme for the site, as a visitor would, on a page already open. */
export async function chooseTheme(page: Page, text: Dictionary, theme: Theme) {
  if ((await page.evaluate(themeShown)) === theme) return;
  await themeSwitch(page, text, theme === "dark" ? "light" : "dark").click();
  await expectTheme(page, theme);
}

/**
 * Chooses a theme in the browser's own context, at `port`. Tests have contexts
 * apart from it, but Lighthouse opens its tab there.
 */
export async function chooseThemeInBrowser(
  port: number,
  entry: Entry,
  theme: Theme,
) {
  const browser = await chromium.connectOverCDP(`http://127.0.0.1:${port}`);
  const page = await browser.contexts()[0].newPage();
  await open(page, entry);
  await chooseTheme(page, entry.text, theme);
  await page.close();
  // Only disconnects, as another connection launched the browser
  await browser.close();
}

/** The theme in a picture of a page, by whether most of it is light or dark. */
export function themePictured(page: Page, picture: string) {
  return page.evaluate(async (src): Promise<Theme> => {
    const image = new Image();
    image.src = src;
    await image.decode();
    // Shrinks it to one pixel, the average of them all
    const canvas = new OffscreenCanvas(1, 1).getContext("2d")!;
    canvas.imageSmoothingQuality = "high";
    canvas.drawImage(image, 0, 0, 1, 1);
    const [red, green, blue] = canvas.getImageData(0, 0, 1, 1).data;
    return red + green + blue > (3 * 255) / 2 ? "light" : "dark";
  }, picture);
}

/** Runs in the page. */
function themeShown(): Theme {
  const { backgroundColor } = getComputedStyle(document.body);
  const [red, green, blue, alpha = 1] = backgroundColor
    .match(/[\d.]+/g)!
    .map(Number);
  // Before its styles apply, a page is see-through, over the browser's white
  if (alpha === 0) return "light";
  return red + green + blue > (3 * 255) / 2 ? "light" : "dark";
}

/**
 * Opens a page and gives each theme it shows, from the first frame the browser
 * paints until the page's scripts have run. It holds the script files back
 * until the page has been painted without them, as on a slow connection.
 *
 * It counts frames whose body is still empty too, so a page that is sent empty,
 * and stays white until its scripts draw it, shows light.
 */
export async function openAndRecordThemes(page: Page, entry: Entry) {
  const { promise: painted, resolve: letScriptsRun } =
    Promise.withResolvers<void>();
  await page.route(/\.js(\?|$)/, async (route) => {
    await painted;
    await route.continue();
  });

  // Runs before anything in the page does
  await page.addInitScript(`
    window.framesPainted = 0;
    window.themesPainted = [];
    // The browser calls this right before it paints each frame
    requestAnimationFrame(function record() {
      if (document.readyState !== "loading") window.framesPainted++;
      if (document.body) window.themesPainted.push((${themeShown})());
      requestAnimationFrame(record);
    });
  `);
  await page.goto(entry.path, { waitUntil: "commit" });
  await page.waitForFunction("window.framesPainted > 2");
  letScriptsRun();
  await waitForScripts(page, entry.text);

  const themes = await page.evaluate<Theme[]>("window.themesPainted");
  return [...new Set(themes)];
}
