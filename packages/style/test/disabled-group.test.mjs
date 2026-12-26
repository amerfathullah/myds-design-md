// Which Radios and Tabs take a Tab stop while their options are disabled, in
// Chromium, with real Tab and Shift+Tab presses (#429). While every option in
// a Radio or TabsList is `:disabled`, whatever disables it, the group itself
// takes no stop. Radix makes the group a stop, for it to pass focus on to an
// option, unless every option's `disabled` prop is set, and a `<fieldset
// disabled>` sets none. So Tab stopped on a group that showed no focus and had
// nothing to do. A tab panel is still a stop. The group is a way in again once
// one option is enabled, though neither Radio nor TabsList renders then.
// happy-dom ignores a disabled fieldset, so this needs a real browser.
//
// The page is disabled-group.page.jsx: the React components themselves,
// bundled with esbuild, on the stylesheet the Tailwind import compiles for
// full.css's sources.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";

import { build } from "esbuild";
import { chromium } from "playwright";

import { registryDefine } from "../../react/registry-define.mjs";
import { compile, fullCssSources } from "./compile.mjs";

const pageSource = fileURLToPath(
  new URL("./disabled-group.page.jsx", import.meta.url),
);
// The page imports React and the components' dependencies from where the
// components resolve them, so the bundle has one copy of React
const reactModules = fileURLToPath(
  new URL("../../react/node_modules", import.meta.url),
);
const pageUrl = "http://disabled-group.test/";

let browser;
let html;
before(async () => {
  const [bundle, css] = await Promise.all([
    build({
      entryPoints: [pageSource],
      bundle: true,
      write: false,
      format: "iife",
      jsx: "automatic",
      nodePaths: [reactModules],
      // React's development build, so the test sees its warnings
      define: { ...registryDefine, "process.env.NODE_ENV": '"development"' },
      logLevel: "silent",
    }),
    compile(`${fullCssSources()}\n@source "${pageSource}";`),
  ]);
  const script = bundle.outputFiles[0].text.replaceAll(
    "</script",
    "<\\/script",
  );
  html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Disabled groups</title><style>${css}</style></head><body class="bg-bg-white"><div id="root"></div><script>${script}</script></body></html>`;
  browser = await chromium.launch();
});
after(() => browser?.close());

// Waits for React and the browser to render what the page last did
const settle = (page) =>
  page.evaluate(
    () =>
      new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      ),
  );

const rendered = async (page) => {
  await page.waitForFunction(() => window.ready);
  await settle(page);
};

// Opens the page with the query `query` (see disabled-group.page.jsx) and
// runs `use` on it, once React has rendered it unless `ssr` is set. Nothing
// logs an error or a warning.
async function withPage(query, use) {
  const context = await browser.newContext();
  try {
    const page = await context.newPage();
    const logged = [];
    page.on("pageerror", (error) => logged.push(error.message));
    page.on("console", (message) => {
      if (["error", "warning"].includes(message.type()))
        logged.push(message.text());
    });
    await page.route(`${pageUrl}**`, (route) =>
      route.fulfill({ contentType: "text/html; charset=utf-8", body: html }),
    );
    await page.goto(`${pageUrl}?${new URLSearchParams(query)}`);
    if (!("ssr" in query)) await rendered(page);
    await use(page);
    assert.deepEqual(logged, []);
  } finally {
    await context.close();
  }
}

// What `key` stops on after `from`, by `data-test`, until `to`
async function stopsBetween(page, key, from, to) {
  await page.focus(`[data-test=${from}]`);
  const stops = [];
  for (let pressed = 0; pressed < 6; pressed++) {
    await page.keyboard.press(key);
    const stop = await page.evaluate(
      () =>
        document.activeElement.dataset.test ?? document.activeElement.tagName,
    );
    if (stop === to) return stops;
    stops.push(stop);
  }
  assert.fail(`${key} from ${from} never reached ${to}: ${stops}`);
}

// Tab stops on `expected`, in order, between the two buttons, and Shift+Tab on
// the same, in reverse
async function assertStops(page, expected) {
  assert.deepEqual(
    {
      tab: await stopsBetween(page, "Tab", "before", "after"),
      shiftTab: await stopsBetween(page, "Shift+Tab", "after", "before"),
    },
    { tab: expected, shiftTab: expected.toReversed() },
  );
}

const setFieldset = async (page, disabled) => {
  await page.$eval(
    "[data-test=fieldset]",
    (fieldset, disabled) => void (fieldset.disabled = disabled),
    disabled,
  );
  await settle(page);
};

for (const [control, name, panel] of [
  ["radio", "Radio", []],
  ["tabs", "TabsList", ["panel"]],
]) {
  // The stops while the group is disabled, and while it isn't
  const none = panel;
  const selected = ["two", ...panel];

  for (const [where, query] of [
    ["a disabled fieldset", { wrap: "fieldset" }],
    ["a fieldset in a disabled one", { wrap: "nested" }],
    [
      "a disabled fieldset, some options disabled by props too",
      { wrap: "fieldset", options: "one" },
    ],
  ])
    test(`${name}: in ${where}, Tab and Shift+Tab skip the group`, () =>
      withPage({ control, ...query }, (page) => assertStops(page, none)));

  test(`${name}: with \`disabled\` on every option, Tab and Shift+Tab skip the group`, () =>
    withPage({ control, options: "props" }, (page) => assertStops(page, none)));

  for (const [where, query] of [
    ["on its own", {}],
    ["in an enabled fieldset", { wrap: "enabled" }],
    ["in the first legend of a disabled fieldset", { wrap: "legend" }],
  ])
    test(`${name}: ${where}, Tab and Shift+Tab stop on the selected option`, () =>
      withPage({ control, ...query }, (page) => assertStops(page, selected)));

  test(`${name}: with the selected option disabled and another enabled, Tab and Shift+Tab stop on the enabled one`, () =>
    withPage({ control, options: "one" }, (page) =>
      assertStops(page, ["three", ...panel]),
    ));

  test(`${name}: a fieldset disabled after mount takes the group out of the Tab order, and enabled again puts it back, each time`, () =>
    withPage({ control, wrap: "enabled" }, async (page) => {
      for (let round = 0; round < 2; round++) {
        await setFieldset(page, true);
        await assertStops(page, none);
        await setFieldset(page, false);
        await assertStops(page, selected);
      }
    }));

  test(`${name}: options that enable themselves, by their own component's state, put the group back in the Tab order`, () =>
    withPage({ control, options: "child" }, async (page) => {
      await assertStops(page, none);
      await page.evaluate(() => window.enableOptions());
      await settle(page);
      await assertStops(page, selected);
    }));

  test(`${name}: an author's \`tabIndex\` wins, in a disabled fieldset and out of one`, async () => {
    await withPage({ control, wrap: "fieldset", tabIndex: 0 }, (page) =>
      assertStops(page, ["group", ...panel]),
    );
    await withPage({ control, tabIndex: -1 }, async (page) =>
      assert.equal(
        await page.getAttribute("[data-test=group]", "tabindex"),
        "-1",
      ),
    );
  });

  test(`${name}: an author's callback \`ref\`, new on each render, gets the group, once for each render, in a disabled fieldset`, () =>
    withPage({ control, wrap: "fieldset" }, async (page) => {
      const mounted = await page.evaluate(() => window.groups.splice(0));
      assert.deepEqual(mounted, ["group"]);
      await page.evaluate(() => window.renderAgain());
      await settle(page);
      assert.deepEqual(await page.evaluate(() => window.groups), [
        null,
        "group",
      ]);
      await assertStops(page, none);
    }));

  for (const [where, query, expected] of [
    ["in a disabled fieldset", { wrap: "fieldset" }, none],
    ["on its own", {}, selected],
  ])
    test(`${name}: ${where}, server-rendered HTML hydrates with nothing logged, and Tab and Shift+Tab stop as in a page the browser rendered`, () =>
      withPage({ control, ...query, ssr: "" }, async (page) => {
        await page.evaluate(() => window.hydrate());
        await rendered(page);
        await assertStops(page, expected);
      }));
}

test("a Radio whose own option is disabled takes no stop, and the enabled Radio inside it does", () =>
  withPage({ control: "nested" }, (page) => assertStops(page, ["two"])));

test("an enabled Radio takes its stop, and the Radio inside it, in a disabled fieldset, takes none", () =>
  withPage({ control: "nested-disabled" }, (page) =>
    assertStops(page, ["one"]),
  ));
