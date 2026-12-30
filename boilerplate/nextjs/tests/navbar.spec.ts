import type { Locator } from "@playwright/test";
import { markedAddresses, navbarLinks, openMenu } from "./navbar";
import { open } from "./open";
import { languages } from "./pages";
import { expect, test } from "./test";
import { chooseTheme } from "./themes";

const screens = [
  { place: "the bar", width: 1280, hasMenu: false },
  { place: "the mobile menu", width: 375, hasMenu: true },
];

for (const { place, width, hasMenu } of screens) {
  test.describe(`the mark on the current page's link, in ${place}`, () => {
    test.use({ viewport: { width, height: 700 } });

    for (const [lang, text] of Object.entries(languages)) {
      const home = `/${lang}`;
      const login = `/${lang}/login`;
      const dashboard = `/${lang}/dashboard`;

      test(`moves with the page in ${lang}, without a reload`, async ({
        page,
      }) => {
        const links = navbarLinks(page, text);

        /** Checks the page and its mark, and leaves the mobile menu open. */
        async function expectOn(path: string) {
          await expect(page).toHaveURL(path);
          if (hasMenu) await openMenu(page, text);
          await expect.poll(() => markedAddresses(links)).toEqual([path]);
        }
        async function follow(name: string) {
          await links
            .and(page.getByRole("link", { name, exact: true }))
            .click();
        }
        async function goBack() {
          if (hasMenu) await page.keyboard.press("Escape");
          await page.goBack();
        }

        await open(page, { path: dashboard, text, status: 200 });
        // A reload would lose this
        await page.evaluate("window.isSamePage = true");

        await expectOn(dashboard);
        await follow(text.navbar.home);
        await expectOn(home);
        await follow(text.login.title);
        await expectOn(login);
        await goBack();
        await expectOn(home);
        await goBack();
        await expectOn(dashboard);
        expect(await page.evaluate("window.isSamePage")).toBe(true);
      });

      for (const { address, marks } of [
        { address: `${dashboard}?status=new&page=2`, marks: dashboard },
        { address: `${home}#how-it-works`, marks: home },
      ]) {
        test(`is on ${marks} at ${address}`, async ({ page }) => {
          await open(page, { path: address, text, status: 200 });
          if (hasMenu) await openMenu(page, text);
          expect(await markedAddresses(navbarLinks(page, text))).toEqual([
            marks,
          ]);
        });
      }
    }

    for (const theme of ["light", "dark"] as const) {
      test(`is a line that stands out in ${theme}`, async ({ page }) => {
        const text = languages.en;
        await open(page, { path: "/en", text, status: 200 });
        await chooseTheme(page, text, theme);
        if (hasMenu) await openMenu(page, text);

        const links = navbarLinks(page, text);
        const current = links.and(page.locator("[aria-current=page]"));
        await expect(current).toHaveText(text.navbar.home);
        const others = links.and(page.locator(":not([aria-current])"));
        await expect(others).not.toHaveCount(0);
        for (const other of await others.all()) {
          await expect(other).toHaveCSS("text-decoration-line", "none");
          await other.hover();
          await expect(other).toHaveCSS("text-decoration-line", "none");
        }

        async function expectLine() {
          await expect(current).toHaveCSS("text-decoration-line", "underline");
          await expect(current).toHaveCSS("text-decoration-thickness", "2px");
          // Colours change over a moment
          await expect(async () => {
            const { line, token, contrast } =
              await current.evaluate(coloursShown);
            expect(line, "the line's colour").toEqual(token);
            expect(contrast).toBeGreaterThanOrEqual(3);
          }).toPass({ timeout: 5000 });
        }

        await page.mouse.move(0, 0);
        await expectLine();
        const fillAtRest = await fillBehind(current);
        await current.hover();
        await expect
          .poll(() => fillBehind(current), { message: "the fill on hover" })
          .not.toEqual(fillAtRest);
        await expectLine();
      });
    }
  });
}

for (const [lang, text] of Object.entries(languages)) {
  test.describe(`the mark in ${lang}, before any script runs`, () => {
    test.use({ javaScriptEnabled: false });

    for (const path of [`/${lang}`, `/${lang}/login`, `/${lang}/dashboard`]) {
      test(`is on ${path}`, async ({ page }) => {
        await page.goto(path);
        expect(await markedAddresses(navbarLinks(page, text))).toEqual([path]);
      });
    }
  });
}

/** The colour behind a link, as red, green and blue. */
async function fillBehind(link: Locator) {
  return (await link.evaluate(coloursShown)).fill;
}

/** Runs in the page. The colours of a link's underline and of what's behind. */
function coloursShown(link: Element) {
  const canvas = new OffscreenCanvas(1, 1).getContext("2d")!;
  /** The colour that layers make, the first at the bottom. */
  function paint(layers: string[]) {
    canvas.clearRect(0, 0, 1, 1);
    for (const layer of layers) {
      canvas.fillStyle = layer;
      canvas.fillRect(0, 0, 1, 1);
    }
    return [...canvas.getImageData(0, 0, 1, 1).data].slice(0, 3);
  }
  /** WCAG's relative luminance. */
  function luminance(colour: number[]) {
    const [red, green, blue] = colour
      .map((channel) => channel / 255)
      .map((channel) =>
        channel <= 0.04045
          ? channel / 12.92
          : ((channel + 0.055) / 1.055) ** 2.4,
      );
    return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
  }

  const behind: string[] = [];
  for (let element: Element | null = link; element;) {
    behind.unshift(getComputedStyle(element).backgroundColor);
    element = element.parentElement;
  }

  const probe = document.createElement("span");
  probe.className = "text-txt-primary";
  document.body.append(probe);
  const token = getComputedStyle(probe).color;
  probe.remove();

  const fill = paint(behind);
  const line = paint([...behind, getComputedStyle(link).textDecorationColor]);
  const [darker, lighter] = [luminance(fill), luminance(line)].toSorted(
    (one, other) => one - other,
  );
  return {
    fill,
    line,
    token: paint([...behind, token]),
    contrast: (lighter + 0.05) / (darker + 0.05),
  };
}
