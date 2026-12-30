import type { Page } from "@playwright/test";
import type { Dictionary } from "@/dictionaries";
import { open } from "./open";
import { languages } from "./pages";
import { expect, test } from "./test";

// These tests expect the sample applications the dashboard ships with. Change
// what they expect once the dashboard shows your own.

function table(page: Page, text: Dictionary) {
  return page.getByRole("table", {
    name: text.dashboard.applications,
    exact: true,
  });
}

/** The references of the applications the table shows. */
function references(page: Page, text: Dictionary) {
  return table(page, text).getByRole("gridcell", { name: /^SAMPLE-/ });
}

/** What the page says it shows, on the first page. */
function found(text: Dictionary, shows: { matches: number; pages: number }) {
  return text.dashboard.found
    .replace("{matches}", String(shows.matches))
    .replace("{page}", "1")
    .replace("{pages}", String(shows.pages));
}

function pagination(page: Page, text: Dictionary) {
  return page.getByRole("navigation", { name: text.dashboard.pagination.name });
}

function tab(page: Page, name: string) {
  return page.getByRole("tab", { name, exact: true });
}

for (const [lang, text] of Object.entries(languages)) {
  const { dashboard } = text;
  const entry = { path: `/${lang}/dashboard`, text, status: 200 };

  test.describe(`the dashboard in ${lang}`, () => {
    test("shows how many applications have each status", async ({ page }) => {
      await open(page, entry);

      const totals = page
        .getByRole("region", { name: dashboard.totals })
        .getByRole("listitem");
      await expect(totals).toHaveText([
        `${dashboard.all}28`,
        `${dashboard.statuses.new}12`,
        `${dashboard.statuses["in-review"]}7`,
        `${dashboard.statuses.approved}6`,
        `${dashboard.statuses.rejected}3`,
        `${dashboard.statuses.withdrawn}0`,
      ]);
    });

    test("lists applications, with dates and statuses in its language", async ({
      page,
    }) => {
      await open(page, entry);

      await expect(table(page, text).getByRole("columnheader")).toHaveText([
        dashboard.columns.reference,
        dashboard.columns.applicant,
        dashboard.columns.submitted,
        dashboard.columns.status,
      ]);
      await expect(references(page, text)).toHaveCount(10);
      const second = table(page, text).getByRole("row").nth(2);
      await expect(second.getByRole("gridcell")).toHaveText([
        "SAMPLE-0027",
        "Wei Ming Contoh",
        lang === "en" ? "28 May 2026" : "28 Mei 2026",
        dashboard.statuses["in-review"],
      ]);
    });

    test("filters by status, and keeps the filter in the address", async ({
      page,
    }) => {
      await open(page, entry);
      await expect(tab(page, dashboard.all)).toHaveAttribute(
        "aria-selected",
        "true",
      );

      await tab(page, dashboard.statuses.rejected).click();
      await expect(page).toHaveURL(`${entry.path}?status=rejected`);
      const rejected = ["SAMPLE-0018", "SAMPLE-0007", "SAMPLE-0002"];
      await expect(references(page, text)).toHaveText(rejected);

      await page.reload();
      await expect(references(page, text)).toHaveText(rejected);
      await expect(tab(page, dashboard.statuses.rejected)).toHaveAttribute(
        "aria-selected",
        "true",
      );

      await page.goBack();
      await expect(page).toHaveURL(entry.path);
      await expect(references(page, text)).toHaveCount(10);
      await expect(tab(page, dashboard.all)).toHaveAttribute(
        "aria-selected",
        "true",
      );

      await page.goForward();
      await expect(references(page, text)).toHaveText(rejected);

      await tab(page, dashboard.all).click();
      await expect(page).toHaveURL(entry.path);
      await expect(references(page, text)).toHaveCount(10);
    });

    test("filters from the keyboard, once a tab is chosen", async ({
      page,
    }) => {
      await open(page, entry);
      await tab(page, dashboard.all).focus();
      await page.keyboard.press("ArrowRight");
      const next = tab(page, dashboard.statuses.new);
      await expect(next).toBeFocused();
      await expect(next).toHaveAttribute("aria-selected", "false");

      await page.keyboard.press("Enter");
      await expect(page).toHaveURL(`${entry.path}?status=new`);
      await expect(next).toHaveAttribute("aria-selected", "true");
      await expect(next).toBeFocused();
    });

    test("goes through the pages, and keeps the page in the address", async ({
      page,
    }) => {
      await open(page, entry);
      const pages = pagination(page, text);
      const current = pages.locator("[aria-current=page]");
      const next = pages.getByRole("button", {
        name: dashboard.pagination.next,
      });
      await expect(references(page, text).first()).toHaveText("SAMPLE-0028");
      await expect(current).toHaveText("1");

      await next.click();
      await expect(page).toHaveURL(`${entry.path}?page=2`);
      await expect(references(page, text).first()).toHaveText("SAMPLE-0018");
      await expect(current).toHaveText("2");

      await pages
        .getByRole("button", {
          name: dashboard.pagination.page.replace("{page}", "3"),
        })
        .click();
      await expect(page).toHaveURL(`${entry.path}?page=3`);
      await expect(references(page, text)).toHaveCount(8);
      await expect(next).toBeDisabled();

      await page.reload();
      await expect(references(page, text).last()).toHaveText("SAMPLE-0001");
      await expect(current).toHaveText("3");

      await page.goBack();
      await expect(page).toHaveURL(`${entry.path}?page=2`);
      await expect(references(page, text).first()).toHaveText("SAMPLE-0018");
      await expect(current).toHaveText("2");
    });

    test("pages through what a filter leaves, from its first page", async ({
      page,
    }) => {
      await open(page, { ...entry, path: `${entry.path}?page=2` });

      await tab(page, dashboard.statuses.new).click();
      await expect(page).toHaveURL(`${entry.path}?status=new`);
      await expect(references(page, text)).toHaveCount(10);

      await pagination(page, text)
        .getByRole("button", { name: dashboard.pagination.next })
        .click();
      await expect(page).toHaveURL(`${entry.path}?status=new&page=2`);
      await expect(references(page, text)).toHaveText([
        "SAMPLE-0011",
        "SAMPLE-0009",
      ]);
    });

    test("says so when no application matches", async ({ page }) => {
      await open(page, entry);
      const message = table(page, text).getByText(dashboard.noMatches);
      await expect(message).toHaveCount(0);

      await tab(page, dashboard.statuses.withdrawn).click();
      await expect(message).toBeVisible();
      await expect(references(page, text)).toHaveCount(0);
      await expect(pagination(page, text)).toHaveCount(0);
    });

    test("tells screen readers what a new filter or page shows", async ({
      page,
    }) => {
      const status = page.getByRole("status");
      await open(page, entry);
      await expect(status).toHaveText(found(text, { matches: 28, pages: 3 }));

      await tab(page, dashboard.statuses.withdrawn).click();
      await expect(status).toHaveText(found(text, { matches: 0, pages: 1 }));
    });

    test("keeps the filter and page when the language changes", async ({
      page,
    }) => {
      const other = lang === "en" ? languages.ms : languages.en;
      const query = "?status=new&page=2";
      await open(page, { ...entry, path: entry.path + query });

      await page.getByRole("link", { name: other.language.name }).click();
      await expect(page).toHaveURL(
        `/${lang === "en" ? "ms" : "en"}/dashboard${query}`,
      );
      await expect(references(page, other)).toHaveText([
        "SAMPLE-0011",
        "SAMPLE-0009",
      ]);
      await expect(tab(page, other.dashboard.statuses.new)).toHaveAttribute(
        "aria-selected",
        "true",
      );
    });

    test("warns that the data is a sample and the page is open to anyone", async ({
      page,
    }) => {
      await open(page, entry);
      const main = page.getByRole("main");
      await expect(main.getByText(dashboard.notice.title)).toBeVisible();
      await expect(main.getByText(dashboard.notice.text)).toBeVisible();
    });

    test("has links of its own in the Navbar", async ({ page }) => {
      await open(page, entry);
      const links = page
        .getByRole("banner")
        .getByRole("navigation", { name: text.navbar.navigation })
        .getByRole("link");
      await expect(links).toHaveText([dashboard.title, text.navbar.home]);

      await links.last().click();
      await expect(page).toHaveURL(`/${lang}`);
      await expect(links).toHaveText([
        text.navbar.home,
        text.home.howItWorks.title,
        text.login.title,
      ]);
    });
  });
}

test.describe("an address the dashboard can't follow", () => {
  const { en } = languages;
  const all = {
    tab: en.dashboard.all,
    first: "SAMPLE-0028",
    matches: 28,
    pages: 3,
  };
  const approved = {
    tab: en.dashboard.statuses.approved,
    first: "SAMPLE-0023",
    matches: 6,
    pages: 1,
  };

  for (const { query, shows } of [
    { query: "?status=", shows: all },
    { query: "?status=no-such-status", shows: all },
    { query: "?status=no-such-status&page=2", shows: all },
    { query: "?status=new&status=approved", shows: all },
    { query: "?page=", shows: all },
    { query: "?page=0", shows: all },
    { query: "?page=-1", shows: all },
    { query: "?page=1.5", shows: all },
    { query: "?page=two", shows: all },
    { query: "?page=2&page=3", shows: all },
    // Past the last page
    { query: "?page=4", shows: all },
    { query: "?page=99999999999999999999999", shows: all },
    // A filter it can follow stays
    { query: "?status=approved&page=2", shows: approved },
  ]) {
    test(`${query} shows the first page`, async ({ page }) => {
      await open(page, {
        path: `/en/dashboard${query}`,
        text: en,
        status: 200,
      });

      await expect(tab(page, shows.tab)).toHaveAttribute(
        "aria-selected",
        "true",
      );
      await expect(references(page, en).first()).toHaveText(shows.first);
      await expect(page.getByRole("status")).toHaveText(found(en, shows));
    });
  }
});
