/**
 * Writes the icon entry's barrel, `index.ts`. The output isn't formatted: the
 * generator formats it with the repository's prettier.
 *
 * National marks aren't icons, so the entry exports none (ADR-0007). The
 * Malaysia flag's component sits outside the icon directory and its SVG outside
 * the icon sources, so the convert step never writes it here.
 */

/** The barrel that re-exports each icon component, in the order given */
export function barrelIcon(icons: string[]): string {
  return icons.map((icon) => `export * from "./${icon}";\n`).join("");
}
