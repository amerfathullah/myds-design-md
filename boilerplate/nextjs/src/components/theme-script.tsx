"use client";

import { getThemeScript } from "@amerfathullah/myds-react/utils";

/**
 * Applies the theme the visitor chose before the page is painted. Without it,
 * a page would flash light before it turns dark. Goes in `<head>`.
 */
export function ThemeScript() {
  return (
    <script
      // The script runs only from the server's HTML. React also draws it in the
      // browser, when the language changes, and logs an error in development
      // unless its type says that it isn't JavaScript there.
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: getThemeScript() }}
    />
  );
}
