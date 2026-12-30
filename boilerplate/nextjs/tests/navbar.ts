import type { Locator, Page } from "@playwright/test";
import type { Dictionary } from "@/dictionaries";
import { expect } from "./test";

/** The links of the Navbar's menu, in the bar or in the open mobile menu. */
export function navbarLinks(page: Page, text: Dictionary) {
  return page
    .getByRole("navigation", { name: text.navbar.navigation })
    .getByRole("link");
}

/** Opens the mobile menu, on a screen that has one. */
export async function openMenu(page: Page, text: Dictionary) {
  await page.getByRole("button", { name: text.navbar.menu }).click();
  await expect(navbarLinks(page, text).first()).toBeFocused();
}

/** The addresses of the links marked as the page the visitor is on. */
export function markedAddresses(links: Locator) {
  return links.evaluateAll((all) =>
    all
      .filter((link) => link.ariaCurrent === "page")
      .map((link) => link.getAttribute("href")),
  );
}

/**
 * Checks that the Navbar marks its link to the page at `path`, and no other. A
 * page it doesn't link to, such as the not-found page, has no mark.
 */
export async function expectMarkOnlyOn(links: Locator, path: string) {
  await expect(links.first()).toBeVisible();
  const addresses = await links.evaluateAll((all) =>
    all.map((link) => link.getAttribute("href")),
  );
  expect(await markedAddresses(links), "the links marked as current").toEqual(
    addresses.filter((address) => address === path),
  );
}
