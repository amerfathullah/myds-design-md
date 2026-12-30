import type { Page } from "@playwright/test";
import type { Dictionary } from "@/dictionaries";

/** The login page's controls, found by the words of its language. */
export function controls(page: Page, { login }: Dictionary) {
  const main = page.getByRole("main");
  return {
    email: main.getByLabel(login.email.label, { exact: true }),
    password: main.getByLabel(login.password.label, { exact: true }),
    submit: main.getByRole("button", { name: login.action }),
    /** What a screen reader says at once. Empty until there's an error to say. */
    announcement: main.getByRole("alert"),
  };
}

export const madeUpPassword = "made-up-password";

/** Fills in the login form with nothing wrong, and sends it. */
export async function fillIn(page: Page, text: Dictionary) {
  const { email, password, submit } = controls(page, text);
  await email.fill("aminah@example.com");
  await password.fill(madeUpPassword);
  await submit.click();
}
