import { expect, test } from "vitest";

import { barrelIcon } from "./barrel-icon";

// Nothing else: a national mark isn't an icon, so the entry exports none
// (ADR-0007)
test("re-exports every icon, in the order given, and nothing else", () => {
  expect(barrelIcon(["check-circle-fill", "check-circle", "rss"])).toBe(
    [
      `export * from "./check-circle-fill";`,
      `export * from "./check-circle";`,
      `export * from "./rss";`,
      "",
    ].join("\n"),
  );
});
