// How Select's and Dropdown's triggers look once their list or menu closes
// and focus returns to them (#450). Radix cancels the press that opens the
// list and focuses the trigger by script as it closes, which Chromium matches
// with `:focus-visible` unless the last focus came from the mouse. So the
// library focuses the trigger itself first, without `:focus-visible`, after a
// close by a click, a tap or a press-drag-release: the trigger draws no ring,
// and no `fr-gap` band if it's filled. After a close by a key it rings, and a
// trigger that already had keyboard focus when its list opened keeps its
// ring. Radix still decides whether focus returns at all.
//
// And what a tap outside an open list does (#546). Radix closes the list as
// the finger lands and unblocks the page, but the browser sends the tap's
// `mousedown` and `click` once it lifts, so they used to reach whatever was
// under it. A tap now only closes the list, as a mouse click does.
//
// The page is trigger-focus-return.page.jsx: the React components themselves,
// bundled with esbuild, on the stylesheet the Tailwind import compiles for
// full.css's sources.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";
import { isDeepStrictEqual } from "node:util";

import { build } from "esbuild";
import { chromium } from "playwright";

import { registryDefine } from "../../react/registry-define.mjs";
import { compile, fullCssSources } from "./compile.mjs";
import { colours } from "./field-looks.mjs";

const pageSource = fileURLToPath(
  new URL("./trigger-focus-return.page.jsx", import.meta.url),
);
// The page imports React and the components' dependencies from where the
// components resolve them, so the bundle has one copy of React
const reactModules = fileURLToPath(
  new URL("../../react/node_modules", import.meta.url),
);

const viewport = { width: 900, height: 900 };
// An empty part of the page, clear of every open list
const away = { x: 850, y: 850 };

const byName = (name) => `[data-test=${name}]`;
const themeSwitch = "[data-test=theme-switch] button";
const item = ":is([role=option], [role=menuitem])";
const list = ":is([role=listbox], [role=menu])";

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
      define: { ...registryDefine, "process.env.NODE_ENV": '"production"' },
      logLevel: "silent",
    }),
    compile(`${fullCssSources()}\n@source "${pageSource}";`),
  ]);
  const script = bundle.outputFiles[0].text.replaceAll(
    "</script",
    "<\\/script",
  );
  // Transitions and animations off, so each state reads as it ends
  html = `<!doctype html><html><head><style>${css}</style><style>*,::before,::after{transition:none!important;animation:none!important}</style></head><body class="bg-bg-white"><div id="root"></div><script>${script}</script></body></html>`;
  browser = await chromium.launch();
});
after(() => browser?.close());

// Compares only the entries that differ, so a failure lists just those
function assertEntries(actual, expected) {
  const differ = Object.keys({ ...actual, ...expected }).filter(
    (key) => !isDeepStrictEqual(actual[key], expected[key]),
  );
  const pick = (entries) =>
    Object.fromEntries(differ.map((key) => [key, entries[key]]));
  assert.deepEqual(pick(actual), pick(expected));
}

// Opens a fresh page in a context of its own, in `theme`, and runs `use` on
// it. Nothing on the page has had focus yet, by mouse or keyboard.
async function withPage(
  theme,
  use,
  { forcedColors = "none", hasTouch = false } = {},
) {
  const context = await browser.newContext({
    viewport,
    forcedColors,
    hasTouch,
  });
  try {
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    // ThemeProvider reads localStorage, which a page needs an origin for
    await page.route("http://page.test/", (route) =>
      route.fulfill({ contentType: "text/html", body: html }),
    );
    await page.goto("http://page.test/");
    await page.waitForSelector(themeSwitch);
    await page.evaluate(
      (dark) => document.documentElement.classList.toggle("dark", dark),
      theme === "dark",
    );
    await page.mouse.move(away.x, away.y);
    const result = await use(page);
    assert.deepEqual(errors, []);
    return result;
  } finally {
    await context.close();
  }
}

// The middle of the `index`th element `selector` matches, in the page
const middleOf = (page, selector, index = 0) =>
  page.evaluate(
    ([selector, index]) => {
      const box = document
        .querySelectorAll(selector)
        [index].getBoundingClientRect();
      return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    },
    [selector, index],
  );

// Two frames: Radix's listeners for a press outside, and the focus it
// returns on a timer, are in place by then
const settle = (page) =>
  page.evaluate(
    () =>
      new Promise((resolve) =>
        requestAnimationFrame(() =>
          requestAnimationFrame(() => setTimeout(resolve)),
        ),
      ),
  );

const opened = async (page) => {
  await page.waitForFunction(
    (list) => document.querySelector(list)?.contains(document.activeElement),
    list,
  );
  await settle(page);
};
const closed = async (page) => {
  await page.waitForFunction((list) => !document.querySelector(list), list);
  await settle(page);
};

async function clickAt(page, { x, y }, options) {
  await page.mouse.move(x, y, { steps: 3 });
  await page.mouse.down(options);
  await page.mouse.up(options);
}

// Presses Tab until `selector` has focus
async function tabTo(page, selector) {
  for (let presses = 0; presses < 40; presses++) {
    if (
      await page.evaluate((s) => !!document.activeElement?.matches(s), selector)
    )
      return;
    await page.keyboard.press("Tab");
  }
  throw new Error(`Tab never reaches ${selector}`);
}

// A tap as a finger makes it: on `hold` for some milliseconds. Playwright's
// own `touchscreen.tap` lifts at once.
async function tapAt(page, { x, y }, { hold = 80, end = "touchEnd" } = {}) {
  const session = await page.context().newCDPSession(page);
  const send = (type, touchPoints) =>
    session.send("Input.dispatchTouchEvent", { type, touchPoints });
  await send("touchStart", [{ x, y }]);
  if (hold) await page.waitForTimeout(hold);
  await send(end, []);
  await session.detach();
}

// The ways to open the list `trigger` opens
const open = {
  mouse: async (page, trigger) => {
    await clickAt(page, await middleOf(page, trigger));
    await opened(page);
  },
  tap: async (page, trigger) => {
    await tapAt(page, await middleOf(page, trigger));
    await opened(page);
  },
  key: async (page, trigger) => {
    await tabTo(page, trigger);
    await page.keyboard.press("Enter");
    await opened(page);
  },
};

// The ways to close it. Each picks the second item, if it picks one.
const close = {
  pick: async (page) => clickAt(page, await middleOf(page, item, 1)),
  outside: (page) => clickAt(page, away),
  tapPick: async (page) => tapAt(page, await middleOf(page, item, 1)),
  tapOutside: (page) => tapAt(page, away),
  escape: (page) => page.keyboard.press("Escape"),
  enter: async (page) => {
    await page.keyboard.press("ArrowDown");
    await settle(page);
    await page.keyboard.press("Enter");
  },
};

// Presses the mouse on `trigger`, which opens its list, and releases it at
// `to`: the second item, or an empty part of the page. Only a Select closes
// on a release outside; a Dropdown stays open.
async function drag(page, trigger, to) {
  const { x, y } = await middleOf(page, trigger);
  await page.mouse.move(x, y);
  await page.mouse.down();
  await opened(page);
  const end = to === "item" ? await middleOf(page, item, 1) : away;
  await page.mouse.move(end.x, end.y, { steps: 8 });
  await page.mouse.up();
}

// Whether `trigger` has focus and matches `:focus-visible`, and the ring
// layers in its box-shadow: spread-only layers that aren't Tailwind's empty,
// transparent ones. A band is one of those too.
const read = (page, trigger) =>
  page.evaluate((trigger) => {
    const element = document.querySelector(trigger);
    const { boxShadow } = getComputedStyle(element);
    return {
      focused: document.activeElement === element,
      focusVisible: element.matches(":focus-visible"),
      ring: boxShadow
        .split(/,(?![^(]*\))/)
        .map((layer) => layer.trim())
        .filter(
          (layer) =>
            /^rgba?\([^)]*\) 0px 0px 0px [\d.]+px( inset)?$/.test(layer) &&
            !layer.startsWith("rgba(0, 0, 0, 0)"),
        ),
    };
  }, trigger);

// What has focus, by its `data-test` or tag
const focusedName = (page) =>
  page.evaluate(
    () =>
      document.activeElement?.dataset.test ??
      document.activeElement?.tagName.toLowerCase(),
  );

const noRing = { focused: true, focusVisible: false, ring: [] };
function ringed(name, theme) {
  const { "fr-primary": primary, "fr-gap": gap } = colours[theme];
  return {
    focused: true,
    focusVisible: true,
    ring:
      name === "fill"
        ? [`${gap} 0px 0px 0px 2px`, `${primary} 0px 0px 0px 4px`]
        : [`${primary} 0px 0px 0px 3px`],
  };
}

const themes = ["light", "dark"];
// A page nothing has had focus on yet, and one a key was pressed on
const starts = {
  "a fresh page": () => {},
  "after a key press": (page) => page.keyboard.press("Shift"),
};
const main = ["select", "outline", "fill"];

// Runs each case on a fresh page and after a key press, in both themes, four
// pages at a time, and compares what `read` finds with `expect`
async function check(cases, expect, options) {
  const actual = {};
  const expected = {};
  const jobs = cases.flatMap((one) =>
    themes.flatMap((theme) =>
      Object.entries(starts).map(([start, begin]) => ({
        ...one,
        theme,
        start,
        begin,
      })),
    ),
  );
  const work = async () => {
    for (let job; (job = jobs.shift());) {
      const { name, trigger = byName(name), how, run, theme } = job;
      await withPage(
        theme,
        async (page) => {
          await job.begin(page);
          await run(page, trigger);
          const key = `${name}, ${how}, ${job.start} (${theme})`;
          actual[key] = await read(page, trigger);
          expected[key] = expect(name, theme);
        },
        options,
      );
    }
  };
  await Promise.all([work(), work(), work(), work()]);
  assertEntries(actual, expected);
}

const openThenClose = (how, by) => async (page, trigger) => {
  await open[how](page, trigger);
  await close[by](page);
  await closed(page);
};

test("a trigger the mouse opened shows no ring after a mouse pick, a click outside or a press-drag-release", () =>
  check(
    [
      ...main.flatMap((name) => [
        { name, how: "pick", run: openThenClose("mouse", "pick") },
        { name, how: "outside", run: openThenClose("mouse", "outside") },
        {
          name,
          how: "drag onto an item",
          run: async (page, trigger) => {
            await drag(page, trigger, "item");
            await closed(page);
          },
        },
      ]),
      {
        name: "select",
        how: "drag outside",
        run: async (page, trigger) => {
          await drag(page, trigger, "outside");
          await closed(page);
        },
      },
      {
        name: "theme-switch",
        trigger: themeSwitch,
        how: "pick",
        run: openThenClose("mouse", "pick"),
      },
      {
        // A pick keeps a `multiple` select open
        name: "select-multiple",
        how: "pick, then outside",
        run: async (page, trigger) => {
          await open.mouse(page, trigger);
          await close.pick(page);
          await settle(page);
          await close.outside(page);
          await closed(page);
        },
      },
      {
        // The author cancels the press outside, so it doesn't count
        name: "non-modal-kept",
        how: "a cancelled click outside, then pick",
        run: async (page, trigger) => {
          await open.mouse(page, trigger);
          await close.outside(page);
          await settle(page);
          await close.pick(page);
          await closed(page);
        },
      },
    ],
    () => noRing,
  ));

test("a trigger a tap opened shows no ring after a tap on an item or outside", () =>
  check(
    ["select", "outline"].flatMap((name) => [
      { name, how: "pick", run: openThenClose("tap", "tapPick") },
      { name, how: "outside", run: openThenClose("tap", "tapOutside") },
    ]),
    () => noRing,
    { hasTouch: true },
  ));

test("a trigger rings after its list closes by a key, whatever opened it", () =>
  check(
    main.flatMap((name) =>
      ["mouse", "key"].flatMap((how) =>
        ["escape", "enter"].map((by) => ({
          name,
          how: `${how} open, ${by}`,
          run: openThenClose(how, by),
        })),
      ),
    ),
    ringed,
  ));

test("a trigger that had keyboard focus when its list opened keeps its ring after a mouse pick", () =>
  check(
    main.flatMap((name) => [
      { name, how: "Enter", run: openThenClose("key", "pick") },
      {
        name,
        how: "click",
        run: async (page, trigger) => {
          await tabTo(page, trigger);
          await openThenClose("mouse", "pick")(page, trigger);
        },
      },
    ]),
    ringed,
  ));

test("Tab away and Shift+Tab back rings a trigger that a mouse pick left without a ring", () =>
  check(
    main.map((name) => ({
      name,
      how: "Tab and back",
      run: async (page, trigger) => {
        await openThenClose("mouse", "pick")(page, trigger);
        await page.keyboard.press("Tab");
        await page.keyboard.press("Shift+Tab");
      },
    })),
    ringed,
  ));

test("a key close after an earlier mouse pick rings the trigger, and a mouse pick after a key close keeps the ring", () =>
  check(
    main.map((name) => ({
      name,
      how: "pick, Escape, pick",
      run: async (page, trigger) => {
        await openThenClose("mouse", "pick")(page, trigger);
        await openThenClose("mouse", "escape")(page, trigger);
        await openThenClose("mouse", "pick")(page, trigger);
      },
    })),
    ringed,
  ));

test("an author's onCloseAutoFocus runs once per close, and one that calls preventDefault() leaves focus on the body", async () => {
  const actual = {};
  const expected = {};
  for (const name of [
    "select",
    "outline",
    "select-prevented",
    "dropdown-prevented",
  ])
    for (const by of ["pick", "outside", "escape"])
      await withPage("light", async (page) => {
        await openThenClose("mouse", by)(page, byName(name));
        actual[`${name}, ${by}`] = {
          focused: await focusedName(page),
          closes: await page.evaluate(() => window.closes),
        };
        expected[`${name}, ${by}`] = {
          focused: name.endsWith("prevented") ? "body" : name,
          closes: [name],
        };
      });
  assertEntries(actual, expected);
});

test("a press outside that Radix leaves focus on doesn't return it to the trigger, and a later keyboard close does, with a ring", async () => {
  const outsides = {
    "non-modal, another control": {
      name: "non-modal",
      press: async (page) =>
        clickAt(page, await middleOf(page, byName("other"))),
      focused: "other",
    },
    "non-modal, a blank area": {
      name: "non-modal",
      press: close.outside,
      focused: "body",
    },
    "modal, a right-click": {
      name: "outline",
      press: (page) => clickAt(page, away, { button: "right" }),
      focused: "body",
    },
  };
  const actual = {};
  const expected = {};
  for (const [key, { name, press, focused }] of Object.entries(outsides))
    await withPage("light", async (page) => {
      const trigger = byName(name);
      await open.mouse(page, trigger);
      await press(page);
      await closed(page);
      const first = await focusedName(page);
      await openThenClose("key", "escape")(page, trigger);
      actual[key] = { first, later: await read(page, trigger) };
      expected[key] = { first: focused, later: ringed(name, "light") };
    });
  assertEntries(actual, expected);
});

// As for any button the mouse focuses, forced colours paint the outline
// that's transparent elsewhere
test("under forced colours, a trigger draws a 2px outline after a mouse pick, a click outside or a key close", async () => {
  const actual = {};
  const expected = {};
  for (const name of main)
    await withPage(
      "light",
      async (page) => {
        for (const by of ["pick", "outside", "escape"]) {
          await openThenClose("mouse", by)(page, byName(name));
          actual[`${name}, ${by}`] = await page.$eval(
            byName(name),
            (element) => {
              const { outlineStyle, outlineWidth } = getComputedStyle(element);
              return `${outlineWidth} ${outlineStyle}`;
            },
          );
          expected[`${name}, ${by}`] = "2px solid";
        }
      },
      { forcedColors: "active" },
    );
  assertEntries(actual, expected);
});

// What a press did: whether a list is open, what has focus, the controls it
// clicked, and whether it followed the link
const readPress = (page) =>
  page.evaluate(
    (list) => ({
      open: !!document.querySelector(list),
      focused:
        document.activeElement?.dataset.test ??
        document.activeElement?.tagName.toLowerCase(),
      clicks: window.clicks,
      hash: location.hash,
    }),
    list,
  );
// Past the tap's `click`, and the focus Radix returns on a timer
const afterTap = async (page) => {
  await page.waitForTimeout(50);
  await settle(page);
};

// Runs `run` for each of `cases` on a page with touch, four pages at a time,
// and compares what it returns with the case's `expect`
async function checkTaps(cases) {
  const jobs = Object.entries(cases);
  const actual = {};
  const work = async () => {
    for (let job; (job = jobs.shift());) {
      const [key, { run }] = job;
      actual[key] = await withPage("light", run, { hasTouch: true });
    }
  };
  await Promise.all([work(), work(), work(), work()]);
  assertEntries(
    actual,
    Object.fromEntries(
      Object.entries(cases).map(([key, { expect }]) => [key, expect]),
    ),
  );
}

const under = {
  "an empty part of the page": undefined,
  "a link": "link",
  "a button": "button",
  "a checkbox's label": "label",
  "a text field": "field",
};
const presses = {
  "a click": (page, at) => clickAt(page, at),
  "a tap": (page, at) => tapAt(page, at),
  "a tap with no hold": (page, at) => tapAt(page, at, { hold: 0 }),
};

test("a click or a tap outside an open list only closes it, whatever is under it, and focus returns to the trigger", () =>
  checkTaps(
    Object.fromEntries(
      ["select", "select-multiple", "outline"].flatMap((name) =>
        Object.entries(under).flatMap(([what, target]) =>
          Object.entries(presses).map(([how, press]) => [
            `${name}, ${how} on ${what}`,
            {
              run: async (page) => {
                await open.tap(page, byName(name));
                await press(
                  page,
                  target ? await middleOf(page, byName(target)) : away,
                );
                await afterTap(page);
                return readPress(page);
              },
              expect: { open: false, focused: name, clicks: [], hash: "" },
            },
          ]),
        ),
      ),
    ),
  ));

test("tapping a trigger again and again opens and closes its list in turn", () =>
  checkTaps(
    Object.fromEntries(
      ["select", "outline"].map((name) => [
        name,
        {
          run: async (page) => {
            const at = await middleOf(page, byName(name));
            const states = [];
            for (let taps = 0; taps < 4; taps++) {
              await tapAt(page, at);
              await afterTap(page);
              states.push((await readPress(page)).open);
            }
            return states;
          },
          expect: [true, false, true, false],
        },
      ]),
    ),
  ));

test("in a Dialog, a tap outside an open list presses nothing in the dialog and leaves it open", () =>
  checkTaps(
    Object.fromEntries(
      ["dialog-button", undefined].map((target) => [
        target ?? "the overlay",
        {
          run: async (page) => {
            await tapAt(page, await middleOf(page, byName("show-dialog")));
            await page.waitForSelector(byName("select-in-dialog"));
            await settle(page);
            await open.tap(page, byName("select-in-dialog"));
            await tapAt(
              page,
              target ? await middleOf(page, byName(target)) : away,
            );
            await afterTap(page);
            return readPress(page);
          },
          expect: {
            open: false,
            focused: "select-in-dialog",
            clicks: [],
            hash: "",
          },
        },
      ]),
    ),
  ));

// Radix ignores a touch the browser cancels, as for a scroll, so the list
// stays open and the next tap is the one that closes it
test("only the tap that closes the list is dropped: the next one works, also after a touch that's cancelled", () =>
  checkTaps(
    Object.fromEntries(
      ["select", "outline"].flatMap((name) =>
        [[], ["touchCancel"]].map((cancelled) => [
          `${name}, ${cancelled.length ? "after a cancelled touch" : "at once"}`,
          {
            run: async (page) => {
              await open.tap(page, byName(name));
              const button = await middleOf(page, byName("button"));
              const states = [];
              for (const end of [...cancelled, "touchEnd", "touchEnd"]) {
                await tapAt(page, button, { end });
                await afterTap(page);
                states.push(await readPress(page));
              }
              return states;
            },
            expect: [
              // Focus is still in the list, a `<div>`
              ...cancelled.map(() => ({
                open: true,
                focused: "div",
                clicks: [],
              })),
              { open: false, focused: name, clicks: [] },
              { open: false, focused: "button", clicks: ["button"] },
            ].map((state) => ({ hash: "", ...state })),
          },
        ]),
      ),
    ),
  ));

test("a tap still works where a click does: outside a non-modal Dropdown, and on a control its author keeps usable while a list is open", () =>
  checkTaps(
    Object.fromEntries(
      [
        ["non-modal", "button"],
        ["select", "kept"],
        ["outline", "kept"],
      ].flatMap(([name, target]) =>
        Object.entries(presses).map(([how, press]) => [
          `${name}, ${how} on ${target}`,
          {
            run: async (page) => {
              await open.tap(page, byName(name));
              await press(page, await middleOf(page, byName(target)));
              await afterTap(page);
              const { open: isOpen, clicks } = await readPress(page);
              return { open: isOpen, clicks };
            },
            expect: { open: false, clicks: [target] },
          },
        ]),
      ),
    ),
  ));

// Radix blocks a toast too while a list is open
test("a click or a tap on a toast only closes an open list, and the next one closes the toast", () =>
  checkTaps(
    Object.fromEntries(
      ["select", "outline"].flatMap((name) =>
        Object.entries(presses).map(([how, press]) => [
          `${name}, ${how}`,
          {
            run: async (page) => {
              await tapAt(page, await middleOf(page, byName("show-toast")));
              await page.waitForSelector(byName("toast-close"));
              await open.tap(page, byName(name));
              const cross = await middleOf(page, byName("toast-close"));
              const states = [];
              for (let times = 0; times < 2; times++) {
                await press(page, cross);
                await afterTap(page);
                const { open: isOpen, clicks } = await readPress(page);
                states.push({ open: isOpen, clicks });
              }
              return states;
            },
            expect: [
              { open: false, clicks: [] },
              { open: false, clicks: ["toast-close"] },
            ],
          },
        ]),
      ),
    ),
  ));
