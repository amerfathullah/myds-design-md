// The page pagination-current.test.mjs renders in Chromium: an AutoPagination
// of five pages on page 2, and Paginations built from the parts, whose current
// page has classes of the consumer's. The test bundles this file with esbuild.
// `data-list` names the box each list is in.
import { createRoot } from "react-dom/client";

import {
  AutoPagination,
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNumber,
} from "../../react/src/components/pagination";

const pages = { page: 2, count: 50, limit: 10, onPageChange: () => {} };

createRoot(document.getElementById("root")).render(
  <div style={{ padding: 24 }}>
    <div data-list="library">
      <AutoPagination maxDisplay={5} {...pages} />
    </div>
    {Object.entries({
      recoloured: "border-danger-600 text-danger-700",
      refilled: "bg-danger-50",
    }).map(([name, className]) => (
      <div key={name} data-list={name}>
        <Pagination {...pages}>
          <PaginationContent>
            <PaginationItem>
              <PaginationNumber number={2} className={className} />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </div>
    ))}
  </div>,
);
