// The Navbar's mobile menu in Chromium, with real keyboard, mouse and touch
// input, on the compiled stylesheet (#162). Below `xl:` (1280px), NavbarMenu's
// items open in a mobile menu, which NavbarAction's toggle opens and closes.
// Opening it with Enter focuses its first item, whatever kind it is, and that
// item shows its focus ring. While it's open, Tab and Shift+Tab cycle through
// its items, in DOM order, and the toggle, an open dropdown's links included,
// and the menu's panel never holds focus. Escape, the overlay and the toggle
// close it and leave focus on the toggle, even after focus has visited the
// toggle and gone back into the menu; a click elsewhere on the page leaves
// focus where it was clicked. A Dialog opened from the menu keeps its own Tab
// order. From `xl:` up, the desktop menu's Tab order is as it was. The
// menu's panel is a dialog the accessibility tree names after the toggle,
// "Menu", or what an `aria-label` on NavbarAction renames both to (#169).
// The menu closes once the window widens to `xl:`, and the page scrolls
// again (#214). An `id` on the Navbar leaves the menu where it opens: below
// the header, as wide as it, over its overlay (#216). While the menu is
// open, the wheel, a swipe and Tab scroll its list, and pinch zoom works
// over it, but the page behind it doesn't scroll (#281). The list ends inside
// the window wherever the header sits, below a Masthead too, and Tab leaves a
// focused item's whole ring inside it (#282). A hovered item and an open
// dropdown's trigger fill with `bg-washed-active`, which shows on the menu's
// surface in both themes (#294). The menu opens inside NavbarMenu's `<nav>`,
// so its links are in the page's "Main" navigation landmark, and below `xl:`
// the `<nav>` is hidden while the menu is closed, when it would show nothing
// (#316). In the mobile menu only presses and the keyboard open, switch and
// close dropdowns; in the desktop list, hover does too (#480).
//
// The page is navbar.page.jsx: the React components themselves, bundled with
// esbuild, on the stylesheet the Tailwind import compiles for full.css's
// sources.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";

import { build } from "esbuild";
import { chromium } from "playwright";

import { registryDefine } from "../../react/registry-define.mjs";
import { compile, fullCssSources } from "./compile.mjs";

const pageSource = fileURLToPath(new URL("./navbar.page.jsx", import.meta.url));
// The page imports React and the components' dependencies from where the
// components resolve them, so the bundle has one copy of React
const reactModules = fileURLToPath(
  new URL("../../react/node_modules", import.meta.url),
);

const phone = { width: 390, height: 844 };
// A phone held in landscape
const landscape = { width: 844, height: 390 };
const desktop = { width: 1440, height: 900 };
const themes = ["light", "dark"];
const pageUrl = "http://navbar.test/";

let browser;
let css;
let script;
before(async () => {
  const [bundle, compiled] = await Promise.all([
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
  css = compiled;
  script = bundle.outputFiles[0].text.replaceAll("</script", "<\\/script");
  browser = await chromium.launch();
});
after(() => browser?.close());

// Waits for React to have rendered the page, or hydrated it
const rendered = (page) =>
  page.waitForFunction(() => window.ready.length === 1);

// Hydrates the page `ssr` left as its server HTML
async function hydrate(page) {
  await page.evaluate(() => void window.hydrate());
  await rendered(page);
}

// Transitions and animations off, so each state reads as it ends
const still =
  "*,::before,::after{transition:none!important;animation:none!important}";

// Opens the page with the menu `menu` (see navbar.page.jsx) at `viewport`,
// in `theme`, and runs `use` on it once React has rendered it. `label` and
// `id`, when given, are the toggle's `aria-label` and the Navbar's `id`, and
// `masthead` puts a Masthead above the Navbar. `navLabel` and `navTitle`,
// when given, name NavbarMenu's `<nav>`, by its `aria-label` and by a heading
// its `aria-labelledby` points at. `ssr` leaves the page as its server HTML,
// for `use` to hydrate with `hydrate`.
// `hasTouch` gives the page a touchscreen, and `forcedColors` is
// Playwright's option, "active" for forced colours. Nothing logs an error
// or a warning.
async function withPage(
  use,
  {
    menu = "a",
    label,
    id,
    masthead = false,
    navLabel,
    navTitle,
    ssr = false,
    viewport = phone,
    theme = "light",
    hasTouch = false,
    forcedColors = "none",
  } = {},
) {
  // Reduced motion, so the page's smooth scrolling doesn't delay a scroll
  const context = await browser.newContext({
    viewport,
    hasTouch,
    forcedColors,
    reducedMotion: "reduce",
  });
  try {
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (["error", "warning"].includes(message.type()))
        errors.push(message.text());
    });
    await page.route(`${pageUrl}?*`, (route) =>
      route.fulfill({
        contentType: "text/html; charset=utf-8",
        body: `<!doctype html><html class="${theme === "dark" ? "dark" : ""}"><head><style>${css}</style><style>${still}</style></head><body class="bg-bg-white"><div id="root"></div><script>${script}</script></body></html>`,
      }),
    );
    const query = new URLSearchParams({ menu });
    if (label !== undefined) query.set("label", label);
    if (id !== undefined) query.set("id", id);
    if (masthead) query.set("masthead", "");
    if (navLabel !== undefined) query.set("navLabel", navLabel);
    if (navTitle !== undefined) query.set("navTitle", navTitle);
    if (ssr) query.set("ssr", "");
    await page.goto(`${pageUrl}?${query}`);
    if (!ssr) await rendered(page);
    const result = await use(page);
    assert.deepEqual(errors, []);
    return result;
  } finally {
    await context.close();
  }
}

const toggle = "[data-test=toggle]";
// The mobile menu's panel, the PopoverContent, inside the popper Radix
// renders in a portal, and the list in it
const panel = "[data-radix-popper-content-wrapper] > *";
const list = `${panel} ul`;

// Runs in the page: what has focus, as a name the tests read. "toggle" is
// NavbarAction's toggle, and "panel" the mobile menu's panel. An item in the
// mobile menu is named by its text, or by its `data-test`. Anything else in
// the header starts with "header", and anything in a dialog other than the
// panel with "dialog".
function readFocus() {
  const element = document.activeElement;
  if (!element || element === document.body) return "body";
  const name = element.dataset.test || element.textContent.trim();
  if (element.matches("[data-test=toggle]")) return "toggle";
  if (element.matches("[data-radix-popper-content-wrapper] > *"))
    return "panel";
  if (element.closest("[data-radix-popper-content-wrapper]")) return name;
  if (element.closest("header")) return `header ${name}`;
  if (element.closest("[role=dialog]")) return `dialog ${name}`;
  return name;
}
const focused = (page) => page.evaluate(readFocus);

// The role and name Chromium's accessibility tree gives the element
// `selector` matches on `page`
async function treeNode(page, selector) {
  const client = await page.context().newCDPSession(page);
  try {
    const {
      result: { objectId },
    } = await client.send("Runtime.evaluate", {
      expression: `document.querySelector(${JSON.stringify(selector)})`,
    });
    const {
      nodes: [node],
    } = await client.send("Accessibility.getPartialAXTree", {
      objectId,
      fetchRelatives: false,
    });
    return { role: node.role?.value, name: node.name?.value };
  } finally {
    await client.detach();
  }
}

// Waits for two frames, so effects and focus moves have run. A layer that has
// just shown needs them before a press meant to close it: Radix listens for
// that only once its effects have run, some milliseconds later.
const frames = (page) =>
  page.evaluate(
    () =>
      new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      ),
  );

// Presses `key` `count` times, and returns what has focus after each press
async function presses(page, key, count) {
  const seen = [];
  for (let pressed = 0; pressed < count; pressed++) {
    await page.keyboard.press(key);
    seen.push(await focused(page));
  }
  return seen;
}

// Opens the menu from the keyboard: Tab from the button before the Navbar
// to the toggle, past the logo, then Enter. Returns what has focus.
async function openWithEnter(page) {
  await page.focus("[data-test=before]");
  assert.deepEqual(await presses(page, "Tab", 2), ["header Agency", "toggle"]);
  await page.keyboard.press("Enter");
  await page.waitForSelector(list);
  await frames(page);
  return focused(page);
}

// Tabs from Menu A to the dropdown's trigger, opens the dropdown with Enter,
// and returns what has focus
async function openDropdown(page) {
  for (let pressed = 0; pressed < 10; pressed++) {
    if ((await focused(page)) === "Dropdown") break;
    await page.keyboard.press("Tab");
  }
  await page.keyboard.press("Enter");
  await page.waitForSelector(`${list} a[href="#Sub-C"]`);
  await frames(page);
  return focused(page);
}

// Waits for the menu to close, then for the focus moves that follow
async function closed(page) {
  await page.waitForSelector(list, { state: "detached" });
  await frames(page);
  return {
    focused: await focused(page),
    expanded: await page.getAttribute(toggle, "aria-expanded"),
  };
}

// Runs in the page: the focused element's size, whether it's
// `:focus-visible`, its ring (its box-shadow) and its outline
function readIndicator() {
  const element = document.activeElement;
  const { width, height } = element.getBoundingClientRect();
  const style = getComputedStyle(element);
  return {
    sized: width > 0 && height > 0,
    focusVisible: element.matches(":focus-visible"),
    ring: style.boxShadow !== "none",
    outline:
      style.outlineStyle === "none" || parseFloat(style.outlineWidth) === 0
        ? "none"
        : `${style.outlineStyle} ${style.outlineWidth}`,
  };
}

// Where to click or tap the overlay: below the list, inside the window
async function overlayPoint(page) {
  const box = await page.locator(list).boundingBox();
  return { x: box.x + 20, y: box.y + box.height + 100 };
}

for (const [label, name] of [
  [undefined, "Menu"],
  ["Navigasi", "Navigasi"],
]) {
  test(`the menu's panel is a dialog the tree names "${name}" after the toggle${label === undefined ? "" : `, which \`aria-label="${label}"\` renames`}`, () =>
    withPage(
      async (page) => {
        assert.equal(await openWithEnter(page), "Menu A");
        assert.deepEqual(
          {
            toggle: await treeNode(page, toggle),
            panel: await treeNode(page, panel),
          },
          {
            toggle: { role: "button", name },
            panel: { role: "dialog", name },
          },
        );
      },
      { label },
    ));
}

// The navigation landmarks in Chromium's accessibility tree, by name, and
// each link's landmarks and dialogs, innermost first, by the link's name.
// axe can't stand in for this: its `region` rule counts a dialog as a region,
// so it passed while the mobile menu's links were in no landmark (#316).
async function readLandmarks(page) {
  const client = await page.context().newCDPSession(page);
  try {
    const { nodes } = await client.send("Accessibility.getFullAXTree");
    const byId = new Map(nodes.map((node) => [node.nodeId, node]));
    const shown = nodes.filter((node) => !node.ignored);
    const called = ({ role, name }) => `${role.value} "${name?.value ?? ""}"`;
    const around = (node) => {
      const found = [];
      for (let at = node; (at = byId.get(at.parentId));)
        if (
          !at.ignored &&
          ["navigation", "banner", "dialog", "main"].includes(at.role.value)
        )
          found.push(called(at));
      return found;
    };
    return {
      navigation: shown
        .filter((node) => node.role.value === "navigation")
        .map(called),
      links: Object.fromEntries(
        shown
          .filter((node) => node.role.value === "link")
          .map((node) => [node.name.value, around(node)]),
      ),
    };
  } finally {
    await client.detach();
  }
}

// The mobile menu's links, an open dropdown's included, are in the one
// navigation landmark the Navbar has, which NavbarMenu names. They used to be
// in a dialog at the end of `<body>`, in no landmark, while "Main" held
// nothing (#316). The panel is still a dialog named after the toggle.
for (const [given, options, name] of [
  ["no name", {}, "Main"],
  ['`aria-label="Utama"`', { navLabel: "Utama" }, "Utama"],
  [
    "`aria-labelledby` naming a heading",
    { navTitle: "Menu utama" },
    "Menu utama",
  ],
])
  test(`at 390px, with ${given} on NavbarMenu, the open menu's links and its open dropdown's are in the dialog "Menu" in the page's one navigation landmark, "${name}"`, () =>
    withPage(async (page) => {
      await openWithEnter(page);
      await openDropdown(page);
      await frames(page);
      const inMenu = ['dialog "Menu"', `navigation "${name}"`, 'banner ""'];
      assert.deepEqual(await readLandmarks(page), {
        navigation: [`navigation "${name}"`],
        links: {
          Agency: ['banner ""'],
          "Menu A": inMenu,
          "Menu B": inMenu,
          "Sub C": inMenu,
          "Sub D": inMenu,
        },
      });
    }, options));

// With the menu closed, the `<nav>` shows nothing below `xl:`, so it's
// hidden there, and the page has no navigation landmark from the Navbar. From
// `xl:` up it shows the desktop list. The server's HTML shows the same
// before React hydrates it, which logs nothing (#316).
for (const [viewport, where, expected] of [
  [
    phone,
    "the Navbar has no navigation landmark",
    { navigation: [], links: { Agency: ['banner ""'] } },
  ],
  [
    desktop,
    'the desktop list\'s links are in "Main", the one navigation landmark',
    {
      navigation: ['navigation "Main"'],
      links: {
        Agency: ['banner ""'],
        "Menu A": ['navigation "Main"', 'banner ""'],
        "Menu B": ['navigation "Main"', 'banner ""'],
      },
    },
  ],
])
  for (const ssr of [false, true])
    test(`at ${viewport.width}px, ${ssr ? "in the server's HTML, before and after hydration, " : ""}with the menu closed, ${where}`, () =>
      withPage(
        async (page) => {
          assert.deepEqual(await readLandmarks(page), expected);
          if (!ssr) return;
          await hydrate(page);
          assert.deepEqual(await readLandmarks(page), expected);
        },
        { viewport, ssr },
      ));

test("at 390px, the logo and the toggle stay where they are as the menu opens and closes, and the landmark goes once it closes", () =>
  withPage(async (page) => {
    const boxes = async () => ({
      logo: await page.locator('a[href="#logo"]').boundingBox(),
      toggle: await page.locator(toggle).boundingBox(),
    });
    const before = await boxes();
    await openWithEnter(page);
    const open = await boxes();
    await page.keyboard.press("Escape");
    await closed(page);
    assert.deepEqual([open, await boxes()], [before, before]);
    assert.deepEqual((await readLandmarks(page)).navigation, []);
  }));

// Waits for the page to scroll, for up to a second, and returns how far down
// it is
const scrolled = (page) => scrolledPast(page, "window");

test("opened at 390px, the menu closes as the window widens to 1440px, the desktop list shows Menu A, and the mouse wheel scrolls the page", () =>
  withPage(async (page) => {
    assert.equal(await openWithEnter(page), "Menu A");
    await page.setViewportSize(desktop);
    // The toggle hides as the window widens, so focus falls to `<body>`, as
    // on main. #214 leaves that, so only `aria-expanded` is checked.
    const { expanded } = await closed(page);
    assert.deepEqual(
      {
        expanded,
        desktopItem: await page.isVisible('header nav a[href="#Menu-A"]'),
        items: await page.locator('a[href="#Menu-A"]').count(),
      },
      { expanded: "false", desktopItem: true, items: 1 },
    );
    await page.mouse.move(desktop.width / 2, desktop.height / 2);
    await page.mouse.wheel(0, 800);
    assert.ok((await scrolled(page)) > 0, "the page didn't scroll");
  }));

// Runs in the page: the `<header>`'s id, the boxes of the header and of the
// mobile menu's list and overlay, and whether the element at the centre of
// the focused item, Menu A once Enter opens the menu, is that item or in it,
// rather than the header drawn over it
function readMenuLayout() {
  const box = (element) => {
    const { x, y, width, height } = element.getBoundingClientRect();
    return { x, y, width, height };
  };
  const header = document.querySelector("header");
  const panel = document.querySelector(
    "[data-radix-popper-content-wrapper] > *",
  );
  const item = document.activeElement;
  const { x, y, width, height } = item.getBoundingClientRect();
  return {
    id: header.id,
    header: box(header),
    list: box(panel.querySelector("ul")),
    overlay: box(panel.querySelector(":scope > [aria-hidden]")),
    itemShown: item.contains(
      document.elementFromPoint(x + width / 2, y + height / 2),
    ),
  };
}

// The mobile menu opens below the `<header>`, as wide as it, over its
// overlay, whatever `id` the Navbar has: none, an author's, or an empty one,
// which gets a generated id. An author's id used to replace the one the menu
// found the header by, so the menu opened in the top-left corner, as wide as
// its content and with no overlay, and the header covered Menu A (#216).
for (const id of [undefined, "site-header", ""]) {
  const given = id === undefined ? "no `id`" : `\`id="${id}"\``;

  test(`with ${given} on the Navbar, at 390px, the mobile menu opens below the header, as wide as it, over its overlay, and the header doesn't cover Menu A`, () =>
    withPage(
      async (page) => {
        assert.equal(await openWithEnter(page), "Menu A");
        const {
          id: headerId,
          header,
          list,
          overlay,
          itemShown,
        } = await page.evaluate(readMenuLayout);
        // Where the list and the overlay start, and how wide they are: at
        // the header's bottom-left corner, as wide as the header. The header
        // is below the button before it, as wide as the window and 56px tall.
        const placed = ({ x, y, width }) => ({ x, y, width });
        const below = {
          x: header.x,
          y: header.y + header.height,
          width: header.width,
        };
        assert.deepEqual(
          {
            header: { width: header.width, height: header.height },
            list: placed(list),
            overlay: placed(overlay),
            itemShown,
          },
          {
            header: { width: phone.width, height: 56 },
            list: below,
            overlay: below,
            itemShown: true,
          },
        );
        if (id) assert.equal(headerId, id);
        else assert.match(headerId, /\S/);
      },
      { id },
    ));
}

// Runs in the page: the left and right edges of the `<li>` of the menu
// item whose link is `#<name>`, in the list that's showing, and of its
// link's text
function readItemEdges(names) {
  const edges = (element) => {
    const { left, right } = element.getBoundingClientRect();
    return { left, right };
  };
  return Object.fromEntries(
    names.map((name) => {
      const link = [...document.querySelectorAll(`a[href="#${name}"]`)].find(
        (element) => element.checkVisibility(),
      );
      const text = document.createRange();
      text.selectNodeContents(link);
      return [name, { item: edges(link.closest("li")), text: edges(text) }];
    }),
  );
}

// Below `xl:`, an open dropdown's items are indented 12px from the
// top-level items, and end where they do, 12px inside the mobile list's
// border. They used to run 12px further, to the list's scrolling edge,
// which clipped the right side of their links' rings (#284). The indent,
// and so the text, stays where it was.
for (const viewport of [phone, landscape])
  test(`at ${viewport.width}×${viewport.height}, an open dropdown's items in the mobile menu are indented 12px and end where the top-level items end`, () =>
    withPage(
      async (page) => {
        await openWithEnter(page);
        assert.equal(await openDropdown(page), "Dropdown");
        await frames(page);
        const listRight = await page.$eval(
          list,
          (element) =>
            element.getBoundingClientRect().right -
            parseFloat(getComputedStyle(element).borderRightWidth) -
            parseFloat(getComputedStyle(element).paddingRight),
        );
        const { "Menu-A": menuA, ...subs } = await page.evaluate(
          readItemEdges,
          ["Menu-A", "Sub-C", "Sub-D"],
        );
        assert.equal(menuA.item.right, listRight);
        for (const [name, { item, text }] of Object.entries(subs))
          assert.deepEqual(
            { name, left: item.left, right: item.right, text: text.left },
            {
              name,
              left: menuA.item.left + 12,
              right: menuA.item.right,
              // The link's own padding, as Menu A's
              text: menuA.text.left + 12,
            },
          );
      },
      { viewport },
    ));

// From `xl:` up, the desktop dropdown's items fill its panel's list, with
// no indent
test("at 1440px, the desktop dropdown's items fill its panel's list", () =>
  withPage(
    async (page) => {
      await page.click('header nav button:has-text("Dropdown")');
      await page.waitForSelector('header nav a[href="#Sub-C"]');
      await frames(page);
      const actual = await page.$$eval('header nav a[href^="#Sub-"]', (links) =>
        links.map((link) => {
          const item = link.closest("li").getBoundingClientRect();
          const parent = link.closest("li").parentElement;
          const style = getComputedStyle(parent);
          const box = parent.getBoundingClientRect();
          return {
            left: item.left - box.left - parseFloat(style.paddingLeft),
            right: box.right - parseFloat(style.paddingRight) - item.right,
          };
        }),
      );
      assert.deepEqual(actual, [
        { left: 0, right: 0 },
        { left: 0, right: 0 },
      ]);
    },
    { viewport: desktop },
  ));

// The mobile menu keeps a dropdown open as focus leaves it. The desktop
// list's dropdown still closes once focus leaves the menu (#316).
test("at 1440px, Tab from the open dropdown's last item to the page closes the dropdown", () =>
  withPage(
    async (page) => {
      const trigger = 'header nav button:has-text("Dropdown")';
      await page.focus(trigger);
      await page.keyboard.press("Enter");
      await page.waitForSelector('header nav a[href="#Sub-C"]');
      assert.deepEqual(await presses(page, "Tab", 3), [
        "header Sub C",
        "header Sub D",
        "after-1",
      ]);
      await frames(page);
      assert.equal(await page.getAttribute(trigger, "aria-expanded"), "false");
    },
    { viewport: desktop },
  ));

// A finger on Menu A's centre, where the header covered it (#216). Waits
// for the link to be followed, for up to a second.
test("with `id=\"site-header\"` on the Navbar, at 390px, a tap on Menu A's centre follows Menu A's link, rather than landing on the header", () =>
  withPage(
    async (page) => {
      await page.tap(toggle);
      await page.waitForSelector(list);
      await frames(page);
      const box = await page.locator(`${list} a[href="#Menu-A"]`).boundingBox();
      await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
      await page
        .waitForFunction(() => location.hash !== "", null, { timeout: 1000 })
        .catch(() => {});
      assert.equal(await page.evaluate(() => location.hash), "#Menu-A");
    },
    { id: "site-header", hasTouch: true },
  ));

// The mobile menu's dropdown opens and closes on presses on its trigger. Radix
// tells a press on the trigger from one outside the dropdown by the items the
// desktop list tracks, so that list stays mounted, empty, while the mobile
// menu is open (#214).
for (const [press, hasTouch] of [
  ["click", false],
  ["tap", true],
])
  test(`a ${press} on the mobile menu's Dropdown trigger opens it, the next ${press} closes it, and the one after opens it again`, () =>
    withPage(
      async (page) => {
        await page.click(toggle);
        await page.waitForSelector(list);
        await frames(page);
        const trigger = page.locator(`${list} button`, { hasText: "Dropdown" });
        const expanded = [];
        for (let pressed = 0; pressed < 3; pressed++) {
          await (hasTouch ? trigger.tap() : trigger.click());
          await frames(page);
          expanded.push(await trigger.getAttribute("aria-expanded"));
        }
        assert.deepEqual(expanded, ["true", "false", "true"]);
        assert.equal(await page.getAttribute(toggle, "aria-expanded"), "true");
      },
      { hasTouch },
    ));

// Which of the two dropdowns are open, by their triggers, in `scope`
const openDropdowns = (page, scope) =>
  page.$$eval(`${scope} button[aria-expanded=true]`, (triggers) =>
    triggers.map((trigger) => trigger.textContent.trim()),
  );

// The centre of the dropdown trigger `name` in `scope`
async function triggerCentre(page, scope, name) {
  const box = await page
    .locator(`${scope} button`, { hasText: name })
    .boundingBox();
  return [box.x + box.width / 2, box.y + box.height / 2];
}

// Longer than Radix's hover timers: 200ms to open, 150ms to close
const hoverSettles = (page) => page.waitForTimeout(350);

// In the mobile menu, a vertical list, hover used to switch dropdowns and move
// the one under the mouse, so a click on its trigger followed a link in it
// (#480)
for (const width of [390, 1024, 1279])
  test(`at ${width}px, the mouse doesn't open, switch or close the mobile menu's dropdowns, and a click on a trigger opens it without following a link`, () =>
    withPage(
      async (page) => {
        await page.click(toggle);
        await page.waitForSelector(list);
        await frames(page);
        const seen = {};
        await page.mouse.click(...(await triggerCentre(page, list, "First")));
        await frames(page);
        seen.clicked = await openDropdowns(page, list);

        const second = await triggerCentre(page, list, "Second");
        await page.mouse.move(...second, { steps: 3 });
        await hoverSettles(page);
        seen.onSecond = await openDropdowns(page, list);

        await page.mouse.click(...second);
        await frames(page);
        seen.clickedSecond = {
          open: await openDropdowns(page, list),
          focused: await focused(page),
          hash: await page.evaluate(() => location.hash),
        };

        await page.mouse.move(...(await triggerCentre(page, list, "First")), {
          steps: 3,
        });
        await hoverSettles(page);
        seen.onFirst = await openDropdowns(page, list);

        // Off the menu's list, onto its overlay
        await page.mouse.move(width / 2, 835, { steps: 3 });
        await hoverSettles(page);
        seen.left = await openDropdowns(page, list);
        assert.deepEqual(seen, {
          clicked: ["First"],
          onSecond: ["First"],
          clickedSecond: { open: ["Second"], focused: "Second", hash: "" },
          onFirst: ["Second"],
          left: ["Second"],
        });
      },
      { menu: "two", viewport: { width, height: 844 } },
    ));

test("at 390px, a tap on a dropdown's trigger opens it, a tap on the other switches to it, and the next closes it", () =>
  withPage(
    async (page) => {
      await page.tap(toggle);
      await page.waitForSelector(list);
      await frames(page);
      const seen = [];
      for (const name of ["First", "Second", "Second"]) {
        await page.touchscreen.tap(...(await triggerCentre(page, list, name)));
        await hoverSettles(page);
        seen.push(await openDropdowns(page, list));
      }
      assert.deepEqual(seen, [["First"], ["Second"], []]);
    },
    { menu: "two", hasTouch: true },
  ));

for (const visited of [false, true])
  test(`at 1280px${visited ? ", once the mobile menu has been open" : ""}, a resting mouse opens a desktop dropdown, moving to the other trigger switches to it, and leaving closes it`, () =>
    withPage(
      async (page) => {
        const nav = "header nav";
        if (visited) {
          await page.click(toggle);
          await page.waitForSelector(list);
          await page.click(toggle);
          await page.waitForSelector(list, { state: "detached" });
        }
        await page.setViewportSize({ width: 1280, height: 844 });
        await frames(page);
        const seen = [];
        for (const name of ["First", "Second"]) {
          await page.mouse.move(...(await triggerCentre(page, nav, name)), {
            steps: 3,
          });
          await hoverSettles(page);
          seen.push(await openDropdowns(page, nav));
        }
        await page.mouse.move(640, 800, { steps: 3 });
        await hoverSettles(page);
        seen.push(await openDropdowns(page, nav));
        assert.deepEqual(seen, [["First"], ["Second"], []]);
      },
      { menu: "two" },
    ));

for (const theme of themes) {
  const options = { theme };

  test(`${theme}: menu (a), Enter on the toggle focuses Menu A, which has a size and shows its focus ring`, () =>
    withPage(async (page) => {
      assert.equal(await openWithEnter(page), "Menu A");
      assert.deepEqual(await page.evaluate(readIndicator), {
        sized: true,
        focusVisible: true,
        ring: true,
        outline: "none",
      });
    }, options));

  test(`${theme}: menu (a), Tab runs Menu A → Menu B → Dropdown → toggle → Menu A, and Shift+Tab the reverse`, () =>
    withPage(async (page) => {
      await openWithEnter(page);
      assert.deepEqual(await presses(page, "Tab", 4), [
        "Menu B",
        "Dropdown",
        "toggle",
        "Menu A",
      ]);
      assert.deepEqual(await presses(page, "Shift+Tab", 4), [
        "toggle",
        "Dropdown",
        "Menu B",
        "Menu A",
      ]);
    }, options));

  test(`${theme}: menu (a), with Dropdown open, Tab from Sub C runs Sub D → toggle → Menu A, and Shift+Tab from the toggle runs Sub D → Sub C → Dropdown`, () =>
    withPage(async (page) => {
      await openWithEnter(page);
      assert.equal(await openDropdown(page), "Dropdown");
      assert.deepEqual(await presses(page, "Tab", 4), [
        "Sub C",
        "Sub D",
        "toggle",
        "Menu A",
      ]);
      assert.deepEqual(await presses(page, "Shift+Tab", 4), [
        "toggle",
        "Sub D",
        "Sub C",
        "Dropdown",
      ]);
    }, options));

  test(`${theme}: menu (b), the dropdown in the middle, Tab and Shift+Tab run through the items and the toggle, with and without the dropdown open`, () =>
    withPage(
      async (page) => {
        assert.equal(await openWithEnter(page), "Menu A");
        assert.deepEqual(await presses(page, "Tab", 4), [
          "Dropdown",
          "Menu B",
          "toggle",
          "Menu A",
        ]);
        assert.deepEqual(await presses(page, "Shift+Tab", 4), [
          "toggle",
          "Menu B",
          "Dropdown",
          "Menu A",
        ]);
        await openDropdown(page);
        assert.deepEqual(await presses(page, "Tab", 5), [
          "Sub C",
          "Sub D",
          "Menu B",
          "toggle",
          "Menu A",
        ]);
        assert.deepEqual(await presses(page, "Shift+Tab", 5), [
          "toggle",
          "Menu B",
          "Sub D",
          "Sub C",
          "Dropdown",
        ]);
      },
      { ...options, menu: "b" },
    ));

  test(`${theme}: menu (c), links only, Enter focuses the first link, Shift+Tab right after opening goes to the toggle, and Tab runs Menu A → Menu B → toggle`, () =>
    withPage(
      async (page) => {
        assert.equal(await openWithEnter(page), "Menu A");
        assert.deepEqual(await page.evaluate(readIndicator), {
          sized: true,
          focusVisible: true,
          ring: true,
          outline: "none",
        });
        assert.deepEqual(await presses(page, "Shift+Tab", 1), ["toggle"]);
        assert.deepEqual(await presses(page, "Tab", 3), [
          "Menu A",
          "Menu B",
          "toggle",
        ]);
      },
      { ...options, menu: "c" },
    ));

  test(`${theme}: menu (d), Tab runs Menu A → input → select → div → Menu B → toggle, and Shift+Tab the reverse, never reaching the link the author took out of the tab order`, () =>
    withPage(
      async (page) => {
        assert.equal(await openWithEnter(page), "Menu A");
        assert.deepEqual(await presses(page, "Tab", 6), [
          "input",
          "select",
          "div",
          "Menu B",
          "toggle",
          "Menu A",
        ]);
        assert.deepEqual(await presses(page, "Shift+Tab", 6), [
          "toggle",
          "Menu B",
          "div",
          "select",
          "input",
          "Menu A",
        ]);
      },
      { ...options, menu: "d" },
    ));

  // Each way of closing the menu, from the menu as `reach` leaves it, with
  // focus on Menu A unless it moves it. "toggle → Tab to Menu A" visits the
  // toggle with Shift+Tab and goes back.
  async function toggleAndBack(page) {
    const there = await presses(page, "Shift+Tab", 1);
    const back = await presses(page, "Tab", 1);
    assert.deepEqual([...there, ...back], ["toggle", "Menu A"]);
  }
  const closings = [
    {
      name: "Escape right after opening",
      close: (page) => page.keyboard.press("Escape"),
    },
    {
      name: "Escape after Shift+Tab to the toggle",
      async close(page) {
        await presses(page, "Shift+Tab", 1);
        await page.keyboard.press("Escape");
      },
    },
    {
      name: "Escape after toggle → Tab to Menu A",
      async close(page) {
        await toggleAndBack(page);
        await page.keyboard.press("Escape");
      },
    },
    {
      name: "a click on the overlay after toggle → Tab to Menu A",
      async close(page) {
        await toggleAndBack(page);
        const { x, y } = await overlayPoint(page);
        await page.mouse.click(x, y);
      },
    },
    {
      name: "a tap on the overlay after toggle → Tab to Menu A",
      hasTouch: true,
      async close(page) {
        await toggleAndBack(page);
        const { x, y } = await overlayPoint(page);
        await page.touchscreen.tap(x, y);
      },
    },
    {
      name: "Enter on the toggle",
      async close(page) {
        await presses(page, "Shift+Tab", 1);
        await page.keyboard.press("Enter");
      },
    },
    {
      name: "a click on the toggle",
      close: (page) => page.click(toggle),
    },
  ];

  for (const { name, close, hasTouch } of closings)
    test(`${theme}: ${name} closes the menu and leaves focus on the toggle`, () =>
      withPage(
        async (page) => {
          assert.equal(await openWithEnter(page), "Menu A");
          await close(page);
          assert.deepEqual(await closed(page), {
            focused: "toggle",
            expanded: "false",
          });
        },
        { ...options, hasTouch },
      ));

  test(`${theme}: under forced colours, Menu A draws a solid 2px outline after Enter opens the menu`, () =>
    withPage(
      async (page) => {
        assert.equal(await openWithEnter(page), "Menu A");
        const { sized, focusVisible, outline } =
          await page.evaluate(readIndicator);
        assert.deepEqual(
          { sized, focusVisible, outline },
          { sized: true, focusVisible: true, outline: "solid 2px" },
        );
      },
      { ...options, forcedColors: "active" },
    ));

  test(`${theme}: once a click outside has closed the menu, Escape and the overlay still close it back to the toggle`, () =>
    withPage(async (page) => {
      await openWithEnter(page);
      await page.click("[data-test=before]");
      assert.equal((await closed(page)).focused, "before");
      assert.equal(await openWithEnter(page), "Menu A");
      await page.keyboard.press("Escape");
      assert.deepEqual(await closed(page), {
        focused: "toggle",
        expanded: "false",
      });
      await page.click(toggle);
      await page.waitForSelector(list);
      await frames(page);
      const { x, y } = await overlayPoint(page);
      await page.mouse.click(x, y);
      assert.deepEqual(await closed(page), {
        focused: "toggle",
        expanded: "false",
      });
    }, options));

  test(`${theme}: with a dropdown open, the first Escape closes only the dropdown, and the second closes the menu and leaves focus on the toggle`, () =>
    withPage(async (page) => {
      await openWithEnter(page);
      await openDropdown(page);
      assert.deepEqual(await presses(page, "Tab", 1), ["Sub C"]);
      await page.keyboard.press("Escape");
      await page.waitForSelector(`${list} a[href="#Sub-C"]`, {
        state: "detached",
      });
      await frames(page);
      assert.equal(await focused(page), "Dropdown");
      assert.equal(await page.getAttribute(toggle, "aria-expanded"), "true");
      await page.keyboard.press("Escape");
      assert.deepEqual(await closed(page), {
        focused: "toggle",
        expanded: "false",
      });
    }, options));

  test(`${theme}: a click on the button before the Navbar closes the menu and leaves focus on that button`, () =>
    withPage(async (page) => {
      await openWithEnter(page);
      await page.click("[data-test=before]");
      assert.deepEqual(await closed(page), {
        focused: "before",
        expanded: "false",
      });
    }, options));

  test(`${theme}: a click in the list's padding leaves the menu open and focus on the item that had it`, () =>
    withPage(async (page) => {
      await openWithEnter(page);
      await presses(page, "Tab", 1);
      const box = await page.locator(list).boundingBox();
      await page.mouse.click(box.x + 4, box.y + 4);
      await frames(page);
      assert.equal(await focused(page), "Menu B");
      assert.equal(await page.getAttribute(toggle, "aria-expanded"), "true");
    }, options));

  test(`${theme}: a click on the toggle opens the menu and focuses Menu A, and the overlay closes it back to the toggle`, () =>
    withPage(async (page) => {
      await page.click(toggle);
      await page.waitForSelector(list);
      await frames(page);
      assert.equal(await focused(page), "Menu A");
      const { x, y } = await overlayPoint(page);
      await page.mouse.click(x, y);
      assert.deepEqual(await closed(page), {
        focused: "toggle",
        expanded: "false",
      });
    }, options));

  test(`${theme}: a Dialog opened from a button in the menu keeps Tab and Shift+Tab inside it, and Escape closes only the Dialog`, () =>
    withPage(
      async (page) => {
        await openWithEnter(page);
        assert.deepEqual(await presses(page, "Tab", 1), ["open-dialog"]);
        await page.keyboard.press("Enter");
        await page.waitForSelector("[data-test=dialog][data-state=open]");
        await frames(page);
        const inDialog = (seen) =>
          seen.filter((name) => !name.startsWith("dialog "));
        const tabbed = await presses(page, "Tab", 4);
        const shiftTabbed = await presses(page, "Shift+Tab", 4);
        assert.deepEqual(
          { tabbed: inDialog(tabbed), shiftTabbed: inDialog(shiftTabbed) },
          { tabbed: [], shiftTabbed: [] },
        );
        // Tab cycles through the Dialog's buttons: its two, and the close
        // cross
        assert.equal(new Set(tabbed).size, 3);
        await page.keyboard.press("Escape");
        await page.waitForSelector("[data-test=dialog]", { state: "detached" });
        await frames(page);
        assert.equal(await page.getAttribute(toggle, "aria-expanded"), "true");
      },
      { ...options, menu: "dialog" },
    ));

  // The Dialog renders at the end of `<body>`, outside the `<nav>` the mobile
  // menu is in (#316). Radix counts it as inside the dropdown, through React,
  // so focus moving there doesn't close the dropdown, which would unmount the
  // Dialog with it. The Tab tests above cover focus leaving for the toggle.
  test(`${theme}: a Dialog opened from a button in the menu's open dropdown stays open and takes focus, and the dropdown and the menu stay open, also once Escape closes it`, () =>
    withPage(
      async (page) => {
        await openWithEnter(page);
        await openDropdown(page);
        assert.deepEqual(await presses(page, "Tab", 2), [
          "Sub C",
          "open-dialog",
        ]);
        const open = () =>
          page.evaluate(
            ([toggle, list]) => ({
              dialog: document.querySelector("[data-test=dialog]") !== null,
              dropdown:
                document.querySelector(`${list} a[href="#Sub-C"]`) !== null,
              menu: document
                .querySelector(toggle)
                .getAttribute("aria-expanded"),
            }),
            [toggle, list],
          );
        await page.keyboard.press("Enter");
        await page
          .waitForSelector("[data-test=dialog]", { timeout: 1000 })
          .catch(() => {});
        await frames(page);
        const shown = await open();
        assert.deepEqual(shown, { dialog: true, dropdown: true, menu: "true" });
        assert.match(await focused(page), /^dialog /);
        await page.keyboard.press("Escape");
        await page.waitForSelector("[data-test=dialog]", { state: "detached" });
        await frames(page);
        assert.deepEqual(await open(), { ...shown, dialog: false });
        assert.equal(await focused(page), "open-dialog");
      },
      { ...options, menu: "dropdownDialog" },
    ));

  test(`${theme}: from xl: up, Tab and Shift+Tab run through the desktop menu in DOM order, and the toggle is hidden`, () =>
    withPage(
      async (page) => {
        assert.equal(await page.isVisible(toggle), false);
        await page.focus("[data-test=before]");
        assert.deepEqual(await presses(page, "Tab", 5), [
          "header Agency",
          "header Menu A",
          "header Menu B",
          "header Dropdown",
          "after-1",
        ]);
        assert.deepEqual(await presses(page, "Shift+Tab", 5), [
          "header Dropdown",
          "header Menu B",
          "header Menu A",
          "header Agency",
          "before",
        ]);
      },
      { ...options, viewport: desktop },
    ));
}

// The mobile menu's scroll lock, with real wheel, touch and pinch input
// (#281). While the menu is open, the page behind it doesn't scroll: wheels
// and swipes over the overlay and the header are cancelled, and so are those
// past either end of the list. The list itself scrolls with the wheel, a
// swipe and Tab, and a pinch or ctrl+wheel over the list or the overlay
// zooms. The lock used to sit around the Popover, which renders no element,
// so it took every event for one from outside it and cancelled them all, the
// list's and pinches included. Setting `scrollTop` from a script works
// either way, so these tests use real input only. Closing the menu releases
// the lock.

// A phone window the 30-item menu overflows (and see `landscape` above)
const shortPhone = { width: 390, height: 500 };
// The 30-item menu in that window
const longMenu = { menu: "long", viewport: shortPhone };
// How far the page is scrolled before the menu opens
const pageScroll = 200;

// Runs in the page: records each wheel and touchmove the window sees, after
// the lock's own listener on the document, and whether it was cancelled
function recordCancels() {
  window.seen = [];
  for (const type of ["wheel", "touchmove"])
    window.addEventListener(
      type,
      (event) => window.seen.push(event.defaultPrevented),
      { passive: true },
    );
}

// Whether each wheel and touchmove seen since the last call was cancelled
const cancels = (page) => page.evaluate(() => window.seen.splice(0));

// Whether the page's scroll lock is on
const locked = (page) =>
  page.evaluate(() => document.body.hasAttribute("data-scroll-locked"));

// The centre of the first element `selector` matches, as `[x, y]`
async function centre(page, selector) {
  const { x, y, width, height } = await page
    .locator(selector)
    .first()
    .boundingBox();
  return [x + width / 2, y + height / 2];
}

// Scrolls the page down by `pageScroll`, then opens the menu with a mouse
// click at the toggle's centre. Playwright's `page.click` would scroll the
// toggle into view first, which moves the page.
async function openScrolled(page) {
  await page.evaluate(recordCancels);
  await page.evaluate(
    (top) => window.scrollTo({ top, behavior: "instant" }),
    pageScroll,
  );
  await page.mouse.click(...(await centre(page, toggle)));
  await page.waitForSelector(list);
  await frames(page);
  assert.deepEqual(
    {
      scrollY: await page.evaluate(() => window.scrollY),
      locked: await locked(page),
    },
    { scrollY: pageScroll, locked: true },
  );
}

// Points on the list's middle, on the header's middle, and on the overlay
// below the list, midway across, so a pinch there stays inside the window
const listAt = (page) => centre(page, list);
const headerAt = (page) => centre(page, "header nav");
async function overlayAt(page) {
  const { width, height } = page.viewportSize();
  const box = await page.locator(list).boundingBox();
  return [width / 2, (box.y + box.height + height) / 2];
}

// Runs in the page: how far down the list and the page are, and the page's
// zoom
function readScroll(selector) {
  return {
    list: document.querySelector(selector)?.scrollTop ?? null,
    page: window.scrollY,
    scale: visualViewport.scale,
  };
}
const scrollState = (page) => page.evaluate(readScroll, list);

// How far the list can scroll
const listOverflow = (page) =>
  page.$eval(list, (element) => element.scrollHeight - element.clientHeight);

// Waits until the list, the page and the zoom have held still for five
// frames, for up to two seconds, then returns `scrollState`
async function settled(page) {
  await page.evaluate(
    (selector) =>
      new Promise((resolve) => {
        const element = document.querySelector(selector);
        let last;
        let same = 0;
        const start = performance.now();
        const tick = () => {
          const now = `${element?.scrollTop} ${window.scrollY} ${visualViewport.scale}`;
          same = now === last ? same + 1 : 0;
          last = now;
          if (same >= 5 || performance.now() - start > 2000) resolve();
          else requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }),
    list,
  );
  return scrollState(page);
}

// Waits for the element `selector` matches, or the page when it's
// `"window"`, to scroll past `from`, for up to a second, and returns how far
// down it is. Read right after the gesture: an open dropdown may close soon
// after, once the pointer is no longer over it.
async function scrolledPast(page, selector, from = 0) {
  const read = ([selector, from]) =>
    (selector === "window"
      ? window.scrollY
      : document.querySelector(selector)?.scrollTop) > from;
  await page
    .waitForFunction(read, [selector, from], { timeout: 1000 })
    .catch(() => {});
  return page.evaluate(
    (selector) =>
      selector === "window"
        ? window.scrollY
        : document.querySelector(selector).scrollTop,
    selector,
  );
}

// Turns the mouse wheel by `deltaY` at `[x, y]`, with Control held when
// `ctrl`
async function wheel(page, [x, y], deltaY, { ctrl = false } = {}) {
  await page.mouse.move(x, y);
  if (ctrl) await page.keyboard.down("Control");
  await page.mouse.wheel(0, deltaY);
  if (ctrl) await page.keyboard.up("Control");
}

// Sends raw touch events through the Chrome DevTools Protocol. Each of
// `steps` is a list of touch points; the first touches down, the rest move,
// and then every finger lifts. `Input.synthesizeScrollGesture` sends no
// touchmove in headless Chromium, and `Input.synthesizePinchGesture`
// doesn't zoom there, so the tests send the touches themselves.
async function touches(page, steps) {
  const client = await page.context().newCDPSession(page);
  try {
    const points = (step) =>
      step.map(([x, y], id) => ({ x, y, id, radiusX: 1, radiusY: 1 }));
    await client.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: points(steps[0]),
    });
    for (const step of steps.slice(1))
      await client.send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: points(step),
      });
    await client.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
  } finally {
    await client.detach();
  }
}

// One finger from `[x, y]`, moved by `deltaY` in ten steps
const swipe = (page, [x, y], deltaY) =>
  touches(
    page,
    Array.from({ length: 11 }, (_, step) => [[x, y + (deltaY * step) / 10]]),
  );

// Two fingers either side of `[x, y]`, spread from 40px to 280px apart
const pinch = (page, [x, y]) =>
  touches(
    page,
    Array.from({ length: 13 }, (_, step) => {
      const half = 20 + step * 10;
      return [
        [x - half, y],
        [x + half, y],
      ];
    }),
  );

// The two scrolling gestures. Each scrolls content down by about `deltaY`
// at `point`: the wheel turns by it, and a finger moves up by it, which
// takes a touchscreen.
const gestures = [
  {
    name: "wheel",
    hasTouch: false,
    scroll: (page, point, deltaY) => wheel(page, point, deltaY),
  },
  {
    name: "swipe",
    hasTouch: true,
    scroll: (page, point, deltaY) => swipe(page, point, -deltaY),
  },
];

for (const { name, hasTouch, scroll } of gestures)
  test(`at 390×500, with the page scrolled, a ${name} over the 30-item list scrolls it, and the page stays put`, () =>
    withPage(
      async (page) => {
        await openScrolled(page);
        await scroll(page, await listAt(page), 300);
        assert.ok(
          (await scrolledPast(page, list)) > 0,
          "the list didn't scroll",
        );
        assert.equal((await settled(page)).page, pageScroll);
      },
      { ...longMenu, hasTouch },
    ));

// Over the header the page would scroll up, as the header is at the top
for (const [where, at, deltaY] of [
  ["the overlay", overlayAt, 150],
  ["the header", headerAt, -150],
])
  for (const { name, hasTouch, scroll } of gestures)
    test(`at 390×500, a ${name} over ${where} is cancelled, and neither the page nor the list scrolls`, () =>
      withPage(
        async (page) => {
          await openScrolled(page);
          await scroll(page, await at(page), deltaY);
          const { list: listTop, page: pageTop } = await settled(page);
          const seen = await cancels(page);
          assert.deepEqual(
            {
              listTop,
              pageTop,
              seen: seen.length > 0,
              cancelled: seen.every(Boolean),
              open: await page.getAttribute(toggle, "aria-expanded"),
            },
            {
              listTop: 0,
              pageTop: pageScroll,
              seen: true,
              cancelled: true,
              open: "true",
            },
          );
        },
        { ...longMenu, hasTouch },
      ));

// A gesture past either end of the list is cancelled, so it doesn't scroll
// the page instead
for (const { name, hasTouch, scroll } of gestures)
  test(`at 390×500, a ${name} past the list's top, and one past its end once it has scrolled there, are cancelled and don't scroll the page`, () =>
    withPage(
      async (page) => {
        await openScrolled(page);
        const point = await listAt(page);
        const end = await listOverflow(page);
        assert.ok(end > 0, "the list doesn't overflow");
        const pastEnd = async (deltaY) => {
          await cancels(page);
          await scroll(page, point, deltaY);
          const { page: pageTop } = await settled(page);
          const seen = await cancels(page);
          return { pageTop, cancelled: seen.length > 0 && seen.every(Boolean) };
        };
        const atTop = await pastEnd(-150);
        for (let tried = 0; tried < 20; tried++) {
          if ((await scrollState(page)).list >= end - 1) break;
          await scroll(page, point, 300);
          await settled(page);
        }
        assert.ok((await scrollState(page)).list >= end - 1, "not at the end");
        assert.deepEqual(
          { atTop, atEnd: await pastEnd(150) },
          {
            atTop: { pageTop: pageScroll, cancelled: true },
            atEnd: { pageTop: pageScroll, cancelled: true },
          },
        );
      },
      { ...longMenu, hasTouch },
    ));

test("at 390×500, Tab from Item 1 to Item 26 scrolls the list to it, and the page stays put", () =>
  withPage(async (page) => {
    await openScrolled(page);
    assert.equal(await focused(page), "Item 1");
    await presses(page, "Tab", 25);
    assert.equal(await focused(page), "Item 26");
    assert.ok((await scrolledPast(page, list)) > 0, "the list didn't scroll");
    assert.equal((await settled(page)).page, pageScroll);
  }, longMenu));

for (const [where, at] of [
  ["the list", listAt],
  ["the overlay", overlayAt],
]) {
  test(`at 390×500, a two-finger pinch over ${where} zooms the page in`, () =>
    withPage(
      async (page) => {
        await openScrolled(page);
        await pinch(page, await at(page));
        assert.ok(
          (await settled(page)).scale > 1,
          "the pinch didn't zoom the page",
        );
      },
      { ...longMenu, hasTouch: true },
    ));

  test(`at 390×500, a ctrl+wheel over ${where} isn't cancelled`, () =>
    withPage(async (page) => {
      await openScrolled(page);
      await wheel(page, await at(page), -100, { ctrl: true });
      await settled(page);
      assert.deepEqual(await cancels(page), [false]);
    }, longMenu));
}

// At 844×390 the landscape menu fits until More opens. Every gesture starts
// inside More's content: a touch outside it would close it, and so would a
// pointer that ends up outside it, about 150ms later. So More opens with a
// tap for the swipe, leaving the mouse where it is.
for (const { name, hasTouch, scroll } of gestures)
  test(`at 844×390, with More open, a ${name} that starts in More's content scrolls the list`, () =>
    withPage(
      async (page) => {
        await openScrolled(page);
        const trigger = await centre(page, `${list} button:has-text("More")`);
        if (hasTouch) await page.touchscreen.tap(...trigger);
        else await page.mouse.click(...trigger);
        await page.waitForSelector(`${list} a[href="#Sub-8"]`);
        await frames(page);
        assert.ok(
          (await listOverflow(page)) > 0,
          "the list doesn't overflow with More open",
        );
        await scroll(page, await centre(page, `${list} a[href="#Sub-2"]`), 100);
        assert.ok(
          (await scrolledPast(page, list)) > 0,
          "the list didn't scroll",
        );
      },
      { menu: "landscape", viewport: landscape, hasTouch },
    ));

for (const [name, close] of [
  [
    "a click on the toggle",
    async (page) => page.mouse.click(...(await centre(page, toggle))),
  ],
  ["Escape", (page) => page.keyboard.press("Escape")],
])
  test(`at 390×500, closing the menu with ${name} releases the lock, and the wheel scrolls the page again`, () =>
    withPage(async (page) => {
      await openScrolled(page);
      await close(page);
      await closed(page);
      assert.equal(await locked(page), false);
      await wheel(page, [shortPhone.width / 2, shortPhone.height / 2], 300);
      assert.ok(
        (await scrolledPast(page, "window", pageScroll)) > pageScroll,
        "the page didn't scroll",
      );
    }, longMenu));

test("at 390×500, a Dialog opened from the menu scrolls its own content, and once it closes the list scrolls", () =>
  withPage(
    async (page) => {
      const content = "[data-test=dialog-scroll]";
      await openScrolled(page);
      await page.mouse.click(
        ...(await centre(page, "[data-test=open-dialog]")),
      );
      await page.waitForSelector("[data-test=dialog][data-state=open]");
      await frames(page);
      await wheel(page, await centre(page, content), 200);
      assert.ok(
        (await scrolledPast(page, content)) > 0,
        "the Dialog's content didn't scroll",
      );
      await page.keyboard.press("Escape");
      await page.waitForSelector("[data-test=dialog]", { state: "detached" });
      await frames(page);
      assert.equal(await page.getAttribute(toggle, "aria-expanded"), "true");
      await wheel(page, await listAt(page), 300);
      assert.ok((await scrolledPast(page, list)) > 0, "the list didn't scroll");
      assert.equal((await settled(page)).page, pageScroll);
    },
    { ...longMenu, menu: "dialogScroll" },
  ));

// The list's height (#282). Below `xl:` the list starts at the header's
// bottom, and is at most 80% of the window's height. In the page frame a
// Masthead sits above the sticky header, so at the page's top the header's
// bottom is 92-100px down, and 226-342px with the Masthead's explainer open.
// The list's cap now allows for that: it's the smaller of 80dvh and the space
// Radix measures below the header, so wherever that space is the smaller, the
// list ends at the window's bottom and its items scroll inside it. Before,
// the list's end ran past the window's bottom, where nothing could bring it
// into view, as the page is scroll-locked and the panel fixed. Where 80dvh
// already fits, the list keeps it.
//
// These tests open the menu with a mouse click at the toggle's centre, as
// Playwright's `page.click` would scroll the sticky toggle into view first,
// which moves the page.

const mastheadMenu = { masthead: true, menu: "items25" };
const tablet = { width: 1024, height: 768 };
const smallLandscape = { width: 667, height: 375 };

// Opens the menu, at the page's top, with a mouse click at the toggle's
// centre
async function openAtTop(page) {
  await page.mouse.click(...(await centre(page, toggle)));
  await page.waitForSelector(list);
  await frames(page);
  assert.equal(await page.evaluate(() => window.scrollY), 0);
}

// Opens the Masthead's explainer with a mouse click at its trigger's centre,
// and waits for the header to move down below it
async function openExplainer(page) {
  await page.mouse.click(
    ...(await centre(page, "[data-test=masthead-trigger]")),
  );
  await page.waitForFunction(
    () => document.querySelector("header").getBoundingClientRect().top > 100,
  );
  await frames(page);
}

// Opens the mobile menu's dropdown `title` with a mouse click at its
// trigger's centre
async function openMobileDropdown(page, title) {
  const trigger = `${list} button:has-text("${title}")`;
  await page.mouse.click(...(await centre(page, trigger)));
  await page.waitForSelector(`${trigger}[aria-expanded=true]`);
  await frames(page);
}

// Runs in the page: the header's bottom, the window's height, and the
// list's top, bottom and height; then, with the list scrolled to its end by
// script, the bottom of its last item. The wheel and a swipe reach the same
// end (#281).
function readListEnd(selector) {
  const element = document.querySelector(selector);
  const rect = element.getBoundingClientRect();
  const result = {
    header: document.querySelector("header").getBoundingClientRect().bottom,
    window: innerHeight,
    top: rect.top,
    bottom: rect.bottom,
    height: rect.height,
    overflows: element.scrollHeight > element.clientHeight,
  };
  element.scrollTop = element.scrollHeight;
  const items = element.querySelectorAll("a, button");
  result.lastItem = items[items.length - 1].getBoundingClientRect().bottom;
  return result;
}
const listEnd = (page) => page.evaluate(readListEnd, list);

// Checks that the list overflows the space below the header, ends at the
// window's bottom, within 1px, and shows its last item once scrolled to its
// end. Returns the measures.
async function assertEndsAtWindow(page) {
  const end = await listEnd(page);
  assert.ok(end.overflows, `the list doesn't overflow: ${JSON.stringify(end)}`);
  assert.ok(
    Math.abs(end.bottom - end.window) <= 1,
    `the list ends at ${end.bottom}, not at the window's bottom, ${end.window}: ${JSON.stringify(end)}`,
  );
  assert.ok(
    end.lastItem <= end.window,
    `the last item ends at ${end.lastItem}, below the window: ${JSON.stringify(end)}`,
  );
  return end;
}

for (const id of [undefined, "site-header"])
  test(`at 844×390, at the page's top below a Masthead, ${id === undefined ? "" : `with \`id="${id}"\` on the Navbar, `}the 25-item list ends at the window's bottom and its last item scrolls into view`, () =>
    withPage(
      async (page) => {
        await openAtTop(page);
        const { header } = await assertEndsAtWindow(page);
        assert.equal(header, 100);
      },
      { ...mastheadMenu, id, viewport: landscape },
    ));

test("at 667×375, at the page's top below a Masthead, the docs' menu with its dropdown open ends at the window's bottom and Menu 3 scrolls into view", () =>
  withPage(
    async (page) => {
      await openAtTop(page);
      await openMobileDropdown(page, "Menu Dropdown");
      const { header } = await assertEndsAtWindow(page);
      assert.equal(header, 92);
    },
    { masthead: true, menu: "docs", viewport: smallLandscape },
  ));

test("at 390×844, with the Masthead's explainer open, the 25-item list ends at the window's bottom and its last item scrolls into view", () =>
  withPage(
    async (page) => {
      await openExplainer(page);
      await openAtTop(page);
      const { header } = await assertEndsAtWindow(page);
      assert.ok(header > 200, `the header ends at ${header}`);
    },
    { ...mastheadMenu, viewport: phone },
  ));

// Runs in the page: the box of the focused element
function readFocusedBox() {
  const { top, bottom } = document.activeElement.getBoundingClientRect();
  return { name: document.activeElement.textContent.trim(), top, bottom };
}

test("at 844×390, at the page's top below a Masthead, Tab from Item 1 to Item 25 keeps each focused item inside the window", () =>
  withPage(
    async (page) => {
      await openAtTop(page);
      const outside = [];
      for (let index = 1; index <= 25; index++) {
        if (index > 1) await page.keyboard.press("Tab");
        const box = await page.evaluate(readFocusedBox);
        assert.equal(box.name, `Item ${index}`);
        if (box.top < 0 || box.bottom > landscape.height) outside.push(box);
      }
      assert.deepEqual(outside, []);
    },
    { ...mastheadMenu, viewport: landscape },
  ));

// Runs in the page: the focused item's ring, its box grown by `ring` on each
// side, and where it falls outside the list's scrolling box (its padding
// box) or the window, as the pixels cut on each side
function readRingCut(ring) {
  const item = document.activeElement;
  const element = item.closest("ul");
  const box = item.getBoundingClientRect();
  const outer = element.getBoundingClientRect();
  const inner = {
    left: outer.left + element.clientLeft,
    top: outer.top + element.clientTop,
    right: outer.left + element.clientLeft + element.clientWidth,
    bottom: outer.top + element.clientTop + element.clientHeight,
  };
  const ringBox = {
    left: box.left - ring,
    top: box.top - ring,
    right: box.right + ring,
    bottom: box.bottom + ring,
  };
  const cut = {};
  const round = (value) => Math.round(value * 100) / 100;
  for (const [name, clip] of [
    ["list", inner],
    ["window", { left: 0, top: 0, right: innerWidth, bottom: innerHeight }],
  ]) {
    const sides = {
      left: clip.left - ringBox.left,
      top: clip.top - ringBox.top,
      right: ringBox.right - clip.right,
      bottom: ringBox.bottom - clip.bottom,
    };
    for (const [side, by] of Object.entries(sides))
      if (by > 0.01) cut[`${name} ${side}`] = round(by);
  }
  return { name: item.textContent.trim(), cut };
}

// Tab forward from Item 1 to Item 25, then Shift+Tab back to Item 1. The
// items that Tab scrolls to stop clear of the list's edges, so each focused
// item's whole ring shows: the 3px ring, or in forced colours the 2px
// outline 2px out. Not past Item 25: the wrap back to the first item is
// #162's.
for (const [where, options, open] of [
  ["at 390×844, with the header stuck", { viewport: phone }, openScrolled],
  ["at 844×390, at the page's top", { viewport: landscape }, openAtTop],
])
  for (const forcedColors of ["none", "active"])
    test(`${where}, ${forcedColors === "active" ? "in forced colours, " : ""}Tab to Item 25 and Shift+Tab back to Item 1 show each focused item's whole ring inside the list and the window`, () =>
      withPage(
        async (page) => {
          await open(page);
          const ring = forcedColors === "active" ? 4 : 3;
          const cuts = [];
          const check = async () => {
            const { name, cut } = await page.evaluate(readRingCut, ring);
            if (Object.keys(cut).length > 0) cuts.push({ name, cut });
            return name;
          };
          const seen = [await check()];
          for (let pressed = 0; pressed < 24; pressed++) {
            await page.keyboard.press("Tab");
            seen.push(await check());
          }
          for (let pressed = 0; pressed < 24; pressed++) {
            await page.keyboard.press("Shift+Tab");
            seen.push(await check());
          }
          assert.deepEqual(
            [seen[0], seen[24], seen[48]],
            ["Item 1", "Item 25", "Item 1"],
          );
          assert.deepEqual(cuts, []);
        },
        { ...mastheadMenu, ...options, forcedColors },
      ));

// Where 80dvh measured from the header's bottom fits, the list keeps it
for (const [where, viewport, open, height] of [
  ["at 390×844, with the header stuck", phone, openScrolled, 675.2],
  ["at 1024×768, at the page's top", tablet, openAtTop, 614.4],
])
  test(`${where} below a Masthead, the 25-item list keeps its 80dvh height, ${height}px`, () =>
    withPage(
      async (page) => {
        await open(page);
        const end = await listEnd(page);
        assert.ok(
          Math.abs(end.height - height) < 0.5,
          `the list is ${end.height}px tall`,
        );
      },
      { ...mastheadMenu, viewport },
    ));

// Resizes the window to `viewport`, waits for Radix to measure the space
// below the header again, for up to a second, then returns `listEnd`
async function listAfterResize(page, viewport) {
  await page.setViewportSize(viewport);
  await page
    .waitForFunction(
      (selector) => {
        const element = document.querySelector(selector);
        const space = getComputedStyle(element).getPropertyValue(
          "--radix-popover-content-available-height",
        );
        const below =
          innerHeight -
          document.querySelector("header").getBoundingClientRect().bottom;
        return Math.abs(parseFloat(space) - below) <= 1;
      },
      list,
      { timeout: 1000 },
    )
    .catch(() => {});
  await frames(page);
  return listEnd(page);
}

test("opened at 390×844 below a Masthead, the 25-item list stays inside the window as it turns to 844×390, and is 675.2px tall again once it turns back", () =>
  withPage(
    async (page) => {
      await openAtTop(page);
      const portrait = await listEnd(page);
      const turned = await listAfterResize(page, landscape);
      assert.ok(
        turned.bottom <= landscape.height + 1 &&
          turned.lastItem <= landscape.height,
        `turned, the list ends at ${turned.bottom}, its last item at ${turned.lastItem}`,
      );
      const back = await listAfterResize(page, phone);
      assert.deepEqual(
        [portrait.height, back.height].map(
          (height) => Math.round(height * 10) / 10,
        ),
        [675.2, 675.2],
      );
    },
    { ...mastheadMenu, viewport: phone },
  ));

// Where the space below the header isn't measured, the cap falls back to
// 80dvh, rather than none. Radix measures it once Popper has placed the
// panel, so it's unset in the frames before that (React 18), and wherever
// the menu finds no anchor (an author's `id` did that until #216). A
// stylesheet that unsets the variable stands in for both here.
test("at 844×390, below a Masthead, with the space below the header unmeasured, the 25-item list is capped at 80dvh, 312px", () =>
  withPage(
    async (page) => {
      await page.addStyleTag({
        content:
          "[data-radix-popper-content-wrapper]>*{--radix-popover-content-available-height:initial!important}",
      });
      await openAtTop(page);
      const { height } = await listEnd(page);
      assert.ok(Math.abs(height - 312) < 0.5, `the list is ${height}px tall`);
    },
    { ...mastheadMenu, viewport: landscape },
  ));

// The menu's hover and open fills, in both themes and both menus (#294). A
// hovered NavbarMenuItem, a hovered item of a NavbarMenuDropdown and the
// open dropdown's trigger fill with `bg-washed-active`, as Dropdown and
// Select highlight an item on the same `bg-dialog` panel. They filled with
// `bg-washed`, which in dark is `gray-850`, the mobile menu's `bg-dialog`
// panel's own colour, so there they never showed. In light the two tokens
// are both `gray-100`, so light is unchanged. Each fill differs from the
// first painted surface under it: the mobile menu's list below `xl:`, and
// the header or the desktop dropdown's panel from `xl:` up. Its text stays
// a resting item's colour. The trigger is read with the pointer on the
// dropdown's first item, off the trigger.

// Runs in the page: `element`'s fill, its text's colour (its link's, for an
// item), and the fill of the first ancestor that paints one, or "none"
function readFill(element) {
  const painted = (colour) =>
    !/^rgba\(.*, 0\)$/.test(colour) && colour !== "transparent";
  let surface = element.parentElement;
  while (surface && !painted(getComputedStyle(surface).backgroundColor))
    surface = surface.parentElement;
  const text = element.querySelector("a") ?? element;
  return {
    fill: getComputedStyle(element).backgroundColor,
    surface: surface ? getComputedStyle(surface).backgroundColor : "none",
    text: getComputedStyle(text).color,
  };
}

// Runs in the page: the colours the fills are checked against. A probe with
// the `bg-bg-washed-active` utility gives that token's colour, and Menu 3's
// link, wherever the menu is, a resting item's text colour.
function readReferences() {
  const probe = document.createElement("span");
  probe.className = "bg-bg-washed-active";
  document.body.append(probe);
  const washedActive = getComputedStyle(probe).backgroundColor;
  probe.remove();
  const resting = document.querySelector(
    "[data-radix-popper-content-wrapper] a[href='#Menu-3'], header nav a[href='#Menu-3']",
  );
  return { washedActive, restingText: getComputedStyle(resting).color };
}

// `gray-100`, which `bg-washed` and `bg-washed-active` both are in light, so
// light's fills are what they were before #294
const lightFill = "rgb(244, 244, 245)";

for (const theme of themes)
  for (const [where, viewport] of [
    ["at 390px, in the mobile menu", phone],
    ["at 1440px, in the desktop menu", desktop],
  ])
    test(`${theme}: ${where}, a hovered item, the open dropdown's trigger and a hovered dropdown item fill with \`bg-washed-active\`, which differs from the surface under them, and their text doesn't change`, () =>
      withPage(
        async (page) => {
          const mobile = viewport === phone;
          // Where the menu's items are
          const scope = mobile ? list : "header nav";
          if (mobile) await openAtTop(page);
          const item = (name) =>
            `${scope} li:has(> a[href="#${name.replaceAll(" ", "-")}"])`;
          const trigger = `${scope} button:has-text("Menu Dropdown")`;
          const fillOf = (selector) =>
            page.locator(selector).first().evaluate(readFill);
          const readings = {};

          await page.mouse.move(...(await centre(page, item("Menu 1"))));
          await frames(page);
          readings["hovered item"] = await fillOf(item("Menu 1"));

          await page.mouse.click(...(await centre(page, trigger)));
          await page.waitForSelector(`${trigger}[aria-expanded=true]`);
          await page.waitForSelector(item("Submenu 1"));
          await page.mouse.move(...(await centre(page, item("Submenu 1"))));
          await frames(page);
          assert.equal(
            await page.getAttribute(trigger, "aria-expanded"),
            "true",
          );
          readings["open trigger"] = await fillOf(trigger);
          readings["hovered dropdown item"] = await fillOf(item("Submenu 1"));

          const { washedActive, restingText } =
            await page.evaluate(readReferences);
          if (theme === "light") assert.equal(washedActive, lightFill);
          const actual = {};
          const expected = {};
          for (const [state, { fill, surface, text }] of Object.entries(
            readings,
          )) {
            actual[state] = {
              fill,
              "surface painted": surface !== "none",
              "differs from the surface": fill !== surface,
              text,
            };
            expected[state] = {
              fill: washedActive,
              "surface painted": true,
              "differs from the surface": true,
              text: restingText,
            };
          }
          assert.deepEqual(actual, expected);
        },
        { menu: "docs", viewport, theme },
      ));
