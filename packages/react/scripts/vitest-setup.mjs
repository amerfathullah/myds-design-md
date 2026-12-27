// Runs before each test file. On React 18 (`pnpm react-18`, #402), server
// HTML renders without the one warning that react-18-server-warning.mjs
// explains. On React 19 it does nothing.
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
