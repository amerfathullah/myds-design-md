// The page select-separator.test.mjs renders in Chromium: a Select open from
// its first render, whose list holds two titled groups with a SelectSeparator
// between them, then a SelectFooter. The test bundles this file with esbuild.
// `data-test` names the list's panel, the separator and the footer.
import { createRoot } from "react-dom/client";

import {
  Select,
  SelectContent,
  SelectFooter,
  SelectGroup,
  SelectGroupTitle,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "../../react/src/components/select";

function Page() {
  return (
    <Select defaultOpen>
      <SelectTrigger>
        <SelectValue label="Food" />
      </SelectTrigger>
      <SelectContent data-test="panel">
        <SelectGroup>
          <SelectGroupTitle>Fruits</SelectGroupTitle>
          <SelectItem value="apple">Apple</SelectItem>
          <SelectItem value="banana">Banana</SelectItem>
        </SelectGroup>
        <SelectSeparator data-test="separator" />
        <SelectGroup>
          <SelectGroupTitle>Meat</SelectGroupTitle>
          <SelectItem value="beef">Beef</SelectItem>
          <SelectItem value="chicken">Chicken</SelectItem>
        </SelectGroup>
        <SelectFooter data-test="footer">Reset</SelectFooter>
      </SelectContent>
    </Select>
  );
}

createRoot(document.getElementById("root")).render(<Page />);
