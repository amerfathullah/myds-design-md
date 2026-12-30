import { expect, test } from "./test";

test("/favicon.ico leads to the icon the page names", async ({
  page,
  request,
  baseURL,
}) => {
  await page.goto("/en");
  const icon = await page.locator("link[rel=icon]").getAttribute("href");

  const response = await request.get("/favicon.ico");
  expect(response.url()).toBe(new URL(icon!, baseURL).href);
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toMatch(/^image\//);
});
