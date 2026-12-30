import type { Page } from "@playwright/test";
import type { Dictionary } from "@/dictionaries";
import { open } from "./open";
import { languages } from "./pages";
import { expect, test } from "./test";

type Text = Dictionary["apply"];

/** The form's controls, found by the words of its language. */
function controls(page: Page, text: Text) {
  const main = page.getByRole("main");
  const field = (name: keyof Text["fields"]) =>
    main.getByLabel(text.fields[name], { exact: true });
  const button = (name: string) =>
    main.getByRole("button", { name, exact: true });
  return {
    field,
    heading: main.getByRole("heading", { level: 2 }),
    kind: (kind: keyof Text["kinds"]) =>
      main.getByRole("radio", { name: text.kinds[kind].label }),
    activity: main.getByRole("combobox", { name: text.fields.activity }),
    place: field("place"),
    next: button(text.next),
    back: button(text.back),
    send: button(text.send),
    choose: button(text.files.choose),
    /** The error, when focus is on its field already. Empty otherwise. */
    announcement: main.getByRole("alert").last(),
  };
}

/** A day in the future, as `2026-12-31` */
function inDays(days: number) {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);
}

async function fillApplicant(page: Page, text: Text) {
  const { field, kind, next } = controls(page, text);
  await field("name").fill("Aminah Contoh");
  await field("email").fill("aminah@example.com");
  await kind("self").check();
  await next.click();
}

async function fillActivity(page: Page, text: Text) {
  const { field, activity, place, next } = controls(page, text);
  await activity.click();
  await page.getByRole("option", { name: text.activities.market }).click();
  await place.click();
  await expect(
    page.getByRole("dialog", { name: text.fields.place }),
  ).toBeVisible();
  await page.getByPlaceholder(text.menus.search).fill("sela");
  await page.keyboard.press("Enter");
  await field("start").fill(inDays(20));
  await field("end").fill(inDays(21));
  await field("description").fill("Gerai makanan contoh");
  await next.click();
}

/** Picks a plan, made up here, as someone does in the system's file picker. */
async function choosePlan(page: Page, text: Text, name: string, bytes = 100) {
  const picker = page.waitForEvent("filechooser");
  await controls(page, text).choose.click();
  await (
    await picker
  ).setFiles({
    name,
    mimeType: "application/octet-stream",
    buffer: Buffer.alloc(bytes),
  });
}

for (const [lang, { apply: text, ...dictionary }] of Object.entries(
  languages,
)) {
  const entry = {
    path: `/${lang}/apply`,
    text: { ...dictionary, apply: text },
    status: 200,
  };

  test.describe(`the application form in ${lang}`, () => {
    test("says what's wrong in a step, and stays on it", async ({ page }) => {
      await open(page, entry);
      const { field, kind, next, heading, announcement } = controls(page, text);
      await next.click();
      await expect(field("name")).toBeFocused();
      await expect(field("name")).toHaveAccessibleDescription(
        text.errors.name.missing,
      );
      await expect(page.getByRole("radiogroup")).toHaveAccessibleDescription(
        text.errors.kind.missing,
      );
      await expect(heading).toHaveText(text.steps.applicant);

      // Sent from the field itself, there's nowhere to move
      await field("name").press("Enter");
      await expect(announcement).toHaveText(text.errors.name.missing);

      await field("name").fill("Aminah Contoh");
      await field("email").fill("aminah@example.com");
      await next.click();
      await expect(kind("self")).toBeFocused();
    });

    test("asks for the organisation only when the permit is for one", async ({
      page,
    }) => {
      await open(page, entry);
      const { field, kind, next } = controls(page, text);
      await field("name").fill("Aminah Contoh");
      await field("email").fill("aminah@example.com");
      await expect(field("organisation")).toHaveCount(0);
      await kind("organisation").check();
      await next.click();
      await expect(field("organisation")).toBeFocused();
      await expect(field("organisation")).toHaveAccessibleDescription(
        text.errors.organisation.missing,
      );
      await kind("self").check();
      await expect(field("organisation")).toHaveCount(0);
    });

    test("checks the menus, the dates and the length", async ({ page }) => {
      await open(page, entry);
      await fillApplicant(page, text);
      const { field, activity, place, next, heading } = controls(page, text);
      await expect(heading).toHaveText(text.steps.activity);
      await expect(heading).toBeFocused();

      await next.click();
      await expect(activity).toBeFocused();
      await expect(activity).toHaveAccessibleDescription(
        text.errors.activity.missing,
      );
      await expect(place).toHaveAccessibleDescription(
        text.errors.place.missing,
      );

      await field("start").fill("2020-01-01");
      await field("end").fill("2019-01-01");
      await field("description").fill("a".repeat(203));
      await expect(
        page
          .getByText(text.count.over.replace("{count}", "3"), { exact: true })
          .first(),
      ).toBeVisible();
      await next.click();
      await expect(field("start")).toHaveAccessibleDescription(
        text.errors.start.past,
      );
      await expect(field("end")).toHaveAccessibleDescription(
        text.errors.end.early,
      );
      await expect(field("description")).toHaveAccessibleDescription(
        new RegExp(text.errors.description.long),
      );
    });

    test("takes only a plan of the right type and size", async ({ page }) => {
      await open(page, entry);
      await fillApplicant(page, text);
      await fillActivity(page, text);
      const { choose, next } = controls(page, text);

      await next.click();
      await expect(choose).toBeFocused();
      await expect(choose).toHaveAccessibleDescription(
        new RegExp(text.errors.plan.missing),
      );
      await choosePlan(page, text, "plan.exe");
      await expect(page.getByText(text.errors.plan.type)).toBeVisible();
      await choosePlan(page, text, "plan.pdf", 4 * 1024 * 1024 + 1);
      await expect(page.getByText(text.errors.plan.size)).toBeVisible();

      await choosePlan(page, text, "plan.pdf");
      await expect(page.getByText(text.errors.plan.size)).toHaveCount(0);
      const remove = page.getByRole("button", {
        name: new RegExp(text.files.remove),
      });
      await expect(remove).toHaveAccessibleName(/plan\.pdf/);
      await remove.click();
      await next.click();
      await expect(page.getByText(text.errors.plan.missing)).toBeVisible();
    });

    test("keeps the answers between steps, shows them, and sends them", async ({
      page,
    }) => {
      await open(page, entry);
      await fillApplicant(page, text);
      await fillActivity(page, text);
      // Near the most the server takes
      await choosePlan(page, text, "plan.pdf", 4 * 1024 * 1024);
      const { next, back, send, field, heading } = controls(page, text);
      await next.click();

      await expect(heading).toHaveText(text.steps.review);
      await expect(heading).toBeFocused();
      const answers = page.getByRole("table");
      await expect(answers.nth(0)).toContainText("aminah@example.com");
      await expect(answers.nth(0)).toContainText(text.kinds.self.label);
      await expect(answers.nth(0)).not.toContainText(text.fields.organisation);
      await expect(answers.nth(1)).toContainText(text.activities.market);
      await expect(answers.nth(1)).toContainText("Selangor");
      await expect(answers.nth(2)).toContainText("plan.pdf");
      await expect(answers.nth(2)).toContainText(text.notGiven);

      // Back to the first step, from its own "Change"
      await page.getByRole("button", { name: text.change }).first().click();
      await expect(field("name")).toHaveValue("Aminah Contoh");
      await field("name").fill("Aminah binti Contoh");
      await next.click();
      await expect(field("description")).toHaveValue("Gerai makanan contoh");
      await back.click();
      await next.click();
      await next.click();
      await expect(page.getByText("plan.pdf")).toBeVisible();
      await next.click();
      await expect(answers.nth(0)).toContainText("Aminah binti Contoh");

      await send.click();
      const title = page.getByRole("heading", { level: 1 });
      await expect(title).toHaveText(text.sent.title);
      await expect(title).toBeFocused();
      await expect(page.getByText("SAMPLE-0000")).toBeVisible();
      await expect(page.getByText(text.sent.notice.title)).toBeVisible();
      await page.getByRole("link", { name: text.sent.dashboard }).click();
      await expect(page).toHaveURL(`/${lang}/dashboard`);
    });

    test("goes back from the list of steps", async ({ page }) => {
      await open(page, entry);
      await fillApplicant(page, text);
      const { field, heading } = controls(page, text);
      await page
        .getByRole("list", { name: text.steps.name })
        .getByRole("button", { name: text.steps.applicant })
        .click();
      await expect(heading).toBeFocused();
      await expect(field("name")).toHaveValue("Aminah Contoh");
    });

    test("checks the answers on the server too", async ({ page }) => {
      await open(page, entry);
      await fillApplicant(page, text);
      await fillActivity(page, text);
      await choosePlan(page, text, "plan.pdf");
      const { next, send, field } = controls(page, text);
      await next.click();
      // As a browser that skips the checks could send it
      await page.route(`**${entry.path}`, async (route) => {
        const body = route.request().postDataBuffer()!.toString("latin1");
        const postData = body.replace(
          "aminah@example.com",
          "aminah(example.com",
        );
        await route.continue({ postData: Buffer.from(postData, "latin1") });
      });
      await send.click();
      await expect(field("email")).toBeFocused();
      await expect(field("email")).toHaveAccessibleDescription(
        `${text.errors.email.malformed} ${text.hints.email}`,
      );
    });

    test("fits a phone at every step", async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 700 });
      await open(page, entry);
      async function expectFit() {
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        );
        expect(overflow).toBeLessThanOrEqual(0);
      }
      const { next, send } = controls(page, text);
      await next.click();
      await expectFit();
      await fillApplicant(page, text);
      await expectFit();
      await fillActivity(page, text);
      await choosePlan(page, text, `${"long-name-".repeat(12)}.pdf`);
      await expectFit();
      await next.click();
      await expect(send).toBeVisible();
      await expectFit();
      await send.click();
      await expect(page.getByText("SAMPLE-0000")).toBeVisible();
      await expectFit();
    });
  });
}
