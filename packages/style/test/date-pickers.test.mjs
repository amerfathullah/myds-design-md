// The date pickers' triggers in Chromium's accessibility tree, at a phone's
// width (375px) and a desktop's (1280px), with the library's styles. Each
// picker renders a Dialog trigger for below `lg:` and a Popover trigger from
// `lg:` up, and the tree holds only the set the width shows. A picker named
// by a Label through `aria-labelledby`, or by `aria-label`, names each
// trigger by that label, then by what the trigger shows: DatePicker's date,
// or DateRangePicker's prefix and date, with a space between them. A hint
// `aria-describedby` names describes each trigger. A picker with none of the
// props is named by what it shows, as before. Each holds in pickers rendered
// on the client and in pickers hydrated from server HTML. A visible trigger
// still opens its calendar, and none of the naming props reaches it. The
// dialog or popover the calendar opens in is named "Choose date", or on
// DateRangePicker "Choose start date" and "Choose end date" (#169), or in
// Malay where `calendarLabel`, `fromCalendarLabel` and `toCalendarLabel` name
// it; neither `locale`, `fromLabel` / `toLabel` nor the naming props change
// it.
//
// `disabled={true}` and a `<fieldset disabled>` around a DateRangePicker
// disable its shown triggers, and so does a `disabled` array that holds
// `true`, `[true, { before: date }]`, on either picker (#231): the tree
// reports them disabled, under the names an enabled picker's have; Tab skips
// them; a click, Enter or Space opens nothing; and they take
// `default-outline`'s disabled look, with a `txt-black-disabled` prefix on
// DateRangePicker. A picker in the first `<legend>` of a `<fieldset disabled
// className="group">` stays enabled, its prefix `txt-black-500` as on any
// enabled picker.
//
// On a screen too narrow for DateRangePicker's two triggers side by side, the
// To trigger wraps under the From trigger, so the page doesn't scroll sideways.
//
// The page is date-pickers.page.jsx: the React components themselves,
// bundled with esbuild, on the stylesheet the Tailwind import compiles for
// full.css's sources.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";

import { build } from "esbuild";
import { chromium } from "playwright";

import { registryDefine } from "../../react/registry-define.mjs";
import { compile, fullCssSources } from "./compile.mjs";
import { colours } from "./field-looks.mjs";

const pageSource = fileURLToPath(
  new URL("./date-pickers.page.jsx", import.meta.url),
);
// The page imports React and the components' dependencies from where the
// components resolve them, so the bundle has one copy of React
const reactModules = fileURLToPath(
  new URL("../../react/node_modules", import.meta.url),
);

const widths = [375, 1280];
const modes = ["csr", "ssr"];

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
  html = `<!doctype html><html><head><style>${css}</style><style>*,::before,::after{transition:none!important;animation:none!important}</style></head><body class="bg-bg-white"><div id="csr"></div><div id="ssr"></div><script>${script}</script></body></html>`;
  browser = await chromium.launch();
});
after(() => browser?.close());

// Opens the page `width` px wide and runs `use` on it, once React has
// rendered it and hydrated the server's HTML. Nothing logs an error, and
// hydration keeps the server's triggers.
async function withPage(width, use) {
  const context = await browser.newContext({
    viewport: { width, height: 900 },
  });
  try {
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (["error", "warning"].includes(message.type()))
        errors.push(message.text());
    });
    await page.setContent(html);
    await page.waitForFunction(() => window.ready.length === 2);
    assert.deepEqual(
      await page.evaluate(() => ({
        recoverable: window.recoverableErrors,
        kept: window.serverTriggers.every((trigger) => trigger.isConnected),
      })),
      { recoverable: [], kept: true },
    );
    const result = await use(page);
    assert.deepEqual(errors, []);
    return result;
  } finally {
    await context.close();
  }
}

// The buttons in the field `<mode>-<field>` that Chromium's accessibility
// tree holds, as each one's number among the field's triggers, its name, its
// description and whether it's disabled
async function treeButtons(page, mode, field) {
  const client = await page.context().newCDPSession(page);
  try {
    const {
      result: { objectId },
    } = await client.send("Runtime.evaluate", {
      expression: `document.querySelector('[data-test="${mode}-${field}"]')`,
    });
    const { nodes } = await client.send("Accessibility.queryAXTree", {
      objectId,
      role: "button",
    });
    const buttons = [];
    for (const node of nodes.filter((node) => !node.ignored)) {
      const { object } = await client.send("DOM.resolveNode", {
        backendNodeId: node.backendDOMNodeId,
      });
      const {
        result: { value: trigger },
      } = await client.send("Runtime.callFunctionOn", {
        objectId: object.objectId,
        functionDeclaration:
          "function () { return [...this.closest('[data-test]').querySelectorAll('button')].indexOf(this); }",
        returnByValue: true,
      });
      buttons.push({
        trigger,
        name: node.name?.value,
        description: node.description?.value ?? "",
        disabled:
          node.properties?.some(
            ({ name, value }) => name === "disabled" && value.value === true,
          ) ?? false,
      });
    }
    return buttons;
  } finally {
    await client.detach();
  }
}

// The trigger numbers each width shows: DatePicker its dialog's trigger
// below `lg:` and its popover's from `lg:` up; DateRangePicker its dialogs'
// From and To triggers, then its popovers'
const shown = {
  375: { date: [0], range: [0, 1] },
  1280: { date: [1], range: [2, 3] },
};

// The fields on the page, in the page's order, each a picker in a `<div
// data-test>`: which picker it is, whether its triggers are disabled, and
// what its shown triggers are named and described by. A disabled picker's
// triggers are named as an enabled one's.
const fields = {
  "date-labelled": {
    picker: "date",
    triggers: [["Date of birth 30 Oct 2026", "No earlier than 1 January 1950"]],
  },
  "date-aria-label": {
    picker: "date",
    triggers: [["Tarikh lahir 30 Okt 2026", ""]],
    calendars: ["Pilih tarikh"],
  },
  "date-unnamed": { picker: "date", triggers: [["30 Oct 2026", ""]] },
  "date-disabled-array": {
    picker: "date",
    disabled: true,
    triggers: [["Date of birth 30 Oct 2026", "No earlier than 1 January 1950"]],
  },
  "range-labelled": {
    picker: "range",
    triggers: [
      ["Travel dates From: 01 Oct 2026", "Up to 30 days"],
      ["Travel dates To: 30 Oct 2026", "Up to 30 days"],
    ],
  },
  "range-aria-label": {
    picker: "range",
    triggers: [
      ["Tarikh perjalanan Dari: 01 Okt 2026", ""],
      ["Tarikh perjalanan Hingga: 30 Okt 2026", ""],
    ],
    calendars: ["Pilih tarikh mula", "Pilih tarikh akhir"],
  },
  "range-from-to": {
    picker: "range",
    triggers: [
      ["Stay Check-in: 01 Oct 2026", ""],
      ["Stay Check-out: 30 Oct 2026", ""],
    ],
  },
  "range-unnamed": {
    picker: "range",
    triggers: [
      ["From: 01 Oct 2026", ""],
      ["To: 30 Oct 2026", ""],
    ],
  },
  "range-disabled": {
    picker: "range",
    disabled: true,
    triggers: [
      ["Travel dates From: 01 Oct 2026", "Up to 30 days"],
      ["Travel dates To: 30 Oct 2026", "Up to 30 days"],
    ],
  },
  "range-disabled-array": {
    picker: "range",
    disabled: true,
    triggers: [
      ["Travel dates From: 01 Oct 2026", "Up to 30 days"],
      ["Travel dates To: 30 Oct 2026", "Up to 30 days"],
    ],
  },
  "range-in-disabled-fieldset": {
    picker: "range",
    disabled: true,
    triggers: [
      ["Travel dates From: 01 Oct 2026", ""],
      ["Travel dates To: 30 Oct 2026", ""],
    ],
  },
  "range-in-legend": {
    picker: "range",
    triggers: [
      ["Travel dates From: 01 Oct 2026", ""],
      ["Travel dates To: 30 Oct 2026", ""],
    ],
  },
};

// The fields whose triggers are disabled
const disabledFields = Object.keys(fields).filter(
  (field) => fields[field].disabled,
);

// The names of the dialogs and popovers each picker's calendars open in,
// where a field's `calendars` doesn't rename them: in the order of the
// picker's shown triggers, DatePicker's one, and DateRangePicker's From and
// To
const defaultCalendars = {
  date: ["Choose date"],
  range: ["Choose start date", "Choose end date"],
};

// The role and name of each dialog Chromium's accessibility tree holds on
// `page`
async function treeDialogs(page) {
  const client = await page.context().newCDPSession(page);
  try {
    const {
      result: { objectId },
    } = await client.send("Runtime.evaluate", { expression: "document.body" });
    const { nodes } = await client.send("Accessibility.queryAXTree", {
      objectId,
      role: "dialog",
    });
    return nodes
      .filter((node) => !node.ignored)
      .map((node) => ({ role: node.role?.value, name: node.name?.value }));
  } finally {
    await client.detach();
  }
}

// The number of dialogs and popovers open on `page`
const openCount = (page) =>
  page.evaluate(() => document.querySelectorAll('[role="dialog"]').length);

// A trigger's look at rest, enabled or disabled: `default-outline`'s, but for
// the `bg-black-500` border of an enabled one (#582), with the colour of its
// "From:" / "To:" prefix on DateRangePicker. `pointer` is the cursor index.css
// gives every enabled button.
const { light } = colours;
const looks = {
  enabled: {
    colour: light["txt-black-700"],
    background: light["bg-white"],
    border: light["bg-black-500"],
    cursor: "pointer",
    prefix: light["txt-black-500"],
  },
  disabled: {
    colour: light["txt-black-disabled"],
    background: light["bg-white-disabled"],
    border: light.transparent,
    cursor: "not-allowed",
    prefix: light["txt-black-disabled"],
  },
};

for (const width of widths) {
  test(`at ${width}px, the tree holds only the shown triggers, each named by the label then what it shows, described by the hint, and disabled only if its picker is`, () =>
    withPage(width, async (page) => {
      const actual = {};
      const want = {};
      for (const mode of modes) {
        for (const [
          field,
          { picker, disabled = false, triggers: names },
        ] of Object.entries(fields)) {
          actual[`${mode} ${field}`] = await treeButtons(page, mode, field);
          const triggers = shown[width][picker];
          want[`${mode} ${field}`] = names.map(
            ([name, description], index) => ({
              trigger: triggers[index],
              name,
              description,
              disabled,
            }),
          );
        }
      }
      assert.deepEqual(actual, want);
    }));

  test(`at ${width}px, a shown trigger opens its calendar, and no naming prop reaches it`, () =>
    withPage(width, async (page) => {
      const actual = {};
      for (const mode of modes) {
        for (const field of [
          "date-labelled",
          "range-labelled",
          "range-in-legend",
        ]) {
          const [trigger] = shown[width][fields[field].picker];
          await page
            .locator(`[data-test="${mode}-${field}"] button`)
            .nth(trigger)
            .click();
          actual[`${mode} ${field}`] = await page.evaluate((mode) => {
            const open = [...document.querySelectorAll('[role="dialog"]')];
            const ids = ["dob", "dob-hint", "travel", "travel-hint"].map(
              (id) => `${mode}-${id}`,
            );
            // The elements in the open dialogs and popovers that carry one
            // of the field's naming props, as "<tag> <attribute>"
            const naming = open
              .flatMap((dialog) => [dialog, ...dialog.querySelectorAll("*")])
              .flatMap((element) =>
                ["aria-labelledby", "aria-describedby"]
                  .filter((name) =>
                    (element.getAttribute(name) ?? "")
                      .split(/\s+/)
                      .some((id) => ids.includes(id)),
                  )
                  .map((name) => `${element.tagName.toLowerCase()} ${name}`),
              );
            return {
              open: open.length,
              calendars: open.filter((dialog) => dialog.querySelector("[lang]"))
                .length,
              naming,
            };
          }, mode);
          await page.keyboard.press("Escape");
          await page.waitForFunction(
            () => document.querySelectorAll('[role="dialog"]').length === 0,
          );
        }
      }
      const opened = { open: 1, calendars: 1, naming: [] };
      assert.deepEqual(actual, {
        "csr date-labelled": opened,
        "csr range-labelled": opened,
        "csr range-in-legend": opened,
        "ssr date-labelled": opened,
        "ssr range-labelled": opened,
        "ssr range-in-legend": opened,
      });
    }));

  test(`at ${width}px, each shown trigger opens its calendar in a dialog the tree names "Choose date", "Choose start date" or "Choose end date", unless the picker renames it`, () =>
    withPage(width, async (page) => {
      const actual = {};
      const want = {};
      for (const mode of modes) {
        for (const [field, { picker, disabled, calendars }] of Object.entries(
          fields,
        )) {
          if (disabled) continue;
          const triggers = shown[width][picker];
          const names = calendars ?? defaultCalendars[picker];
          for (const [index, trigger] of triggers.entries()) {
            const key = `${mode} ${field} ${trigger}`;
            await page
              .locator(`[data-test="${mode}-${field}"] button`)
              .nth(trigger)
              .click();
            await page.waitForFunction(
              () => document.querySelectorAll('[role="dialog"]').length === 1,
            );
            actual[key] = await treeDialogs(page);
            want[key] = [{ role: "dialog", name: names[index] }];
            await page.keyboard.press("Escape");
            await page.waitForFunction(
              () => document.querySelectorAll('[role="dialog"]').length === 0,
            );
          }
        }
      }
      assert.deepEqual(actual, want);
    }));

  test(`at ${width}px, Tab reaches every shown trigger but a disabled picker's`, () =>
    withPage(width, async (page) => {
      // Each element Tab focuses, from the top of the page until focus
      // leaves it or comes round again, as "<mode>-<field> <trigger>"
      const reached = [];
      for (let presses = 0; presses < 100; presses++) {
        await page.keyboard.press("Tab");
        const focused = await page.evaluate(() => {
          const element = document.activeElement;
          if (!element || element === document.body) return null;
          const field = element.closest("[data-test]");
          if (!field) return element.outerHTML;
          const trigger = [...field.querySelectorAll("button")].indexOf(
            element,
          );
          return `${field.dataset.test} ${trigger}`;
        });
        if (focused === null || focused === reached[0]) break;
        reached.push(focused);
      }
      assert.deepEqual(
        reached,
        modes.flatMap((mode) =>
          Object.entries(fields).flatMap(([field, { picker, disabled }]) =>
            disabled
              ? []
              : shown[width][picker].map(
                  (trigger) => `${mode}-${field} ${trigger}`,
                ),
          ),
        ),
      );
    }));

  test(`at ${width}px, a disabled picker's shown triggers don't open on a click, Enter or Space`, () =>
    withPage(width, async (page) => {
      const triggers = modes.flatMap((mode) =>
        disabledFields.flatMap((field) =>
          shown[width][fields[field].picker].map((trigger) => ({
            key: `${mode} ${field} ${trigger}`,
            button: page
              .locator(`[data-test="${mode}-${field}"] button`)
              .nth(trigger),
          })),
        ),
      );
      const actual = {};
      // Every click first: a Space on the page scrolls it, and a click
      // during that scroll could land on another element
      for (const { key, button } of triggers) {
        // A plain click() waits for the trigger to be enabled
        await button.click({ force: true });
        actual[key] = { clicked: await openCount(page) };
        if (actual[key].clicked) await page.keyboard.press("Escape");
      }
      // A disabled button can't take focus, so Enter and Space can't reach
      // it
      for (const { key, button } of triggers) {
        actual[key].focused = await button.evaluate((element) => {
          document.activeElement?.blur();
          element.focus();
          return element === document.activeElement;
        });
        await page.keyboard.press("Enter");
        await page.keyboard.press("Space");
        actual[key].keyed = await openCount(page);
        if (actual[key].keyed) await page.keyboard.press("Escape");
      }
      assert.deepEqual(
        actual,
        Object.fromEntries(
          triggers.map(({ key }) => [
            key,
            { clicked: 0, focused: false, keyed: 0 },
          ]),
        ),
      );
    }));

  test(`at ${width}px, a disabled picker's shown triggers take default-outline's disabled look and dim DateRangePicker's prefix, and an enabled picker's don't`, () =>
    withPage(width, async (page) => {
      const actual = {};
      const want = {};
      for (const mode of modes) {
        for (const field of [
          "date-labelled",
          "date-disabled-array",
          "range-labelled",
          "range-disabled",
          "range-disabled-array",
          "range-in-disabled-fieldset",
          "range-in-legend",
        ]) {
          const { picker, disabled } = fields[field];
          for (const trigger of shown[width][picker]) {
            actual[`${mode} ${field} ${trigger}`] = await page
              .locator(`[data-test="${mode}-${field}"] button`)
              .nth(trigger)
              .evaluate((button) => {
                const style = getComputedStyle(button);
                // DatePicker's triggers have no prefix
                const prefix = button.querySelector('[id$="-prefix"]');
                return {
                  colour: style.color,
                  background: style.backgroundColor,
                  border: style.borderColor,
                  cursor: style.cursor,
                  ...(prefix && { prefix: getComputedStyle(prefix).color }),
                };
              });
            const { prefix, ...look } =
              looks[disabled ? "disabled" : "enabled"];
            want[`${mode} ${field} ${trigger}`] =
              picker === "range" ? { ...look, prefix } : look;
          }
        }
      }
      assert.deepEqual(actual, want);
    }));
}

test("at 320px, DateRangePicker's To trigger wraps under its From trigger, and neither is wider than the page", () =>
  withPage(320, async (page) => {
    for (const field of ["range-aria-label", "range-from-to"]) {
      const [from, to] = await Promise.all(
        shown[375].range.map((trigger) =>
          page
            .locator(`[data-test="csr-${field}"] button`)
            .nth(trigger)
            .boundingBox(),
        ),
      );
      assert.ok(to.y >= from.y + from.height, `${field}: To is below From`);
      for (const { x, width } of [from, to])
        assert.ok(x >= 16 && x + width <= 304, `${field}: inside its field`);
    }
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth),
      320,
    );
  }));
