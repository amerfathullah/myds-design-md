// The page disabled-group.test.mjs renders in Chromium: a Radio or a Tabs,
// picked by the `control` query parameter, between two buttons, for the test
// to Tab between. `wrap` says what it sits in, and `options` what disables
// its options, if anything:
// - `wrap`: "fieldset" and "nested" are disabled fieldsets, "enabled" is an
//   enabled one, "legend" the first legend of a disabled one, and "none"
//   nothing.
// - `options`: "props" passes each option `disabled`, "one" all but the last,
//   and "child" renders them all in a component with a state of its own,
//   disabled until `window.enableOptions()`.
// - `tabIndex`, when given, is the group's own.
// `control=nested` is a Radio whose one option, in a disabled fieldset, sits
// beside an enabled Radio, and `control=nested-disabled` the reverse.
// `window.groups` holds what the group's `ref`, a new function on each
// render, was called with. `ssr` leaves the page's server-rendered HTML in
// place, for `window.hydrate()` to hydrate. `data-test` names what takes
// focus. The test bundles this file with esbuild.
import { useEffect, useState } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";

import { withoutServerWarning } from "../../react/scripts/react-18-server-warning.mjs";
import {
  Radio,
  RadioButton,
  RadioItem,
  RadioLabel,
} from "../../react/src/components/radio";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../../react/src/components/tabs";

const params = new URLSearchParams(location.search);
const control = params.get("control") ?? "radio";
const wrap = params.get("wrap") ?? "none";
const options = params.get("options") ?? "enabled";
const group = params.has("tabIndex")
  ? { tabIndex: Number(params.get("tabIndex")) }
  : {};

window.groups = [];
window.ready = false;

const values = ["one", "two", "three"];

const radio = (value, props) => (
  <RadioItem key={value}>
    <RadioButton value={value} id={value} data-test={value} {...props} />
    <RadioLabel htmlFor={value}>{value}</RadioLabel>
  </RadioItem>
);

const tab = (value, props) => (
  <TabsTrigger key={value} value={value} data-test={value} {...props}>
    {value}
  </TabsTrigger>
);

const option = control === "tabs" ? tab : radio;

// Options a component of its own disables, so enabling them renders neither
// Radio nor TabsList
function OwnState() {
  const [disabled, setDisabled] = useState(true);
  useEffect(() => void (window.enableOptions = () => setDisabled(false)), []);
  return values.map((value) => option(value, { disabled }));
}

const content = {
  enabled: () => values.map((value) => option(value)),
  props: () => values.map((value) => option(value, { disabled: true })),
  one: () =>
    values.map((value) => option(value, { disabled: value !== "three" })),
  child: () => <OwnState />,
}[options]();

const wraps = {
  none: (children) => children,
  enabled: (children) => <fieldset data-test="fieldset">{children}</fieldset>,
  fieldset: (children) => (
    <fieldset disabled data-test="fieldset">
      {children}
    </fieldset>
  ),
  nested: (children) => (
    <fieldset disabled data-test="fieldset">
      <fieldset>{children}</fieldset>
    </fieldset>
  ),
  legend: (children) => (
    <fieldset disabled>
      <legend>{children}</legend>
    </fieldset>
  ),
};

const controls = {
  radio: (ref) => (
    <Radio
      ref={ref}
      defaultValue="two"
      aria-label="Plan"
      data-test="group"
      {...group}
    >
      {content}
    </Radio>
  ),
  tabs: (ref) => (
    <Tabs defaultValue="two">
      <TabsList ref={ref} aria-label="Sections" data-test="group" {...group}>
        {content}
      </TabsList>
      {values.map((value) => (
        <TabsContent key={value} value={value} data-test="panel">
          {value} content
        </TabsContent>
      ))}
    </Tabs>
  ),
  nested: (ref) => (
    <Radio ref={ref} defaultValue="one" aria-label="Outer" data-test="group">
      <fieldset disabled>{radio("one")}</fieldset>
      <Radio defaultValue="two" aria-label="Inner" data-test="inner">
        {radio("two")}
      </Radio>
    </Radio>
  ),
  "nested-disabled": (ref) => (
    <Radio ref={ref} defaultValue="one" aria-label="Outer" data-test="group">
      {radio("one")}
      <fieldset disabled>
        <Radio defaultValue="two" aria-label="Inner" data-test="inner">
          {radio("two")}
        </Radio>
      </fieldset>
    </Radio>
  ),
};

function Page() {
  const [, setRenders] = useState(0);
  useEffect(() => {
    window.renderAgain = () => setRenders((renders) => renders + 1);
    window.ready = true;
  }, []);
  return (
    <main className="p-4">
      <button type="button" data-test="before">
        Before
      </button>
      {wraps[wrap](
        controls[control](
          (element) => void window.groups.push(element?.dataset.test ?? null),
        ),
      )}
      <button type="button" data-test="after">
        After
      </button>
    </main>
  );
}

const root = document.getElementById("root");
if (params.has("ssr")) {
  root.innerHTML = withoutServerWarning(() => renderToString(<Page />));
  window.hydrate = () =>
    void hydrateRoot(root, <Page />, {
      onRecoverableError: (error) => console.error(String(error)),
    });
} else createRoot(root).render(<Page />);
