import { controls, fillIn, madeUpPassword } from "./login-form";
import { open, waitForScripts } from "./open";
import { languages } from "./pages";
import { expect, test } from "./test";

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
      const { email, password, submit, announcement } = controls(page, text);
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
      // Moving there says the error, so announcing it too would say it twice
      await expect(announcement).toBeEmpty();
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

    test("announces the error when sent with Enter from its field", async ({
      page,
    }) => {
      await open(page, entry);
      const { email, password, announcement } = controls(page, text);
      // There before it has anything to say, or it may not be announced
      await expect(announcement).toBeEmpty();

      await email.press("Enter");
      // Only the first error, though both fields have one
      await expect(announcement).toHaveText(emailText.errors.missing);
      await expect(email).toBeFocused();
      await expect(email).toHaveAccessibleDescription(emailText.errors.missing);
      await expect(email).toHaveAttribute("aria-invalid", "true");
      await expect(password).toHaveAccessibleDescription(
        passwordText.errors.missing,
      );
      await expect(password).toHaveAttribute("aria-invalid", "true");
    });

    test("announces a malformed email, then a missing password", async ({
      page,
    }) => {
      await open(page, entry);
      const { email, password, announcement } = controls(page, text);

      await email.fill("aminah@");
      await email.press("Enter");
      await expect(announcement).toHaveText(emailText.errors.malformed);
      await expect(email).toHaveAccessibleDescription(
        emailText.errors.malformed,
      );
      await expect(email).toBeFocused();

      // The error is in another field now, so it moves there instead
      await email.fill("aminah@example.com");
      await email.press("Enter");
      await expect(password).toBeFocused();
      await expect(password).toHaveAccessibleDescription(
        passwordText.errors.missing,
      );
      await expect(announcement).toBeEmpty();

      await password.press("Enter");
      await expect(announcement).toHaveText(passwordText.errors.missing);
      await expect(password).toBeFocused();
      await expect(password).toHaveAttribute("aria-invalid", "true");
      await expect(email).not.toHaveAttribute("aria-invalid", "true");
    });

    test("announces the same error again when sent again", async ({ page }) => {
      await open(page, entry);
      const { email, announcement } = controls(page, text);
      await email.press("Enter");
      await expect(announcement).toHaveText(emailText.errors.missing);

      // Holds the answer back, to see the page while it waits
      const answer = Promise.withResolvers<void>();
      await page.route(`**${entry.path}`, async (route) => {
        await answer.promise;
        await route.continue();
      });
      await email.press("Enter");
      // Empty meanwhile, or the same words would be no change to announce
      await expect(announcement).toBeEmpty();
      answer.resolve();
      await expect(announcement).toHaveText(emailText.errors.missing);
      await expect(email).toBeFocused();
    });

    test("announces nothing on a page that arrives with errors", async ({
      page,
    }) => {
      const { promise: arrived, resolve: letScriptsRun } =
        Promise.withResolvers<void>();
      await page.route(/\.js(\?|$)/, async (route) => {
        await arrived;
        await route.continue();
      });

      // Sent before the scripts load, so the browser posts the form itself
      await page.goto(entry.path, { waitUntil: "commit" });
      const { email, submit, announcement } = controls(page, text);
      await submit.click({ noWaitAfter: true });
      await expect(email).toHaveAttribute("aria-invalid", "true");
      await expect(email).toBeFocused();

      letScriptsRun();
      await waitForScripts(page, text);
      await expect(announcement).toBeEmpty();
      await expect(email).toBeFocused();

      await email.press("Enter");
      await expect(announcement).toHaveText(emailText.errors.missing);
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
        const { email, password, submit, announcement } = controls(page, text);

        await password.fill(madeUpPassword);
        await submit.click();
        await expect(email).toHaveAccessibleDescription(
          emailText.errors.missing,
        );
        await expect(email).toBeFocused();
        await expect(announcement).toBeEmpty();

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
