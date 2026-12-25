// The page forced-colours-pagination.test.mjs renders in Chromium: an
// AutoPagination of five pages, all shown. `window.show(page)` makes `page`
// the current one. The test bundles this file with esbuild.
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";

import { AutoPagination } from "../../react/src/components/pagination";

const root = createRoot(document.getElementById("root"));
window.show = (page) =>
  flushSync(() =>
    root.render(
      <div style={{ padding: 16 }}>
        <AutoPagination
          page={page}
          count={50}
          limit={10}
          maxDisplay={5}
          onPageChange={() => {}}
        />
      </div>,
    ),
  );
window.show(1);
