// The page search-bar-narrow.test.mjs renders in Chromium: one SearchBar at a
// time, inside 32px side padding. `window.show(name, dir)` renders a case, in
// a page that reads in `dir`. The test bundles this file with esbuild.
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";

import {
  SearchBar,
  SearchBarClearButton,
  SearchBarInput,
  SearchBarInputContainer,
  SearchBarSearchButton,
} from "../../react/src/components/search-bar";

const Bar = ({ size, clear, className }) => (
  <SearchBar size={size}>
    <SearchBarInputContainer data-testid="bar">
      <SearchBarInput
        aria-label="Search by name"
        placeholder="Search by name"
        className={className}
      />
      {clear && <SearchBarClearButton />}
      <SearchBarSearchButton />
    </SearchBarInputContainer>
  </SearchBar>
);

const cases = {
  small: <Bar size="small" />,
  "small, clear button": <Bar size="small" clear />,
  medium: <Bar size="medium" />,
  "medium, clear button": <Bar size="medium" clear />,
  large: <Bar size="large" />,
  "large, clear button": <Bar size="large" clear />,
  "min-w-64": <Bar size="large" className="min-w-64" />,
};

const root = createRoot(document.getElementById("root"));
window.show = (name, dir) => {
  document.documentElement.dir = dir;
  flushSync(() =>
    root.render(<div style={{ padding: "16px 32px" }}>{cases[name]}</div>),
  );
};
window.cases = Object.keys(cases);
