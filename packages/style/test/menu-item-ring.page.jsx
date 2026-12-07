// The page menu-item-ring.test.mjs renders in Chromium: one composition,
// which `render` names, of a Select or a Dropdown. Each Select, single or
// `multiple`, at the size its name gives, holds Apple, picked by default,
// Banana and Cherry. The Dropdown holds Edit and Copy, `default` items, and
// Delete, a `danger` one. Every trigger is `[data-test=trigger]`, every open
// panel `[data-test=panel]` and every item `[data-test=item]`. Hidden
// elements have `fr-primary` and `fr-danger` as fills, so the test can read
// the colour each ring should be. `render` sets `window.ready` once React has
// committed the composition. The test bundles this file with esbuild, for the
// browser as `menuItemRing`.
import { useEffect } from "react";
import { createRoot } from "react-dom/client";

import {
  Dropdown,
  DropdownContent,
  DropdownItem,
  DropdownTrigger,
} from "../../react/src/components/dropdown";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../react/src/components/select";

window.ready = false;

const fruits = [
  ["apple", "Apple"],
  ["banana", "Banana"],
  ["cherry", "Cherry"],
];

function FruitSelect({ multiple, size }) {
  return (
    <Select
      multiple={multiple}
      size={size}
      defaultValue={multiple ? ["apple"] : "apple"}
    >
      <SelectTrigger data-test="trigger" aria-label="Fruit">
        <SelectValue label="Fruit" />
      </SelectTrigger>
      <SelectContent data-test="panel">
        {fruits.map(([value, label]) => (
          <SelectItem key={value} value={value} data-test="item">
            {label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function Actions() {
  return (
    <Dropdown>
      <DropdownTrigger data-test="trigger">Actions</DropdownTrigger>
      <DropdownContent data-test="panel">
        <DropdownItem data-test="item">Edit</DropdownItem>
        <DropdownItem data-test="item">Copy</DropdownItem>
        <DropdownItem data-test="item" variant="danger">
          Delete
        </DropdownItem>
      </DropdownContent>
    </Dropdown>
  );
}

// Each composition, by the name the test gives it
const compositions = {
  ...Object.fromEntries(
    ["small", "medium", "large"].flatMap((size) => [
      [`single ${size}`, () => <FruitSelect multiple={false} size={size} />],
      [`multiple ${size}`, () => <FruitSelect multiple size={size} />],
    ]),
  ),
  dropdown: () => <Actions />,
};

function Page({ name }) {
  const Composition = compositions[name];
  useEffect(() => {
    window.ready = true;
  }, []);
  return (
    <>
      <div data-probe="fr-primary" className="bg-fr-primary hidden" />
      <div data-probe="fr-danger" className="bg-fr-danger hidden" />
      <Composition />
    </>
  );
}

/**
 * Renders the composition `name` into `#root`
 * @param {string} name
 */
export function render(name) {
  createRoot(document.getElementById("root")).render(<Page name={name} />);
}

/**
 * What the open menu looks like: the panel's fill, the colours `fr-primary`
 * and `fr-danger` give, and each item's text, fill, box-shadow, outline,
 * whether it holds focus and whether Radix marks it `data-highlighted`
 */
export function look() {
  const probe = (name) =>
    getComputedStyle(document.querySelector(`[data-probe=${name}]`))
      .backgroundColor;
  return {
    panel: getComputedStyle(document.querySelector("[data-test=panel]"))
      .backgroundColor,
    frPrimary: probe("fr-primary"),
    frDanger: probe("fr-danger"),
    items: [...document.querySelectorAll("[data-test=item]")].map((item) => {
      const style = getComputedStyle(item);
      return {
        text: item.textContent,
        background: style.backgroundColor,
        shadow: style.boxShadow,
        outline: `${style.outlineStyle} ${style.outlineWidth}`,
        focused: document.activeElement === item,
        highlighted: item.hasAttribute("data-highlighted"),
      };
    }),
  };
}
