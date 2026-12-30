import { readFileSync } from "node:fs";
import { expect, test } from "./test";
import { groupNames, groups } from "@/app/[lang]/components/groups";

// The components pages

/** What the library exports that isn't a component */
const notComponents = ["utils", "hooks", "icon"];

const library = JSON.parse(
  readFileSync("node_modules/@amerfathullah/myds-react/package.json", "utf8"),
) as { exports: Record<string, unknown> };
const components = Object.keys(library.exports)
  .filter((path) => path.startsWith("./") && !path.endsWith(".json"))
  .map((path) => path.slice(2))
  .filter((name) => !notComponents.includes(name));

test("show every component in the library, once", async ({ page }) => {
  const shown: string[] = [];
  for (const group of groupNames) {
    await page.goto(`/en/components/${group}`);
    const ids = await page
      .locator("main section[id]")
      .evaluateAll((sections) => sections.map(({ id }) => id));
    // In the order the index lists them
    expect(ids).toEqual([...groups[group]]);
    shown.push(...ids);
  }
  expect(shown.toSorted()).toEqual(components.toSorted());
});

test("are linked from the index and the Footer", async ({ page }) => {
  await page.goto("/en");
  await page
    .getByRole("contentinfo")
    .getByRole("link", { name: "Components" })
    .click();
  await expect(
    page.getByRole("heading", { level: 1, name: "Components" }),
  ).toBeVisible();
  for (const group of groupNames)
    for (const component of groups[group])
      await expect(
        page.locator(`main a[href="/en/components/${group}#${component}"]`),
      ).toBeVisible();
  await page
    .getByRole("main")
    .getByRole("link", { name: "Combobox", exact: true })
    .click();
  await expect(page).toHaveURL("/en/components/overlays#combobox");
});

test("are left out of search engines", async ({ page }) => {
  for (const path of ["/en/components", "/ms/components/buttons"]) {
    await page.goto(path);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      "content",
      "noindex, nofollow",
    );
  }
});

test("have no page for a group that isn't there", async ({ page }) => {
  const response = await page.goto("/en/components/no-such-group");
  expect(response?.status()).toBe(404);
});

test("show the AnnounceBar under the Navbar", async ({ page }) => {
  await page.goto("/en/components/page");
  await page
    .locator("#announce-bar")
    .getByRole("button", { name: "Show it" })
    .click();
  const bar = page.getByText("This service is being tested.");
  await expect(bar).toBeVisible();
  // Between the Navbar and the content
  expect(
    await bar.evaluate((element) => {
      const isAfter = (other: Element | null) =>
        !!other &&
        (other.compareDocumentPosition(element) &
          Node.DOCUMENT_POSITION_FOLLOWING) >
          0;
      return [
        isAfter(document.querySelector("header")),
        isAfter(document.querySelector("main")),
      ];
    }),
  ).toEqual([true, false]);
  await page.getByRole("button", { name: "Hide it" }).click();
  await expect(bar).toBeHidden();
});

test("show the CookieBanner first, and set no cookie", async ({
  page,
  context,
}) => {
  await page.goto("/en/components/page");
  const cookies = await context.cookies();
  const show = page
    .locator("#cookie-banner")
    .getByRole("button", { name: "Show it" });
  await show.click();
  const banner = page.getByRole("region", { name: "Cookies on this site" });
  await expect(banner).toBeVisible();
  // Ahead of the skip link
  expect(
    await banner.evaluate((element) =>
      document.body.firstElementChild?.contains(element),
    ),
  ).toBe(true);
  await banner.getByRole("button", { name: "Choose" }).click();
  await expect(
    banner.getByRole("checkbox", { name: "To count visits" }),
  ).toBeFocused();
  await banner.getByRole("button", { name: "Save my choice" }).click();
  await expect(banner).toBeHidden();
  expect(await context.cookies()).toEqual(cookies);
  // People can ask for it again
  await expect(show).toBeVisible();
});

test("open the overlays and show a toast", async ({ page }) => {
  await page.goto("/ms/components/overlays");
  await page.getByRole("button", { name: "Buka dialog" }).click();
  const dialog = page.getByRole("dialog", { name: "Kongsi permohonan ini" });
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Tutup" }).click();
  await expect(dialog).toBeHidden();
  await page.getByRole("button", { name: "Tindakan" }).click();
  await expect(page.getByRole("menuitem")).toHaveCount(3);
  await page.keyboard.press("Escape");

  await page.goto("/ms/components/feedback");
  await page.locator("#toast").getByRole("button", { name: "Berjaya" }).click();
  await expect(
    page.getByRole("region", { name: /Pemberitahuan/ }).getByText("Berjaya"),
  ).toBeVisible();
});
