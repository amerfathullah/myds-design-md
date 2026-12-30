// Runs before each test file.
//
// On React 18 (`pnpm react-18`, #402), server HTML renders without the one
// warning that react-18-server-warning.mjs explains.
//
// In happy-dom, HTML elements get the `offsetParent` it lacks. Radix takes a
// node for an HTML element by having one, so without it a toast's announcement
// leaves out the toast's text. In Chromium, the style package's toast tests
// check that the text is there.
import { createRequire } from "node:module";

import { withoutServerWarning } from "./react-18-server-warning.mjs";

const require = createRequire(import.meta.url);
if (require("react").version.startsWith("18.")) {
  // The CommonJS exports themselves, before a test file imports them
  const server = require("react-dom/server");
  for (const name of ["renderToString", "renderToStaticMarkup"]) {
    const render = server[name];
    server[name] = (...args) => withoutServerWarning(() => render(...args));
  }
}

if (
  typeof HTMLElement !== "undefined" &&
  !("offsetParent" in HTMLElement.prototype)
)
  Object.defineProperty(HTMLElement.prototype, "offsetParent", {
    configurable: true,
    // happy-dom has no layout, so the nearest element will do
    get() {
      return this.parentElement;
    },
  });
