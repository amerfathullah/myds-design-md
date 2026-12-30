import type { Page } from "@playwright/test";
import type { Dictionary } from "@/dictionaries";
import { open } from "./open";
import { languages } from "./pages";
import { expect, test } from "./test";

/** The login page's controls, found by the words of its language. */
function controls(page: Page, { login }: Dictionary) {
  const main = page.getByRole("main");
  return {
    email: main.getByLabel(login.email.label, { exact: true }),
    password: main.getByLabel(login.password.label, { exact: true }),
    submit: main.getByRole("button", { name: login.action }),
  };
}

const madeUpPassword = "made-up-password";

/** Fills in the login form with nothing wrong, and sends it. */
async function fillIn(page: Page, text: Dictionary) {
  const { email, password, submit } = controls(page, text);
  await email.fill("aminah@example.com");
  await password.fill(madeUpPassword);
  await submit.click();
}

for (const [lang, text] of Object.entries(languages)) {
  const { email: emailText, password: passwordText } = text.login;
  const entry = { path: `/${lang}/login`, text, status: 200 };

  test.describe(`the login page in ${lang}`, () => {
    test("has fields that password managers recognise", async ({ page }) => {
      await open(page, entry);
      const { email, password } = controls(page, text);

      await expect(email).toHaveAttribute("type", "email");
      await expect(email).toHaveAttribute("autocomplete", "username");
      await expect(password).toHaveAttribute("type", "password");
      await expect(password).toHaveAttribute(
        "autocomplete",
        "current-password",
      );
    });

    test("says which fields are empty, and moves to the first", async ({
      page,
    }) => {
      await open(page, entry);
      const { email, password, submit } = controls(page, text);
      await expect(email).not.toHaveAttribute("aria-invalid", "true");

      await submit.click();
      await expect(email).toHaveAccessibleDescription(emailText.errors.missing);
      await expect(email).toHaveAttribute("aria-invalid", "true");
      await expect(password).toHaveAccessibleDescription(
        passwordText.errors.missing,
      );
      await expect(password).toHaveAttribute("aria-invalid", "true");
      for (const { missing } of [emailText.errors, passwordText.errors])
        await expect(page.getByText(missing, { exact: true })).toBeVisible();
      await expect(email).toBeFocused();
      await expect(page).toHaveURL(entry.path);
    });

    test("says when the email is malformed, and keeps what was typed", async ({
      page,
    }) => {
      await open(page, entry);
      const { email, password, submit } = controls(page, text);

      await email.fill("aminah@");
      await password.fill(madeUpPassword);
      await submit.click();
      await expect(email).toHaveAccessibleDescription(
        emailText.errors.malformed,
      );
      await expect(email).toHaveValue("aminah@");
      await expect(email).toBeFocused();
      await expect(password).not.toHaveAttribute("aria-invalid", "true");
    });

    test("moves to the password when only that is empty", async ({ page }) => {
      await open(page, entry);
      const { email, password, submit } = controls(page, text);

      // Leaves an error to put right first
      await submit.click();
      await expect(email).toBeFocused();
      await email.fill("aminah@example.com");
      await submit.click();
      await expect(password).toBeFocused();
      await expect(password).toHaveAccessibleDescription(
        passwordText.errors.missing,
      );
      await expect(email).toHaveValue("aminah@example.com");
      await expect(email).not.toHaveAttribute("aria-invalid", "true");
      await expect(email).toHaveAccessibleDescription("");
    });

    test("leads to the dashboard once it's filled in", async ({ page }) => {
      await open(page, entry);
      await fillIn(page, text);

      await expect(page).toHaveURL(`/${lang}/dashboard`);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(
        text.dashboard.title,
      );
    });

    for (const width of [320, 375, 768, 1280]) {
      test(`is where signing out leads, at ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 700 });
        await open(page, { ...entry, path: `/${lang}/dashboard` });

        const signOut = page.getByRole("button", {
          name: text.dashboard.signOut,
        });
        await expect(signOut).toBeInViewport({ ratio: 1 });
        await signOut.click();
        await expect(page).toHaveURL(entry.path);
        await expect(controls(page, text).email).toBeVisible();
      });
    }

    test.describe("with JavaScript off", () => {
      test.use({ javaScriptEnabled: false });

      test("shows errors, and moves to the first", async ({ page }) => {
        await page.goto(entry.path);
        const { email, password, submit } = controls(page, text);

        await password.fill(madeUpPassword);
        await submit.click();
        await expect(email).toHaveAccessibleDescription(
          emailText.errors.missing,
        );
        await expect(email).toBeFocused();

        await email.fill("aminah@");
        await submit.click();
        await expect(email).toHaveAccessibleDescription(
          emailText.errors.malformed,
        );
        await expect(email).toHaveValue("aminah@");
        await expect(password).toHaveAccessibleDescription(
          passwordText.errors.missing,
        );

        await email.fill("aminah@example.com");
        await submit.click();
        await expect(password).toBeFocused();
      });

      test("moves to the first error after the skip link too", async ({
        page,
      }) => {
        await page.goto(entry.path);
        await page.keyboard.press("Tab");
        // Leaves `#main` in the address, which would take the focus instead
        await page.keyboard.press("Enter");
        await expect(page).toHaveURL(`${entry.path}#main`);

        const { email, submit } = controls(page, text);
        await submit.click();
        await expect(email).toHaveAttribute("aria-invalid", "true");
        await expect(email).toBeFocused();
      });

      test("leads to the dashboard, and signs out", async ({ page }) => {
        await page.goto(entry.path);
        await fillIn(page, text);
        await expect(page).toHaveURL(`/${lang}/dashboard`);

        await page
          .getByRole("button", { name: text.dashboard.signOut })
          .click();
        await expect(page).toHaveURL(entry.path);
      });

      test("never puts the password in an address", async ({ page }) => {
        const addresses: string[] = [];
        page.on("request", (request) => addresses.push(request.url()));

        await page.goto(entry.path);
        const { email, password, submit } = controls(page, text);
        await password.fill(madeUpPassword);
        await submit.click();
        await expect(email).toHaveAttribute("aria-invalid", "true");
        await fillIn(page, text);
        await expect(page).toHaveURL(`/${lang}/dashboard`);

        const sent = addresses.filter((each) => each.includes(madeUpPassword));
        expect(sent, "addresses with the password").toEqual([]);
      });
    });
  });
}
