// The page progress-bar.test.mjs renders in Chromium: the bars, in a box 200px
// wide, named by what each shows. The test bundles this file with esbuild. A
// click on the button moves the "Moving" bar from 20 to 80.
import { useState } from "react";
import { createRoot } from "react-dom/client";

import { ProgressBar } from "../../react/src/components/progress-bar";

function Moving() {
  const [value, setValue] = useState(20);
  return (
    <>
      <ProgressBar aria-label="Moving" value={value} />
      <button type="button" onClick={() => setValue(80)}>
        Move
      </button>
    </>
  );
}

createRoot(document.getElementById("root")).render(
  <div className="flex w-[200px] flex-col gap-4">
    <ProgressBar aria-label="Default" value={60} />
    <ProgressBar aria-label="Files" value={3} max={8} size="small" />
    <ProgressBar aria-label="None" value={0} />
    <ProgressBar aria-label="All" value={100} />
    <ProgressBar aria-label="Unknown" />
    {["primary", "success", "warning", "danger"].map((variant) => (
      <ProgressBar
        key={variant}
        aria-label={variant}
        variant={variant}
        value={50}
      />
    ))}
    <Moving />
  </div>,
);
