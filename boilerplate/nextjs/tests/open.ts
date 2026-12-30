import type { Page } from "@playwright/test";
import type { Dictionary } from "@/dictionaries";
import { expect } from "./test";

export type Entry = { path: string; text: Dictionary; status: number };

/** Opens a page, finds its Masthead and waits until its scripts have run. */
export async function open(page: Page, { path, text, status }: Entry) {
  const response = await page.goto(path);
  expect(response?.status(), "the status it returns").toBe(status);
  await waitForScripts(page, text);
}

/** Lists the pages the browser loads in full from now on, as they come. */
export function recordFullLoads(page: Page) {
  const addresses: string[] = [];
  page.on("request", (request) => {
    if (request.resourceType() === "document") addresses.push(request.url());
  });
  return addresses;
}

/** Waits until React has taken over the page, so that its controls work. */
export async function waitForScripts(page: Page, text: Dictionary) {
  // The Masthead becomes a region, named by its title, only then
  const masthead = page.getByRole("region", { name: text.masthead.title });
  await expect(masthead).toBeVisible();
}
