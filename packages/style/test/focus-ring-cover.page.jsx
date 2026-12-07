// The page focus-ring-cover.test.mjs renders in Chromium: Calendars and an
// Input whose focused controls touch neighbours that fill in some state, a
// selected day, a range, a hovered day, and the field beside an InputAddon.
// Each focused control is lifted above them, so they can't paint over its
// ring (#283). The page also puts an overlay at `z-index: 5` over an inline
// Calendar and an Input, as a sticky header scrolled over them would be, to
// check the lift stays inside each component.
// The test bundles this file with esbuild. `data-test` names what the test
// focuses.
import { createRoot } from "react-dom/client";

import { Button } from "../../react/src/components/button";
import { Calendar } from "../../react/src/components/calendar";
import { Input, InputAddon } from "../../react/src/components/input";

const october = new Date(2026, 9, 1);
const row = { display: "flex", gap: 24, alignItems: "flex-start" };

// An Input with a Button passed as each of its addons
const input = (name) => (
  <Input
    data-test={`${name}-field`}
    aria-label="Amount"
    prepend={
      <InputAddon asChild>
        <Button variant="default-ghost" data-test={`${name}-prepend`}>
          Less
        </Button>
      </InputAddon>
    }
    append={
      <InputAddon asChild>
        <Button variant="default-ghost" data-test={`${name}-append`}>
          More
        </Button>
      </InputAddon>
    }
  />
);

// An opaque box at `z-index: 5` over the first child of a positioned
// wrapper, as a sticky header is over what scrolls under it
const overlaid = (name, child, box) => (
  <div style={{ position: "relative", width: 320 }}>
    {child}
    <div
      data-test={`${name}-overlay`}
      style={{
        position: "absolute",
        zIndex: 5,
        background: "rgb(255, 0, 255)",
        ...box,
      }}
    />
  </div>
);

function Page() {
  return (
    <div
      style={{ display: "flex", flexDirection: "column", gap: 24, padding: 24 }}
    >
      <div style={row}>
        <div data-test="single" style={{ width: 320 }}>
          <Calendar
            mode="single"
            selected={new Date(2026, 9, 14)}
            month={october}
          />
        </div>
        {/* From the Tuesday of the second row to the Tuesday of the fourth,
            so days in it have range days to their right and below */}
        <div data-test="range" style={{ width: 320 }}>
          <Calendar
            mode="range"
            selected={{ from: new Date(2026, 9, 6), to: new Date(2026, 9, 20) }}
            month={october}
          />
        </div>
        {/* Into December's outside days, which are `opacity-50` */}
        <div data-test="outside" style={{ width: 320 }}>
          <Calendar
            mode="range"
            selected={{
              from: new Date(2026, 10, 24),
              to: new Date(2026, 11, 3),
            }}
            month={new Date(2026, 10, 1)}
          />
        </div>
      </div>

      <div style={row}>
        <div data-test="month" style={{ width: 320 }}>
          <Calendar
            mode="single"
            selected={new Date(2026, 9, 14)}
            month={october}
          />
        </div>
        {/* 2027 at the end of the year view's second row, so the year left
            of it is clear of the scroll box's edges, which clip the rings of
            the years along them (#284) */}
        <div data-test="year" style={{ width: 320 }}>
          <Calendar
            mode="single"
            selected={new Date(2027, 9, 14)}
            month={new Date(2027, 9, 1)}
            minYear={2022}
            maxYear={2036}
          />
        </div>
      </div>

      <div style={{ ...row, alignItems: "center" }}>
        <div data-test="input" style={{ width: 320 }}>
          {input("input")}
        </div>
      </div>

      <div style={row}>
        {/* Over the selected day's row, 14 October */}
        <div data-test="overlaid-calendar">
          {overlaid(
            "calendar",
            <Calendar
              mode="single"
              selected={new Date(2026, 9, 14)}
              month={october}
            />,
            { left: 0, right: 0, top: 150, height: 60 },
          )}
        </div>
        {/* Over the whole field */}
        <div data-test="overlaid-input">
          {overlaid("input", input("overlaid-input"), {
            left: -8,
            right: -8,
            top: -8,
            bottom: -8,
          })}
        </div>
      </div>
    </div>
  );
}

createRoot(document.getElementById("root")).render(<Page />);
