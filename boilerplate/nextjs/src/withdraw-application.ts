"use server";

/**
 * REPLACE THIS: withdraws nothing. As shipped, it only answers, so the
 * application's status stays the same.
 *
 * Withdraw it where the comment below says. If that fails, throw an error, and
 * the page says that it wasn't withdrawn.
 */
export async function withdrawApplication(reference: string) {
  // Anyone can send anything here
  if (typeof reference !== "string") throw new Error("Not a reference");

  // NOTHING IS CHANGED HERE. Check that whoever asks may withdraw this
  // application, and that it has no decision yet. Then save its new status,
  // and call `refresh()` from "next/cache" to have the page show it.
}
