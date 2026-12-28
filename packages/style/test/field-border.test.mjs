// Every enabled field shows in normal colours by a 1px `bg-black-500` border,
// `bg-black-700` while hovered on the fields with a hover border, at 3:1 or
// more against the page in light and dark (#582): Input, TextArea, DateField,
// TimeField, InputOTP's slots, SearchBar, the `outline` Select trigger, and
// DatePicker's and DateRangePicker's triggers. Input's addons draw their
// dividers in its border's colour. An invalid field's border is
// `bg-danger-600`, also at 3:1 or more, which on Input is one red line with no
// grey beside it. Disabled fields, other `default-outline` Buttons and a
// `ghost` Select trigger keep the borders they had before.
//
// The page is field-border.page.jsx: the React components themselves, bundled
// with esbuild, on the stylesheet the Tailwind import compiles for full.css's
// sources, and on full.css. The other looks of each field are
// input-states', field-states', input-otp-states', search-bar-states',
// select-dropdown-disabled's and date-pickers'.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";

import { build } from "esbuild";
import { chromium } from "playwright";

import { registryDefine } from "../../react/registry-define.mjs";
import { compile, compileFull, fullCssSources } from "./compile.mjs";
import { colours } from "./field-looks.mjs";

const pageSource = fileURLToPath(
  new URL("./field-border.page.jsx", import.meta.url),
);
// The page imports React and the components' dependencies from where the
// components resolve them, so the bundle has one copy of React
const reactModules = fileURLToPath(
  new URL("../../react/node_modules", import.meta.url),
);

// The stylesheet a Tailwind consumer compiles from the library's sources, and
// full.css
const stylesheets = {
  "the Tailwind import": () =>
    compile(`${fullCssSources()}\n@source "${pageSource}";`),
  "full.css": () => compileFull(`@source "${pageSource}";`),
};
const themes = ["light", "dark"];

let browser;
// What readBorders, readInputs, readEdges and readFocused read, each Input's
// corners under forced colours, an invalid Input's edges while a button in each
// of its addons has focus, and the page's colour, in each theme, under
// each stylesheet
const borders = {};
const inputs = {};
const edges = {};
const focused = {};
const corners = {};
const lifted = {};
const pages = {};
before(async () => {
  const bundle = await build({
    entryPoints: [pageSource],
    bundle: true,
    write: false,
    format: "iife",
    jsx: "automatic",
    nodePaths: [reactModules],
    define: { ...registryDefine, "process.env.NODE_ENV": '"production"' },
    logLevel: "silent",
  });
  const script = bundle.outputFiles[0].text.replaceAll(
    "</script",
    "<\\/script",
  );
  browser = await chromium.launch();
  await Promise.all(
    Object.entries(stylesheets).map(async ([entry, stylesheet]) => {
      const css = await stylesheet();
      await Promise.all(
        themes.map(async (theme) => {
          const where = `${entry}: ${theme}`;
          // The pickers show their popover's triggers from 1024px, and their
          // dialog's below it
          const page = await browser.newPage({
            viewport: { width: 1280, height: 900 },
            deviceScaleFactor: pixelRatio,
          });
          const errors = [];
          page.on("pageerror", (error) => errors.push(error.message));
          // Transitions off, so each state reads as it ends
          await page.setContent(
            `<!doctype html><html><head><style>${css}</style><style>*,::before,::after{transition:none!important;caret-color:transparent!important}</style></head><body class="bg-bg-white"><div id="root"></div><script>${script}</script></body></html>`,
          );
          // ThemeProvider sets the theme as it mounts, so this comes after
          await page.waitForSelector("html.light [data-control]");
          await page.evaluate(
            (theme) => (document.documentElement.className = theme),
            theme,
          );
          inputs[where] = await page.evaluate(readInputs);
          edges[where] = await readEdges(page, theme);
          focused[where] = await page.evaluate(readFocused);
          lifted[where] = {};
          for (const name of ["Pilih", "Salin"]) {
            await page
              .locator('[data-control^="invalid input"] button', {
                hasText: name,
              })
              .focus();
            const reading = await readEdges(
              page,
              theme,
              '[data-control^="invalid input"]',
            );
            lifted[where][name] = Object.values(reading)[0].edges;
          }
          borders[where] = await readBorders(page);
          await page.emulateMedia({ forcedColors: "active" });
          corners[where] = await page.evaluate(readCorners);
          await page.emulateMedia({ forcedColors: "none" });
          await page.setViewportSize({ width: 800, height: 900 });
          for (const [name, reading] of Object.entries(
            await readBorders(
              page,
              '[data-control^="date "][data-control*="picker"]',
            ),
          ))
            borders[where][`${name}, narrow`] = reading;
          pages[where] = await page.evaluate(
            () => getComputedStyle(document.body).backgroundColor,
          );
          assert.deepEqual(errors, []);
          await page.close();
        }),
      );
    }),
  );
});
after(() => browser?.close());

// The elements that draw each kind of control's border: of a picker's
// triggers, the shown ones
const drawnBy = {
  "date field": ":scope > div",
  "time field": ":scope > div",
  input: ":scope > div",
  "input with addons": ":scope > div",
  "input with one addon": ":scope > div",
  "input with a disabled control in its addon": ":scope > div",
  textarea: "textarea",
  otp: "[data-otp-slot]",
  "search bar": "div:has(> input)",
};
const kindOf = (name) => name.split(",")[0];

// Each control's border, at rest, hovered and focused, by its name: such as
// "1px solid rgb(107, 107, 116)", or each of its elements' if they differ
async function readBorders(page, boxes = "[data-control]") {
  const readings = {};
  for (const box of await page.locator(boxes).all()) {
    const name = await box.getAttribute("data-control");
    const read = () =>
      box.evaluate(
        (element, selector) => [
          ...new Set(
            [...element.querySelectorAll(selector)]
              .filter((part) => part.checkVisibility())
              .map((part) => {
                const { borderStyle, borderWidth, borderColor } =
                  getComputedStyle(part);
                return `${borderWidth} ${borderStyle} ${borderColor}`;
              }),
          ),
        ],
        drawnBy[kindOf(name)] ?? "button",
      );
    const only = (values) => (values.length === 1 ? values[0] : values);
    await page.mouse.move(0, 0);
    const rest = only(await read());
    // Hovers the first element alone, so a control of several reads each
    const first = box
      .locator(drawnBy[kindOf(name)] ?? "button:visible")
      .first();
    await first.scrollIntoViewIfNeeded();
    const { x, y, height } = await first.boundingBox();
    // The mouse, not `hover()`, which waits for a disabled control to enable
    await page.mouse.move(x + 4, y + height / 2);
    readings[name] = { rest, hovered: (await read())[0] };
  }
  return readings;
}

// Runs in the page: inside each Input the page names, the borders of its
// <input> and of its addons' dividers against it, which the wrapper's border
// that readBorders reads goes around
const readInputs = () =>
  Object.fromEntries(
    [...document.querySelectorAll('[data-control^="input"]')].map((box) => {
      const [row] = box.firstElementChild.children;
      const field = row.querySelector(":scope > div > input[aria-label=Medan]");
      const addons = [...row.children].filter((part) => !part.contains(field));
      const side = (part, name) => {
        const style = getComputedStyle(part);
        return `${style[`border${name}Width`]} ${style[`border${name}Style`]} ${style[`border${name}Color`]}`;
      };
      return [
        box.dataset.control,
        {
          field: side(field, "Top"),
          dividers: addons.map((addon, i) => side(addon, i ? "Left" : "Right")),
        },
      ];
    }),
  );

// Runs in the page: the border of each enabled, invalid field while its
// native element has focus. On Input it's the <input>'s own, as the focus
// ring covers its wrapper's.
const readFocused = () =>
  Object.fromEntries(
    [...document.querySelectorAll('[data-control$=", enabled, invalid"]')].map(
      (box) => {
        const native = box.querySelector("textarea, input[aria-label=Medan]");
        native.focus();
        const kind = box.dataset.control.split(",")[0];
        const part = kind.endsWith(" field")
          ? native.parentElement
          : kind === "otp"
            ? box.querySelector("[data-otp-slot]")
            : native;
        const { borderWidth, borderStyle, borderColor } =
          getComputedStyle(part);
        native.blur();
        return [
          box.dataset.control,
          `${borderWidth} ${borderStyle} ${borderColor}`,
        ];
      },
    ),
  );

// The radius of each enabled Input's <input>, by its name
function readCorners() {
  return Object.fromEntries(
    [...document.querySelectorAll('[data-control^="input"]')]
      .filter(({ dataset }) => /, enabled, /.test(dataset.control))
      .map((control) => [
        control.dataset.control,
        getComputedStyle(control.querySelector("input")).borderRadius,
      ]),
  );
}

// How each Input in a control `selector` matches, each enabled one unless
// given, is drawn around its <input>, by its name: `edges`,
// the colours across the middle of each edge that aren't the page's colour,
// which is the fill's too; `grey`, how far the least red pixel of the <input>
// and the 1px line around it, corners included, is from any blend of the
// invalid border's red and the page; and the Input's `size`. The page's pixel
// ratio is 3, as many phones' is, which shows at the corners what 1 blends.
const pixelRatio = 3;
async function readEdges(
  page,
  theme,
  selector = '[data-control^="input"][data-control*=" enabled, "]',
) {
  const { boxes, clip } = await page.evaluate((selector) => {
    // `clip` is in the viewport, which focusing a control may have scrolled.
    // `instant`, as the stylesheets' smooth scrolling would still be under way
    // when the boxes are measured.
    scrollTo({ top: 0, behavior: "instant" });
    const inputs = [...document.querySelectorAll(selector)];
    const rects = inputs.map((box) => box.getBoundingClientRect());
    const clip = {
      x: 0,
      y: Math.floor(Math.min(...rects.map(({ top }) => top))),
      width: innerWidth,
    };
    clip.height =
      Math.ceil(Math.max(...rects.map(({ bottom }) => bottom))) - clip.y;
    const boxes = inputs.map((box) => {
      const field = box
        .querySelector("input[aria-label=Medan]")
        .getBoundingClientRect();
      const { width, height } = box.firstElementChild.getBoundingClientRect();
      return {
        name: box.dataset.control,
        size: `${width}x${height}`,
        // The Input's border, or an addon's divider, is the 1px around it
        left: field.left - 1,
        top: field.top - 1 - clip.y,
        right: field.right + 1,
        bottom: field.bottom + 1 - clip.y,
      };
    });
    return { boxes, clip };
  }, selector);
  const png = await page.screenshot({ clip, fullPage: true });
  return page.evaluate(
    async ({ boxes, png, pixelRatio, red }) => {
      const image = new Image();
      image.src = `data:image/png;base64,${png}`;
      await image.decode();
      const canvas = document.createElement("canvas");
      canvas.width = image.width;
      canvas.height = image.height;
      const context = canvas.getContext("2d", { willReadFrequently: true });
      context.drawImage(image, 0, 0);
      const pixels = (x, y, width, height) => {
        const { data } = context.getImageData(x, y, width, height);
        return Array.from({ length: width * height }, (_, i) => [
          ...data.subarray(i * 4, i * 4 + 3),
        ]);
      };
      const blank = getComputedStyle(document.body)
        .backgroundColor.match(/\d+/g)
        .map(Number);
      // The colours in a strip that aren't the page's, without repeats
      const drawn = (...strip) => [
        ...new Set(
          pixels(...strip)
            .filter((rgb) => rgb.some((channel, i) => channel !== blank[i]))
            .map((rgb) => `rgb(${rgb.join(", ")})`),
        ),
      ];
      // How far a colour is from every blend of `red` and the page's, which
      // are all that a red line alone draws
      const offRed = (rgb) => {
        const along = red.map((channel, i) => channel - blank[i]);
        const from = rgb.map((channel, i) => channel - blank[i]);
        const dot = (a, b) => a.reduce((sum, v, i) => sum + v * b[i], 0);
        const share = dot(from, along) / dot(along, along);
        return Math.hypot(...from.map((v, i) => v - share * along[i]));
      };
      return Object.fromEntries(
        boxes.map(({ name, size, ...box }) => {
          // The whole CSS pixels in the box. An addon's text can put its
          // edge between two, and Chromium draws the line from one of them,
          // so the wrapper's own border can show in the part of a pixel left.
          const left = Math.ceil(box.left) * pixelRatio;
          const top = Math.ceil(box.top) * pixelRatio;
          const right = Math.floor(box.right) * pixelRatio;
          const bottom = Math.floor(box.bottom) * pixelRatio;
          const x = Math.round((left + right) / 2);
          const y = Math.round((top + bottom) / 2);
          // From 4px outside the line to 4px inside it
          const out = 4 * pixelRatio;
          const across = 9 * pixelRatio;
          return [
            name,
            {
              size,
              edges: [
                drawn(x, top - out, 1, across),
                drawn(right + out - across, y, across, 1),
                drawn(x, bottom + out - across, 1, across),
                drawn(left - out, y, across, 1),
              ],
              grey: pixels(left, top, right - left, bottom - top).reduce(
                (most, rgb) => Math.max(most, offRed(rgb)),
                0,
              ),
            },
          ];
        }),
      );
    },
    {
      boxes,
      png: png.toString("base64"),
      pixelRatio,
      red: rgbOf(danger[theme]),
    },
  );
}

// The readings of the controls `names`, in each theme under every stylesheet
const read = (names, from = borders) =>
  Object.fromEntries(
    Object.entries(from).map(([where, readings]) => [
      where,
      Object.fromEntries(names.map((name) => [name, readings[name]])),
    ]),
  );
// What `expected` gives for each name in each theme, under every stylesheet
const inEachTheme = (names, expected) =>
  Object.fromEntries(
    Object.keys(borders).map((where) => [
      where,
      Object.fromEntries(
        names.map((name) => [name, expected(where.split(": ")[1], name)]),
      ),
    ]),
  );
// The names of the controls the page renders that match `pattern`
const matching = (pattern) =>
  Object.keys(Object.values(borders)[0]).filter((name) => pattern.test(name));

const transparent = "1px solid rgba(0, 0, 0, 0)";
const solid = (theme, token) => `1px solid ${colours[theme][token]}`;
const byTheme = (of) =>
  Object.fromEntries(themes.map((theme) => [theme, of(theme)]));
const strong = byTheme((theme) => ({
  rest: solid(theme, "bg-black-500"),
  hovered: solid(theme, "bg-black-700"),
}));

// The fields whose border turns stronger while hovered
const hovers =
  /^(search bar|select|theme switch|date picker|date range picker)/;

// The [r, g, b] in a computed border or background
const rgbOf = (value) =>
  value
    .match(/rgb\((\d+), (\d+), (\d+)\)/)
    .slice(1)
    .map(Number);

// WCAG 2.x relative luminance of an [r, g, b]
function luminance(rgb) {
  const [r, g, b] = rgb.map((channel) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
// WCAG 2.x contrast ratio between two colours
function contrast(a, b) {
  const [lighter, darker] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (lighter + 0.05) / (darker + 0.05);
}
// Asserts that each border of `names` is at 3:1 or more against the page
function assertSeen(names) {
  for (const [where, readings] of Object.entries(borders))
    for (const name of names)
      for (const [state, border] of Object.entries(readings[name])) {
        const ratio = contrast(rgbOf(border), rgbOf(pages[where]));
        assert.ok(ratio >= 3, `${name}, ${state} (${where}): ${ratio}:1`);
      }
}

test("an enabled, valid field has a 1px border at 3:1 or more against the page, bg-black-500 at rest and, on a field with a hover border, bg-black-700 hovered, at every size, in both themes", () => {
  const names = [
    ...matching(/, enabled, valid/),
    "input with a disabled control in its addon",
  ];
  // Ten fields in three sizes, InputOTP and ThemeSwitch in one, the two
  // pickers again in a narrow window, and the Input above
  assert.equal(names.length, 10 * 3 + 2 + 2 * 3 + 1);
  assert.deepEqual(
    read(names),
    inEachTheme(names, (theme, name) => ({
      rest: strong[theme].rest,
      hovered: strong[theme][hovers.test(name) ? "hovered" : "rest"],
    })),
  );
  assertSeen(names);
});

// The dividers of the Input `name`, one for each of its addons
const dividersOf = (name, border) =>
  Array(!name.includes("addon") ? 0 : name.includes("one addon") ? 1 : 2).fill(
    border,
  );

test("an enabled, valid Input's addon dividers take its border's colour, whatever its addons hold, in both themes", () => {
  const names = [
    ...matching(/^input.*, enabled, valid$/),
    "input with a disabled control in its addon",
  ];
  assert.equal(names.length, 3 * 3 + 1);
  assert.deepEqual(
    read(names, inputs),
    inEachTheme(names, (theme, name) => ({
      field: transparent,
      dividers: dividersOf(name, strong[theme].rest),
    })),
  );
});

test("an invalid Input's red line stays whole while a control in either addon has focus, in both themes", () => {
  for (const [where, reading] of Object.entries(lifted)) {
    const line = [danger[where.split(": ")[1]].replace("1px solid ", "")];
    const whole = [line, line, line, line];
    assert.deepEqual(reading, { Pilih: whole, Salin: whole }, where);
  }
});

test("under forced colours, which draw no shadow, an invalid Input's field keeps a valid one's corners", () => {
  for (const [where, reading] of Object.entries(corners))
    for (const [name, radius] of Object.entries(reading))
      assert.equal(
        radius,
        reading[name.replace(/invalid$/, "valid")],
        `${name} (${where})`,
      );
});

const same = (border) => ({ rest: border, hovered: border });

const danger = byTheme((theme) => solid(theme, "bg-danger-600"));

test("an enabled, invalid field has a 1px bg-danger-600 border at 3:1 or more against the page, at rest, hovered and focused, at every size, in both themes", () => {
  const names = matching(/, enabled, invalid$/);
  // Six fields in three sizes, and InputOTP
  assert.equal(names.length, 6 * 3 + 1);
  assert.deepEqual(
    read(names, focused),
    inEachTheme(names, (theme) => danger[theme]),
  );
  // At rest, an Input's is drawn around its <input>: see the test below
  const others = names.filter((name) => !name.startsWith("input"));
  assert.equal(others.length, 3 * 3 + 1);
  assert.deepEqual(
    read(others),
    inEachTheme(others, (theme) => same(danger[theme])),
  );
  assertSeen(others);
});

test("an enabled, invalid Input draws one red line around its field, with no grey beside it or at its corners, and is the size of a valid one, with and without addons, in both themes", () => {
  const names = matching(/^input( with (addons|one addon))?, .*, enabled, /);
  assert.equal(names.length, 3 * 3 * 2);
  const colourOf = (border) => border.replace("1px solid ", "");
  for (const [where, reading] of Object.entries(read(names, edges))) {
    const theme = where.split(": ")[1];
    for (const name of names) {
      const valid = name.replace("invalid", "valid");
      const line = [
        colourOf(name === valid ? strong[theme].rest : danger[theme]),
      ];
      const { size, edges, grey } = reading[name];
      assert.deepEqual(edges, [line, line, line, line], `${name} (${where})`);
      // The browser blends a curve's edges, so at a rounded corner a few
      // pixels hold a trace of the grey under the red
      if (name !== valid)
        assert.ok(
          grey < reading[valid].grey / 2,
          `${name}'s grey, of a valid one's ${reading[valid].grey} (${where}): ${grey}`,
        );
      assert.equal(size, reading[valid].size, `${name}'s size (${where})`);
    }
  }
});

// main's borders (bdfbab4), before #582, measured in this harness
const faint = byTheme((theme) => ({
  rest: solid(theme, "otl-gray-200"),
  hovered: solid(theme, "otl-gray-300"),
  invalid: solid(theme, "otl-danger-300"),
}));
test("a disabled field's border is as faint as on main, valid or invalid, at rest and hovered, by the prop and in a disabled fieldset, in both themes", () => {
  const names = matching(/, (disabled|fieldset), (valid|invalid)/);
  // By the prop and by a fieldset: ten fields in three sizes, six of them
  // invalid too, InputOTP valid and invalid, and the two pickers again in a
  // narrow window
  assert.equal(names.length, 2 * (10 * 3 + 6 * 3 + 2 + 2 * 3));
  assert.deepEqual(
    read(names),
    inEachTheme(names, (theme, name) => {
      const { rest, hovered, invalid } = faint[theme];
      if (/^(select|date picker|date range picker),/.test(name))
        return same(transparent);
      if (name.startsWith("search bar")) return { rest, hovered };
      // An invalid Input's own <input> turns red, inside its wrapper's border
      return same(
        name.endsWith(", invalid") && !name.startsWith("input")
          ? invalid
          : rest,
      );
    }),
  );
  const inputNames = names.filter((name) => name.startsWith("input"));
  assert.deepEqual(
    read(inputNames, inputs),
    inEachTheme(inputNames, (theme, name) => ({
      field: name.endsWith(", invalid") ? faint[theme].invalid : transparent,
      dividers: dividersOf(name, faint[theme].rest),
    })),
  );
});

test("a default-outline Button that isn't a picker's trigger, and a ghost Select trigger, have the same border as on main, in both themes", () => {
  const names = matching(/^(button|ghost select), /);
  assert.equal(names.length, 4);
  assert.deepEqual(
    read(names),
    inEachTheme(names, (theme, name) =>
      name === "button, enabled"
        ? { rest: faint[theme].rest, hovered: faint[theme].hovered }
        : same(transparent),
    ),
  );
});
