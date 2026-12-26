// SearchBarInput's `aria-expanded` and `aria-controls` in Chromium, after
// hydration (#204, #369). Server HTML renders each input collapsed, naming
// nothing, and hydration matches it: no recoverable error, nothing logged,
// and the server's inputs, panels and listboxes kept. So are the nodes inside
// <Suspense> boundaries in the bar, with or without an `id` on its panel, and
// no fallback shows, even for a boundary that stays pending in the browser:
// React 18.3 client-renders a boundary that gets an update before it has
// hydrated, as a change to SearchBar's context value would be. Then, before
// the browser paints, each input is expanded only while a listbox is
// displayed, and its `aria-controls` names its own bar's listbox while one is
// mounted, else its panel, else nothing.
// axe-core 4.14.1 then finds no `aria-valid-attr-value`, `aria-required-attr`
// or `scrollable-region-focusable` violation, with no panel, a closed panel
// with a list, an open panel whose list scrolls, an open panel showing only
// "No results found", and two bars. Other rules' violations are reported as
// diagnostics, not failures. In the docs' controlled composition, typing,
// ArrowDown and ArrowUp keep `aria-activedescendant` inside the element
// `aria-controls` names, and a query with no matches leaves the input
// collapsed with none. Its results stay open while focus is in the bar, so a
// click on a result or on Clear lands, close on Escape until the query
// changes (#404, #407), and "No results found" reaches a status region that's
// there from load (#401).
//
// The page is search-bar-wiring.page.jsx: the React components themselves,
// rendered to HTML in Node by search-bar-wiring.server.jsx, then bundled
// with esbuild and hydrated in Chromium, on the stylesheet the Tailwind
// import compiles for full.css's sources. Both halves run React's
// development build, so the test sees its warnings, from one copy of React:
// the components' own, or the one whose `react` and `react-dom` packages are
// in the directory MYDS_REACT_MODULES names, e.g. React 18.3.1's:
//   MYDS_REACT_MODULES=/path/to/node_modules node --test test/search-bar-wiring.test.mjs
import assert from "node:assert/strict";
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";
import { format } from "node:util";

import { build } from "esbuild";
import { chromium } from "playwright";

import { registryDefine } from "../../react/registry-define.mjs";
import { compile, fullCssSources } from "./compile.mjs";

const pageSource = fileURLToPath(
  new URL("./search-bar-wiring.page.jsx", import.meta.url),
);
const serverSource = fileURLToPath(
  new URL("./search-bar-wiring.server.jsx", import.meta.url),
);
// The directory React and React DOM come from
const reactModules = process.env.MYDS_REACT_MODULES
  ? path.resolve(process.env.MYDS_REACT_MODULES)
  : fileURLToPath(new URL("../../react/node_modules", import.meta.url));
const reactVersion = JSON.parse(
  fs.readFileSync(path.join(reactModules, "react/package.json"), "utf8"),
).version;

const axeSource = fs.readFileSync(
  createRequire(import.meta.url).resolve("axe-core/axe.min.js"),
  "utf8",
);
// The rules #204 holds the wiring to
const rules = [
  "aria-valid-attr-value",
  "aria-required-attr",
  "scrollable-region-focusable",
];

// Resolves React and React DOM to `reactModules` wherever they're imported,
// so the page, the components, cmdk and Radix share one copy
const oneReact = {
  name: "one-react",
  setup(build) {
    build.onResolve(
      { filter: /^react(-dom)?(\/|$)/ },
      async ({ path: request, kind, pluginData }) => {
        if (pluginData?.oneReact) return undefined;
        const { path: resolved, errors } = await build.resolve(request, {
          kind,
          resolveDir: reactModules,
          pluginData: { oneReact: true },
        });
        return errors.length ? { errors } : { path: resolved };
      },
    );
  },
};

const bundling = {
  bundle: true,
  write: false,
  metafile: true,
  jsx: "automatic",
  // React's development build, so the test sees its warnings
  define: { ...registryDefine, "process.env.NODE_ENV": '"development"' },
  plugins: [oneReact],
  logLevel: "silent",
};

// The files of React and React DOM a bundle holds from any other copy
const copies = ["react", "react-dom"].map(
  (name) => fs.realpathSync(path.join(reactModules, name)) + path.sep,
);
const otherReacts = ({ metafile }) =>
  Object.keys(metafile.inputs)
    .map((input) => path.resolve(input))
    .filter(
      (file) =>
        /[\\/]node_modules[\\/]react(-dom)?[\\/]/.test(file) &&
        !copies.some((copy) => file.startsWith(copy)),
    );

let browser;
let css;
let script;
let server;
// What each bundle holds of other copies of React
let strays;
before(async () => {
  const [page, serverBundle, compiled] = await Promise.all([
    build({
      ...bundling,
      entryPoints: [pageSource],
      format: "iife",
      globalName: "searchBarWiring",
    }),
    build({
      ...bundling,
      entryPoints: [serverSource],
      platform: "node",
      format: "esm",
      // React DOM's server build requires Node's own modules
      banner: {
        js: `import { createRequire } from "node:module";\nconst require = createRequire(${JSON.stringify(import.meta.url)});`,
      },
    }),
    compile(`${fullCssSources()}\n@source "${pageSource}";`),
  ]);
  css = compiled;
  strays = { page: otherReacts(page), server: otherReacts(serverBundle) };
  script = page.outputFiles[0].text.replaceAll("</script", "<\\/script");
  server = await import(
    `data:text/javascript;base64,${Buffer.from(serverBundle.outputFiles[0].text).toString("base64")}`
  );
  browser = await chromium.launch();
});
after(() => browser?.close());

// Renders the composition `name` to HTML in Node, as a server does, pushing
// anything React logs to `logged`
function serverHtml(name, logged) {
  const { error, warn } = console;
  console.error = console.warn = (...args) => logged.push(format(...args));
  try {
    return server.render(name);
  } finally {
    Object.assign(console, { error, warn });
  }
}

// Opens a page `width` wide with the server HTML of the composition `name`,
// and runs `use` on it once React has hydrated it, with what the server and
// the page have logged so far as errors or warnings
async function withPage(name, use, width = 1280) {
  const logged = [];
  const html = serverHtml(name, logged);
  const context = await browser.newContext({
    viewport: { width, height: 800 },
  });
  try {
    const page = await context.newPage();
    page.on("pageerror", (error) => logged.push(error.message));
    page.on("console", (message) => {
      if (["error", "warning"].includes(message.type()))
        logged.push(message.text());
    });
    await page.setContent(
      `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>SearchBar</title><style>${css}</style></head><body class="bg-bg-white"><main><h1>SearchBar</h1><div id="root">${html}</div></main><script>${script}</script><script>searchBarWiring.hydrate(${JSON.stringify(name)})</script></body></html>`,
    );
    // Once React has committed the page, and hydrated each boundary that can
    await page.waitForFunction(
      (name) =>
        window.ready.length === 1 &&
        window.hydrated.length ===
          (window.searchBarWiring.boundaries[name]?.length ?? 0),
      name,
    );
    return await use(page, logged);
  } finally {
    await context.close();
  }
}

// Runs axe-core on the page: its version, and the rules it found violated
// and where
async function axe(page) {
  if (!(await page.evaluate(() => "axe" in window)))
    await page.addScriptTag({ content: axeSource });
  return page.evaluate(async () => {
    const { violations } = await window.axe.run(document);
    return {
      version: window.axe.version,
      violations: violations.map(({ id, nodes }) => ({
        id,
        targets: nodes.map(({ target }) => target.join(" ")),
      })),
    };
  });
}

// Runs in the page: whether each displayed listbox scrolls by more than the
// 13px axe allows before scrollable-region-focusable looks at it. That rule
// passes over a listbox only while a combobox's `aria-controls` names it.
const scrolling = () =>
  [...document.querySelectorAll('[role="listbox"]')]
    .filter((listbox) => listbox.checkVisibility())
    .map((listbox) => listbox.scrollHeight - listbox.clientHeight > 13);

// The violations of `rules` in `result`, and a diagnostic for any others
function violated({ violations }, t, where) {
  const others = violations.filter(({ id }) => !rules.includes(id));
  if (others.length)
    t.diagnostic(
      `${where}: other axe violations: ${others.map(({ id, targets }) => `${id} (${targets.join(", ")})`).join("; ")}`,
    );
  return violations.filter(({ id }) => rules.includes(id));
}

// Each composition's bars, and how each wires its input once hydrated
const wired = {
  "no panel": { search: { expanded: "false", controls: "nothing" } },
  "closed list": { search: { expanded: "false", controls: "listbox" } },
  "scrolling list": { search: { expanded: "true", controls: "listbox" } },
  "no results": { search: { expanded: "false", controls: "panel" } },
  "two bars": {
    header: { expanded: "true", controls: "listbox" },
    main: { expanded: "true", controls: "listbox" },
  },
  "list, no panel": { search: { expanded: "true", controls: "listbox" } },
  "given id": { search: { expanded: "false", controls: "panel" } },
  "author values": { search: { expanded: "false", controls: "panel" } },
  suspense: { search: { expanded: "false", controls: "listbox" } },
  "suspense, given id": { search: { expanded: "false", controls: "listbox" } },
  docs: {
    docs: { expanded: "false", controls: "panel" },
    second: { expanded: "false", controls: "panel" },
  },
};
// The compositions with <Suspense> boundaries, whose lists hydrate after the
// bar does
const suspended = ["suspense", "suspense, given id"];
const names = Object.keys(wired);

// `wired` with each bar's wiring replaced by `each`
const eachBar = (each) =>
  Object.fromEntries(
    names.map((name) => [
      name,
      Object.fromEntries(Object.keys(wired[name]).map((bar) => [bar, each])),
    ]),
  );

const loads = new Map();
// What the page shows for the composition `name`, read once: the React it
// runs, the wiring the server HTML had, how hydration went, the wiring and
// ids after it, whether each listbox scrolls, and axe's results
function load(name) {
  if (!loads.has(name))
    loads.set(
      name,
      withPage(name, async (page, logged) => {
        const read = await page.evaluate(() => ({
          version: window.searchBarWiring.version,
          server: window.serverWiring,
          recoverable: window.recoverableErrors,
          fallbacks: window.fallbacks,
          kept: window.serverNodes.every((node) => node.isConnected),
          painted: window.painted,
          wiring: window.searchBarWiring.wiring(),
          duplicates: window.searchBarWiring.duplicateIds(),
        }));
        return {
          ...read,
          scrolls: await page.evaluate(scrolling),
          axe: await axe(page),
          logged: [...logged],
        };
      }),
    );
  return loads.get(name);
}

// `read` for every composition, by name
const loadAll = async (read) =>
  Object.fromEntries(
    await Promise.all(
      names.map(async (name) => [name, read(await load(name))]),
    ),
  );

test(`the server and the browser run React ${reactVersion}, from ${reactModules}, and bundle no other copy`, async () => {
  assert.deepEqual(strays, { page: [], server: [] });
  assert.equal(server.version, reactVersion);
  assert.deepEqual(
    await loadAll(({ version }) => version),
    Object.fromEntries(names.map((name) => [name, reactVersion])),
  );
});

test("server HTML renders each input collapsed, naming nothing, unless its author's values say otherwise", async () => {
  assert.deepEqual(await loadAll(({ server }) => server), {
    ...eachBar({ expanded: "false", controls: "nothing" }),
    "author values": wired["author values"],
  });
});

test("hydration raises no recoverable error, logs nothing, shows no fallback, and keeps the server's inputs, panels, listboxes and boundaries' nodes", async () => {
  const clean = { recoverable: [], logged: [], fallbacks: [], kept: true };
  assert.deepEqual(
    await loadAll(({ recoverable, logged, fallbacks, kept }) => ({
      recoverable,
      logged,
      fallbacks,
      kept,
    })),
    Object.fromEntries(names.map((name) => [name, clean])),
  );
});

test("once hydrated, each input is expanded only while a listbox is displayed, and names its own bar's listbox, else its panel, else nothing", async () => {
  assert.deepEqual(await loadAll(({ wiring }) => wiring), wired);
});

// A bar's <Suspense> boundaries hydrate in a later commit than the bar, so
// until its list's does, the input names the panel
test("each input has its wiring before the browser paints the hydrated page", async () => {
  assert.deepEqual(await loadAll(({ painted }) => painted), {
    ...wired,
    ...Object.fromEntries(
      suspended.map((name) => [
        name,
        { search: { expanded: "false", controls: "panel" } },
      ]),
    ),
  });
});

test("no composition renders a duplicate id", async () => {
  assert.deepEqual(
    await loadAll(({ duplicates }) => duplicates),
    Object.fromEntries(names.map((name) => [name, []])),
  );
});

test(`axe-core 4.14.1 finds no ${rules.join(", ")} violation once hydrated`, async (t) => {
  const results = await loadAll(({ axe }) => axe);
  for (const result of Object.values(results))
    assert.equal(result.version, "4.14.1");
  assert.deepEqual(
    Object.fromEntries(
      names.map((name) => [name, violated(results[name], t, name)]),
    ),
    Object.fromEntries(names.map((name) => [name, []])),
  );
});

test("the open list scrolls in the docs' 400px, so scrollable-region-focusable would flag it if the input didn't name it", async () => {
  assert.deepEqual((await load("scrolling list")).scrolls, [true]);
});

test("in the docs' controlled composition, typing, ArrowDown and ArrowUp keep aria-activedescendant inside the element aria-controls names, and a query with no matches leaves the input collapsed with none", (t) =>
  withPage("docs", async (page, logged) => {
    // The docs bar's wiring, and where its `aria-activedescendant` points
    const state = () =>
      page.evaluate(() => ({
        ...window.searchBarWiring.wiring().docs,
        active: window.searchBarWiring.activeDescendant("docs"),
      }));
    await page.focus('[data-bar="docs"] input');

    // cmdk sets `aria-activedescendant` once its selection moves, so after
    // typing the input may have none
    await page.keyboard.type("a");
    const typed = await state();
    assert.deepEqual(
      { ...typed, active: typed.active === "none" ? "option" : typed.active },
      { expanded: "true", controls: "listbox", active: "option" },
      `after typing "a": ${JSON.stringify(typed)}`,
    );
    const walk = [];
    for (const key of ["ArrowDown", "ArrowDown", "ArrowDown", "ArrowUp"]) {
      await page.keyboard.press(key);
      walk.push([key, await state()]);
    }
    assert.deepEqual(
      walk,
      walk.map(([key]) => [
        key,
        { expanded: "true", controls: "listbox", active: "option" },
      ]),
    );
    assert.deepEqual(await page.evaluate(scrolling), [true]);
    const open = await axe(page);
    assert.equal(open.version, "4.14.1");
    assert.deepEqual(violated(open, t, 'after "a" and the arrow keys'), []);

    await page.keyboard.type("zz");
    assert.equal(
      await page.evaluate(
        () =>
          document.querySelector('[data-bar="docs"] [data-panel]').innerText,
      ),
      "No results found",
    );
    assert.deepEqual(await state(), {
      expanded: "false",
      controls: "panel",
      active: "none",
    });
    assert.deepEqual(violated(await axe(page), t, 'after "azz"'), []);
    assert.deepEqual(logged, []);
  }));

// The docs' controlled composition in the bar `bar`: what its input reports
// and holds, whether its panel and hint show, what has focus, and what its
// status region says
const example = (page, bar = "docs") =>
  page.evaluate((bar) => {
    const root = document.querySelector(`[data-bar="${bar}"]`);
    const input = root.querySelector("input");
    const { activeElement } = document;
    return {
      query: input.value,
      expanded: input.getAttribute("aria-expanded"),
      panel: root.querySelector("[data-panel]").checkVisibility(),
      hint: [...root.querySelectorAll("div")].some(
        (el) => el.textContent === "Press / to search" && el.checkVisibility(),
      ),
      focus:
        activeElement === input
          ? "input"
          : (activeElement.getAttribute("aria-label") ??
            activeElement.textContent.trim()),
      status: root.querySelector('[role="status"]').textContent,
    };
  }, bar);
const bar = (page) => page.locator('[data-bar="docs"]');
const input = (page) => bar(page).getByRole("combobox");
const button = (page, name) => bar(page).getByRole("button", { name });

// At rest, and with a matching query typed
const rest = {
  query: "",
  expanded: "false",
  panel: false,
  hint: true,
  focus: "",
  status: "",
};
const open = {
  query: "si",
  expanded: "true",
  panel: true,
  hint: false,
  focus: "input",
  status: "",
};
const closed = { ...open, expanded: "false", panel: false };

test("in the docs' controlled composition, the results stay open while focus is in the bar, and close once it leaves", () =>
  withPage("docs", async (page, logged) => {
    const places = () =>
      Promise.all(
        ["Clear", "Search"].map(async (name) => {
          const { x } = await button(page, name).boundingBox();
          return x;
        }),
      );
    const { focus: _, ...atRest } = await example(page);
    assert.deepEqual({ ...atRest, focus: "" }, rest);
    const search = await button(page, "Search").boundingBox();
    // The hint sits before the search button, which stays at the bar's end
    const hint = await bar(page).getByText("to search").boundingBox();
    assert.ok(hint.x + hint.width <= search.x);

    await input(page).click();
    await page.keyboard.type("si");
    assert.deepEqual(await example(page), open);
    const before = await places();
    assert.equal(before[1], search.x);

    for (const [key, focus] of [
      ["Tab", "Clear"],
      ["Tab", "Search"],
      ["Shift+Tab", "Clear"],
      ["Shift+Tab", "input"],
    ]) {
      await page.keyboard.press(key);
      assert.deepEqual(await example(page), { ...open, focus }, key);
      assert.deepEqual(await places(), before, key);
    }

    for (let i = 0; i < 3; i++) await page.keyboard.press("Tab");
    assert.deepEqual(await example(page), {
      ...closed,
      focus: "Between the bars",
    });
    await input(page).click();
    assert.deepEqual(await example(page), open);
    await page.mouse.click(4, 4);
    const outside = await example(page);
    assert.deepEqual({ ...outside, focus: "" }, { ...closed, focus: "" });
    assert.deepEqual(logged, []);
  }));

for (const width of [1280, 800])
  test(`in the docs' controlled composition, ${width}px wide, one click chooses a result, and Clear empties the query and returns to the input`, () =>
    withPage(
      "docs",
      async (page, logged) => {
        await input(page).click();
        await page.keyboard.type("si");
        await page.getByRole("option", { name: "Siti Nurhaliza" }).click();
        assert.deepEqual(await page.evaluate(() => window.chosen), [
          "Siti Nurhaliza",
        ]);

        const cleared = { ...closed, query: "" };
        await button(page, "Clear").click();
        assert.deepEqual(await example(page), cleared);

        await page.keyboard.type("si");
        await page.keyboard.press("Tab");
        await page.keyboard.press("Space");
        assert.deepEqual(await example(page), cleared);

        // Escape, then Clear: typing still opens the results
        await page.keyboard.type("si");
        await page.keyboard.press("Escape");
        await button(page, "Clear").click();
        await page.keyboard.type("si");
        assert.deepEqual(await example(page), open);
        assert.deepEqual(logged, []);
      },
      width,
    ));

test("in the docs' controlled composition, Escape closes the results, keeps the query, puts focus in the input, and leaves no hidden result to choose", () =>
  withPage("docs", async (page, logged) => {
    const active = () =>
      page.evaluate(() => window.searchBarWiring.activeDescendant("docs"));
    await input(page).click();
    await page.keyboard.type("si");
    await page.keyboard.press("ArrowDown");
    assert.equal(await active(), "option");
    await page.keyboard.press("Escape");
    assert.deepEqual(await example(page), closed);
    for (const key of ["ArrowDown", "ArrowUp", "Enter"]) {
      assert.equal(await active(), "none");
      await page.keyboard.press(key);
    }
    assert.equal(await active(), "none");
    assert.deepEqual(await page.evaluate(() => window.chosen), []);
    assert.deepEqual(await example(page), closed);

    // Changing the query opens them again, by typing or deleting
    await page.keyboard.press("End");
    await page.keyboard.type("t");
    assert.deepEqual(await example(page), { ...open, query: "sit" });
    await page.keyboard.press("Escape");
    await page.keyboard.press("Backspace");
    assert.deepEqual(await example(page), open);

    // So does coming back to the bar
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: "Between the bars" }).focus();
    await input(page).focus();
    assert.deepEqual(await example(page), open);

    // On Clear, and in the list, which takes focus from a click on a result,
    // Escape closes them too
    await page.keyboard.press("Tab");
    await page.keyboard.press("Escape");
    assert.deepEqual(await example(page), closed);
    await page.keyboard.press("End");
    await page.keyboard.type("t");
    await page.getByRole("option", { name: "Siti Nurhaliza" }).click();
    assert.equal((await example(page)).focus, "Suggestions");
    await page.keyboard.press("Escape");
    assert.deepEqual(await example(page), { ...closed, query: "sit" });

    // With nothing to close, it leaves focus where it is
    await page.keyboard.press("Tab");
    await page.keyboard.press("Escape");
    assert.equal((await example(page)).focus, "Clear");
    assert.deepEqual(logged, []);
  }));

test("in the docs' controlled composition, \"No results found\" reaches a status region that's displayed from load, once per showing, in its own bar", (t) =>
  withPage("docs", async (page, logged) => {
    const none = "No results found";
    // Each region from load, and every text each has had since
    const regions = await page.evaluate(() => {
      window.regions = [...document.querySelectorAll('[role="status"]')];
      window.said = window.regions.map(() => []);
      window.regions.forEach((region, i) =>
        new MutationObserver(() =>
          window.said[i].push(region.textContent),
        ).observe(region, {
          childList: true,
          characterData: true,
          subtree: true,
        }),
      );
      return window.regions.map((region) => ({
        text: region.textContent,
        displayed: region.checkVisibility({ visibilityProperty: true }),
        hidden: region.closest('[aria-hidden="true"]') !== null,
        inPanel: region.closest("[data-panel]") !== null,
        bar: region.closest("[data-bar]").dataset.bar,
      }));
    });
    assert.deepEqual(
      regions,
      ["docs", "second"].map((bar) => ({
        text: "",
        displayed: true,
        hidden: false,
        inPanel: false,
        bar,
      })),
    );
    const said = () => page.evaluate(() => window.said);

    // As the first key, with the panel closed until then
    await input(page).click();
    await page.keyboard.type("x");
    const nothing = {
      ...closed,
      query: "x",
      panel: true,
      status: none,
    };
    assert.deepEqual(await example(page), nothing);
    // More keys that match nothing don't say it again
    await page.keyboard.type("x");
    assert.deepEqual(await said(), [[none], []]);
    assert.deepEqual(violated(await axe(page), t, 'after "xx"'), []);

    // Empty once the message goes: on Escape, on leaving the bar, with a
    // cleared query and with a matching one
    await page.keyboard.press("Escape");
    assert.deepEqual(await example(page), { ...closed, query: "xx" });
    await page.keyboard.press("Backspace");
    assert.deepEqual(await example(page), nothing);
    await page.getByRole("button", { name: "Between the bars" }).focus();
    assert.equal((await example(page)).status, "");
    await input(page).focus();
    assert.deepEqual(await example(page), nothing);
    await button(page, "Clear").click();
    assert.equal((await example(page)).status, "");
    await page.keyboard.type("a");
    assert.equal((await example(page)).status, "");
    // With the panel already open
    await page.keyboard.type("x");
    assert.deepEqual(await example(page), { ...nothing, query: "ax" });
    await page.keyboard.press("Backspace");
    await page.keyboard.press("Backspace");
    assert.equal((await example(page)).status, "");

    assert.deepEqual(await said(), [
      [none, "", none, "", none, "", none, ""],
      [],
    ]);
    // The regions are the ones the page loaded with
    assert.equal(
      await page.evaluate(() =>
        window.regions.every((region) => region.isConnected),
      ),
      true,
    );
    assert.deepEqual(logged, []);
  }));
