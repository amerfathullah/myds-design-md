// The page tabs-selected.test.mjs renders in Chromium: a Tabs of each variant
// and size, with automatic and with manual activation, each with three tabs of
// the same label and the first selected. The test bundles this file with
// esbuild. `data-test` names each Tabs' list. Each label is 48px wide in any
// font, so every tab starts and ends on a whole pixel, as the test reads them.
import { createRoot } from "react-dom/client";

import { Tabs, TabsList, TabsTrigger } from "../../react/src/components/tabs";

const variants = ["line", "pill", "enclosed"];
const sizes = ["small", "medium"];
const activationModes = ["automatic", "manual"];
const values = ["one", "two", "three"];

function Page() {
  return (
    <div
      style={{
        padding: 24,
        display: "grid",
        gridTemplateColumns: "repeat(2, max-content)",
        gap: 48,
      }}
    >
      {variants.flatMap((variant) =>
        sizes.flatMap((size) =>
          activationModes.map((activationMode) => (
            <Tabs
              key={`${variant} ${size} ${activationMode}`}
              variant={variant}
              size={size}
              activationMode={activationMode}
              defaultValue="one"
            >
              <TabsList data-test={`${variant} ${size} ${activationMode}`}>
                {values.map((value) => (
                  <TabsTrigger key={value} value={value}>
                    <span className="inline-block w-12">Label</span>
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          )),
        ),
      )}
    </div>
  );
}

createRoot(document.getElementById("root")).render(<Page />);
