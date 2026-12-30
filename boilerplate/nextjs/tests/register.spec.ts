import type { Page } from "@playwright/test";
import type { Dictionary } from "@/dictionaries";
import { open } from "./open";
import { languages } from "./pages";
import { expect, test } from "./test";

/** The registration page's controls, found by the words of its language. */
function controls(page: Page, { login, register }: Dictionary) {
  const main = page.getByRole("main");
  return {
    name: main.getByLabel(register.name.label, { exact: true }),
    email: main.getByLabel(login.email.label, { exact: true }),
    password: main.getByLabel(register.password.label, { exact: true }),
    terms: main.getByRole("checkbox", { name: register.terms.label }),
    submit: main.getByRole("button", { name: register.action, exact: true }),
    code: main.getByLabel(register.code.label, { exact: true }),
    confirm: main.getByRole("button", { name: register.code.action }),
    heading: main.getByRole("heading", { level: 1 }),
    /** The error, when focus is on its field already. Empty otherwise. */
    announcement: main.getByRole("alert"),
  };
}

const madeUpPassword = "made-up-password";

/** Fills in the first screen with nothing wrong, and sends it. */
async function fillIn(page: Page, text: Dictionary) {
  const { name, email, password, terms, submit } = controls(page, text);
  await name.fill("Aminah Contoh");
  await email.fill("aminah@example.com");
  await password.fill(madeUpPassword);
  await terms.check();
  await submit.click();
}

for (const [lang, text] of Object.entries(languages)) {
  const { register } = text;
  const entry = { path: `/${lang}/register`, text, status: 200 };

  test.describe(`the registration page in ${lang}`, () => {
    test("has fields that browsers and password managers recognise", async ({
      page,
    }) => {
      await open(page, entry);
      const { name, email, password } = controls(page, text);
      await expect(name).toHaveAttribute("autocomplete", "name");
      await expect(email).toHaveAttribute("autocomplete", "username");
      await expect(password).toHaveAttribute("autocomplete", "new-password");
      await expect(password).toHaveAccessibleDescription(
        register.password.hint,
      );
    });

    test("shows and hides the password, with a button in its language", async ({
      page,
    }) => {
      await open(page, entry);
      const { password } = controls(page, text);
      await page.getByRole("button", { name: register.password.show }).click();
      await expect(password).toHaveAttribute("type", "text");
      await page.getByRole("button", { name: register.password.hide }).click();
      await expect(password).toHaveAttribute("type", "password");
    });

    test("says what's wrong with every field, and moves to the first", async ({
      page,
    }) => {
      await open(page, entry);
      const { name, email, password, terms, submit, announcement } = controls(
        page,
        text,
      );
      await submit.click();
      await expect(name).toBeFocused();
      await expect(name).toHaveAccessibleDescription(
        register.name.errors.missing,
      );
      await expect(email).toHaveAccessibleDescription(
        text.login.email.errors.missing,
      );
      await expect(password).toHaveAccessibleDescription(
        `${register.password.errors.missing} ${register.password.hint}`,
      );
      await expect(terms).toHaveAccessibleDescription(
        register.terms.errors.missing,
      );
      await expect(announcement).toBeEmpty();

      // Sent from the field itself, there's nowhere to move
      await name.press("Enter");
      await expect(announcement).toHaveText(register.name.errors.missing);
    });

    test("keeps what was filled in, but not the password", async ({ page }) => {
      await open(page, entry);
      const { name, email, password, terms, submit } = controls(page, text);
      await name.fill("Aminah Contoh");
      await email.fill("aminah@example.com");
      await password.fill("too short");
      await terms.check();
      await submit.click();

      await expect(password).toBeFocused();
      await expect(password).toHaveAccessibleDescription(
        `${register.password.errors.short} ${register.password.hint}`,
      );
      await expect(password).toBeEmpty();
      await expect(name).toHaveValue("Aminah Contoh");
      await expect(email).toHaveValue("aminah@example.com");
      await expect(terms).toBeChecked();
    });

    test("moves to the terms when only they are left", async ({ page }) => {
      await open(page, entry);
      const { name, email, password, terms, submit } = controls(page, text);
      await name.fill("Aminah Contoh");
      await email.fill("aminah@example.com");
      await password.fill(madeUpPassword);
      await submit.click();
      await expect(terms).toBeFocused();
      await expect(terms).toHaveAttribute("aria-invalid", "true");
    });

    test("opens the terms in a new tab, and doesn't tick the box", async ({
      page,
    }) => {
      await open(page, entry);
      const opened = page.waitForEvent("popup");
      await page.getByRole("link", { name: register.terms.link }).click();
      await expect(await opened).toHaveURL(`/${lang}/terms`);
      await expect(controls(page, text).terms).not.toBeChecked();
    });

    test("asks for the code, then leads to the login page", async ({
      page,
    }) => {
      await open(page, entry);
      await fillIn(page, text);

      const { heading, code, confirm } = controls(page, text);
      await expect(heading).toHaveText(register.code.title);
      await expect(heading).toBeFocused();
      await expect(page.getByRole("main")).toContainText("aminah@example.com");
      await expect(page.getByText(register.code.notice.title)).toBeVisible();
      await expect(code).toHaveAttribute("autocomplete", "one-time-code");

      await confirm.click();
      await expect(code).toHaveAccessibleDescription(
        register.code.errors.missing,
      );
      await expect(code).toBeFocused();

      await code.fill("123");
      await code.press("Enter");
      await expect(controls(page, text).announcement).toHaveText(
        register.code.errors.malformed,
      );
      await expect(code).toHaveValue("123");

      await code.fill("123456");
      await code.press("Enter");
      await expect(page).toHaveURL(`/${lang}/login`);
    });

    test("goes back to use another email address", async ({ page }) => {
      await open(page, entry);
      await fillIn(page, text);
      await page
        .getByRole("button", { name: register.code.changeEmail })
        .click();

      const { heading, name, email, password, terms } = controls(page, text);
      await expect(heading).toHaveText(register.title);
      await expect(heading).toBeFocused();
      await expect(name).toHaveValue("Aminah Contoh");
      await expect(email).toHaveValue("aminah@example.com");
      await expect(password).toBeEmpty();
      await expect(terms).toBeChecked();
    });

    test("is linked with the login page, both ways", async ({ page }) => {
      await open(page, entry);
      const main = page.getByRole("main");
      await main.getByRole("link", { name: register.signIn }).click();
      await expect(page).toHaveURL(`/${lang}/login`);
      await main.getByRole("link", { name: text.login.register }).click();
      await expect(page).toHaveURL(entry.path);
    });

    for (const width of [320, 1280]) {
      test(`fits the code on a screen ${width}px wide`, async ({ page }) => {
        await page.setViewportSize({ width, height: 700 });
        await open(page, entry);
        await fillIn(page, text);
        await expect(controls(page, text).code).toBeVisible();
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        );
        expect(overflow).toBeLessThanOrEqual(0);
      });
    }

    test.describe("with JavaScript off", () => {
      test.use({ javaScriptEnabled: false });

      test("shows errors, and moves to the first", async ({ page }) => {
        await page.goto(entry.path);
        const { name, email, submit } = controls(page, text);
        await name.fill("Aminah Contoh");
        await submit.click();
        await expect(email).toHaveAccessibleDescription(
          text.login.email.errors.missing,
        );
        await expect(email).toBeFocused();
        await expect(name).toHaveValue("Aminah Contoh");
      });
    });
  });
}
