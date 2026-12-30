import { open } from "./open";
import { languages } from "./pages";
import { expect, test } from "./test";

// These tests expect the sample applications the dashboard ships with. Change
// what they expect once the dashboard shows your own.

for (const [lang, text] of Object.entries(languages)) {
  const { application, dashboard, apply } = text;
  const page28 = `/${lang}/dashboard/SAMPLE-0028`;
  const entry = { path: page28, text, status: 200 };

  test.describe(`an application's page in ${lang}`, () => {
    test("opens from the dashboard's table, and leads back", async ({
      page,
    }) => {
      await open(page, { ...entry, path: `/${lang}/dashboard` });
      await page.getByRole("link", { name: "SAMPLE-0028" }).click();
      await expect(page).toHaveURL(page28);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(
        application.title.replace("{reference}", "SAMPLE-0028"),
      );
      await page.getByRole("link", { name: application.back }).click();
      await expect(page).toHaveURL(`/${lang}/dashboard`);
    });

    test("says what the application says, in its language", async ({
      page,
    }) => {
      await open(page, entry);
      const details = page.getByRole("table", { name: application.details });
      await expect(details.getByRole("row")).toHaveText([
        `${dashboard.columns.status}${dashboard.statuses.new}`,
        `${dashboard.columns.applicant}Amirah Contoh`,
        `${dashboard.columns.submitted}${lang === "en" ? "29 May 2026" : "29 Mei 2026"}`,
        `${apply.fields.activity}${apply.activities.event}`,
        `${apply.fields.place}Sabah`,
        `${apply.fields.start}${lang === "en" ? "28 June 2026" : "28 Jun 2026"}`,
        `${apply.fields.end}${lang === "en" ? "29 June 2026" : "29 Jun 2026"}`,
      ]);
    });

    test("lists what's left to do, with links to what can be done", async ({
      page,
    }) => {
      await open(page, entry);
      const { tasks } = application;
      const list = page.getByRole("list", { name: tasks.title });
      await expect(list.getByRole("listitem")).toHaveCount(3);
      await expect(list.getByRole("listitem").last()).toContainText(
        tasks.notYet,
      );
      const links = list.getByRole("link");
      await expect(links).toHaveText([tasks.details.title, tasks.terms.title]);

      await links.first().click();
      await expect(
        page.getByRole("heading", { name: application.details, exact: true }),
      ).toBeFocused();
      await links.last().click();
      await expect(page).toHaveURL(`/${lang}/terms`);
    });

    test("asks before it withdraws, then says what happened", async ({
      page,
    }) => {
      await open(page, entry);
      const { withdraw } = application;
      const action = page.getByRole("button", { name: withdraw.action });
      const dialog = page.getByRole("alertdialog", { name: withdraw.title });

      await action.click();
      await expect(dialog).toContainText("SAMPLE-0028");
      const cancel = dialog.getByRole("button", { name: withdraw.cancel });
      await expect(cancel).toBeFocused();
      await cancel.click();
      await expect(dialog).toHaveCount(0);
      await expect(action).toBeFocused();
      const message = page
        .getByRole("region", { name: /F8/ })
        .getByRole("listitem");
      await expect(message).toHaveCount(0);

      await action.click();
      await dialog.getByRole("button", { name: withdraw.confirm }).click();
      await expect(dialog).toHaveCount(0);
      await expect(message).toContainText(withdraw.done.title);
      await message.getByRole("button", { name: text.toasts.close }).click();
      await expect(message).toHaveCount(0);
    });

    test("can't be withdrawn once it's decided", async ({ page }) => {
      const path = `/${lang}/dashboard/SAMPLE-0023`;
      await open(page, { ...entry, path });
      await expect(
        page.getByRole("list", { name: application.tasks.title }),
      ).not.toContainText(application.tasks.incomplete);
      await expect(
        page.getByRole("button", { name: application.withdraw.action }),
      ).toHaveCount(0);
    });

    test("isn't found when no application has the reference", async ({
      page,
    }) => {
      const path = `/${lang}/dashboard/SAMPLE-9999`;
      await open(page, { ...entry, path, status: 404 });
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(
        text.notFound.title,
      );
    });
  });
}
