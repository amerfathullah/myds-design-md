// The compositions menu-item-ring.page.jsx renders and menu-item-ring.test.mjs
// checks (#270), by name. A Select, single or `multiple`, at a size, holds
// Apple, picked by default, Banana and Cherry. The Dropdown holds Edit and
// Copy, `default` items, and Delete, a `danger` one.

// The keys the test presses after Enter opens a composition
export const keys = ["ArrowDown", "ArrowDown", "ArrowUp"];

/**
 * Each composition: what it renders (`select`, with `multiple` and `size`,
 * or `dropdown`), the item Enter highlights and the item each of `keys`
 * moves the highlight to, and the `fr-*` token each item's ring takes
 */
export const compositions = {
  ...Object.fromEntries(
    [false, true].flatMap((multiple) =>
      ["small", "medium", "large"].map((size) => [
        `${multiple ? "multiple" : "single"} ${size}`,
        {
          select: { multiple, size },
          highlights: ["Apple", "Banana", "Cherry", "Banana"],
          ring: {
            Apple: "fr-primary",
            Banana: "fr-primary",
            Cherry: "fr-primary",
          },
        },
      ]),
    ),
  ),
  dropdown: {
    highlights: ["Edit", "Copy", "Delete", "Copy"],
    ring: { Edit: "fr-primary", Copy: "fr-primary", Delete: "fr-danger" },
  },
};
