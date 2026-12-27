// A long Dialog keeps its header, footer and close cross in view while its
// content scrolls (#569), as the design guideline says. They used to scroll
// away with the content. In Chromium, with real keys: a part that would leave
// the content less than 100px lets go, the footer first; focus the keyboard
// moves is never behind a stuck part; and a line divides a stuck part from
// content passing under it. AlertDialog, and a Dialog that fits, don't change.
//
// The page is dialog-sticky.page.jsx: the React components themselves,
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
  new URL("./dialog-sticky.page.jsx", import.meta.url),
);
// The page imports React and the components' dependencies from where the
// components resolve them, so the bundle has one copy of React
const reactModules = fileURLToPath(
  new URL("../../react/node_modules", import.meta.url),
);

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
    compile(
      `${fullCssSources()}\n@source "${pageSource}";\n@source inline("static block bg-white/50 gap-4 p-6 max-h-none overflow-visible bg-bg-primary-50");`,
    ),
  ]);
  css = compiled;
  script = bundle.outputFiles[0].text.replaceAll("</script", "<\\/script");
  browser = await chromium.launch();
});
after(() => browser?.close());

const still =
  "*,::before,::after{transition:none!important;animation:none!important}";

const desktop = { width: 1024, height: 768 };
const phone = { width: 375, height: 667 };
const sideways = { width: 667, height: 331 };
const zoomed = { width: 320, height: 256 };
const name = ({ width, height }) => `${width}×${height}`;

// Opens the dialog in a window of `viewport`'s size with Enter, and runs
// `use` on the page. Nothing logs an error or a warning, and the page behind
// never scrolls.
async function withDialog(viewport, options, use, { animated = false } = {}) {
  const context = await browser.newContext({ viewport });
  try {
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (["error", "warning"].includes(message.type()))
        errors.push(message.text());
    });
    await page.setContent(
      `<!doctype html><html lang="ms" class="${theme}" data-theme="${theme}"><head><style>${css}${animated ? "" : still}</style></head><body class="bg-bg-white"><div id="root"></div><script>window.options = ${JSON.stringify(options)}</script><script>${script}</script></body></html>`,
    );
    await page
      .getByRole("button", { name: "Open", exact: true })
      .press("Enter");
    await page.waitForFunction(() =>
      document.activeElement.closest("[role=dialog], [role=alertdialog]"),
    );
    await use(page);
    assert.equal(await page.evaluate(() => window.scrollY), 0);
    assert.deepEqual(errors, []);
  } finally {
    await context.close();
  }
}

// Runs `body` as a test in each theme
let theme;
function inBothThemes(name, body) {
  for (const each of ["light", "dark"])
    test(`${each}: ${name}`, () => {
      theme = each;
      return body();
    });
}

const dialog = (page) => page.locator("[role=dialog], [role=alertdialog]");

// Two frames, for the dialog to answer a scroll or a change of size
const settle = (page) =>
  page.evaluate(
    () =>
      new Promise((done) =>
        requestAnimationFrame(() => requestAnimationFrame(done)),
      ),
  );

// Scrolls the dialog to `part` of its way, 0 to 1
const scrollTo = async (page, part) => {
  await dialog(page).evaluate((dialog, part) => {
    dialog.scrollTop = part * (dialog.scrollHeight - dialog.clientHeight);
  }, part);
  await settle(page);
};

// How far the title, the last action and the close cross are from the edges
// they belong to: the title's and the cross's tops from the dialog's top, the
// cross's right from its right, and the action's bottom from its bottom
const places = (page) =>
  dialog(page).evaluate((dialog) => {
    const box = (element) => element.getBoundingClientRect();
    const outer = box(dialog);
    const button = (name) =>
      box(
        [...dialog.querySelectorAll("button")].find(
          (button) => button.textContent === name,
        ),
      );
    const round = Math.round;
    const cross = button("Close");
    return {
      title: round(box(dialog.querySelector("h2")).top - outer.top),
      action: round(outer.bottom - button("Simpan").bottom),
      cross: [round(cross.top - outer.top), round(outer.right - cross.right)],
    };
  });
// With the dialog's 1px border: the header's and the footer's 24px padding,
// and the cross's 16px
const inPlace = { title: 25, action: 25, cross: [17, 17] };

for (const viewport of [desktop, phone, sideways])
  inBothThemes(
    `${name(viewport)}: a long dialog's title, actions and close cross stay in place as it scrolls`,
    () =>
      withDialog(viewport, {}, async (page) => {
        for (const part of [0, 0.3, 0.7, 1]) {
          await scrollTo(page, part);
          assert.deepEqual(await places(page), inPlace, `scrolled ${part}`);
        }
      }),
  );

inBothThemes(
  `${name(zoomed)}: the footer scrolls with the content, and the title and close cross stay`,
  () =>
    withDialog(zoomed, {}, async (page) => {
      await scrollTo(page, 0.5);
      const { action, ...rest } = await places(page);
      assert.ok(action < 0, `the action is ${action}px inside the dialog`);
      assert.deepEqual(rest, { title: inPlace.title, cross: inPlace.cross });
      await scrollTo(page, 1);
      assert.deepEqual(await places(page), inPlace);
    }),
);

inBothThemes(
  `${name(zoomed)}: a header that leaves the content less than 100px scrolls too, with the close cross`,
  () =>
    withDialog(
      zoomed,
      { title: "Kemas kini profil dan alamat surat-menyurat anda ".repeat(4) },
      async (page) => {
        assert.deepEqual((await places(page)).cross, inPlace.cross);
        await scrollTo(page, 0.5);
        const { title, action, cross } = await places(page);
        assert.ok(title < 0 && action < 0 && cross[0] < 0);
      },
    ),
);

inBothThemes(
  "the parts let go as the window gets too short, and stick again as it grows",
  () =>
    withDialog(phone, {}, async (page) => {
      await scrollTo(page, 0.5);
      assert.deepEqual(await places(page), inPlace);
      await page.setViewportSize({ width: 375, height: 280 });
      await settle(page);
      assert.ok((await places(page)).action < 0);
      await page.setViewportSize(phone);
      await settle(page);
      assert.deepEqual(await places(page), inPlace);
    }),
);

inBothThemes(
  "the parts let go when the title grows, without a render of the dialog",
  () =>
    withDialog(sideways, {}, async (page) => {
      await scrollTo(page, 0.5);
      assert.deepEqual(await places(page), inPlace);
      await page.evaluate(() => {
        document.querySelector("h2").textContent = "Kemas kini profil ".repeat(
          12,
        );
      });
      await settle(page);
      const { title, action } = await places(page);
      assert.equal(title, inPlace.title);
      assert.ok(action < 0);
    }),
);

// What has focus, and whether nothing hides it: it and the 3px its ring takes
// are inside the dialog, and clear of a stuck header or footer it isn't in
const focus = (page) =>
  dialog(page).evaluate((dialog) => {
    const active = document.activeElement;
    const box = (element) => element.getBoundingClientRect();
    const { left, right, top, bottom } = box(active);
    const outer = box(dialog);
    // The header is meant to show round the close cross
    const ring = active.textContent === "Close" ? -2 : 2;
    const x = [left + 4, (left + right) / 2, right - 4];
    const clear = [top - ring, (top + bottom) / 2, bottom + ring].every((y) =>
      x.every((x) => {
        const over = document.elementFromPoint(x, y);
        return over && (over.contains(active) || active.contains(over));
      }),
    );
    return {
      focused: active.ariaLabel || active.textContent.trim(),
      whole: top - 3 >= outer.top && bottom + 3 <= outer.bottom && clear,
    };
  });

const fieldNames = Array.from({ length: 14 }, (_, n) => `Medan ${n + 1}`);
const order = [...fieldNames, "Padam", "Batal", "Simpan", "Close"];

for (const viewport of [desktop, phone, sideways, zoomed])
  inBothThemes(
    `${name(viewport)}: Tab and Shift+Tab, wrapping too, never leave focus behind a stuck part`,
    () =>
      withDialog(viewport, { border: true }, async (page) => {
        const visit = async (key, names) => {
          for (const name of names) {
            await page.keyboard.press(key);
            assert.deepEqual(await focus(page), {
              focused: name,
              whole: true,
            });
          }
        };
        assert.equal((await focus(page)).focused, order[0]);
        await visit("Tab", [...order.slice(1), ...order]);
        await visit("Shift+Tab", [...order].reverse().slice(1));
        await visit("Shift+Tab", [...order].reverse());
      }),
  );

inBothThemes(
  "focus that moves to a control in a stuck part leaves the content where it is",
  () =>
    withDialog(phone, {}, async (page) => {
      const scrolled = () =>
        dialog(page).evaluate((dialog) => dialog.scrollTop);
      const last = page.getByLabel("Medan 14");
      await last.evaluate((field) => field.focus({ preventScroll: true }));
      for (const [key, names] of [
        ["Tab", ["Padam", "Batal", "Simpan", "Close"]],
        ["Shift+Tab", ["Simpan", "Batal", "Padam"]],
      ])
        for (const name of names) {
          await scrollTo(page, 0.4);
          const before = await scrolled();
          await page.keyboard.press(key);
          await settle(page);
          assert.equal((await focus(page)).focused, name);
          assert.equal(await scrolled(), before, `${key} to ${name}`);
        }
      // Past the first field and back round to the cross, too
      await page
        .getByLabel("Medan 1", { exact: true })
        .evaluate((field) => field.focus({ preventScroll: true }));
      await scrollTo(page, 0.4);
      const before = await scrolled();
      await page.keyboard.press("Shift+Tab");
      await settle(page);
      assert.equal((await focus(page)).focused, "Close");
      assert.equal(await scrolled(), before);
    }),
);

// Whether the dialog itself has focus, and how far it's scrolled
const atOpen = (page) =>
  dialog(page).evaluate((dialog) => ({
    own: document.activeElement === dialog,
    scrolled: dialog.scrollTop,
  }));

inBothThemes(
  "a dialog whose first control is behind the stuck footer opens at its top, with focus on itself",
  () =>
    withDialog(phone, { text: 400 }, async (page) => {
      assert.deepEqual(await atOpen(page), { own: true, scrolled: 0 });
    }),
);

inBothThemes(
  "a dialog whose first control is in the stuck footer focuses it, at its top",
  () =>
    withDialog(phone, { text: 1000, fields: 0 }, async (page) => {
      assert.deepEqual(await atOpen(page), { own: false, scrolled: 0 });
      assert.deepEqual(await focus(page), { focused: "Padam", whole: true });
    }),
);

for (const viewport of [desktop, phone, sideways])
  for (const autoFocus of [1, 5, 8, 11, 14])
    inBothThemes(
      `${name(viewport)}: \`autoFocus\` on field ${autoFocus} decides, and it's clear of the stuck parts`,
      () =>
        withDialog(viewport, { autoFocus }, async (page) => {
          await settle(page);
          assert.deepEqual(await focus(page), {
            focused: `Medan ${autoFocus}`,
            whole: true,
          });
        }),
    );

inBothThemes(
  "`autoFocus` is clear of the stuck parts with the opening animation too",
  () =>
    withDialog(
      phone,
      { autoFocus: 11 },
      async (page) => {
        await dialog(page).evaluate((dialog) =>
          Promise.all(dialog.getAnimations().map(({ finished }) => finished)),
        );
        await settle(page);
        assert.deepEqual(await focus(page), {
          focused: "Medan 11",
          whole: true,
        });
      },
      { animated: true },
    ),
);

inBothThemes(
  `the ring of a dialog that has focus itself goes round its stuck parts`,
  () =>
    withDialog(phone, { text: 400, border: true }, async (page) => {
      const box = await dialog(page).boundingBox();
      const middle = box.x + box.width / 2;
      const right = box.x + box.width - 3;
      const bottom = box.y + box.height;
      const points = {
        fill: [box.x + 12, box.y + 200],
        content: [box.x + 2, box.y + 200],
        top: [middle, box.y + 2],
        "header, left": [box.x + 2, box.y + 40],
        "header, right": [right, box.y + 40],
        "footer, left": [box.x + 2, bottom - 60],
        "footer, right": [right, bottom - 60],
        bottom: [middle, bottom - 3],
      };
      const png = (await page.screenshot()).toString("base64");
      const colours = await page.evaluate(
        async ({ png, points }) => {
          const image = new Image();
          image.src = `data:image/png;base64,${png}`;
          await image.decode();
          const canvas = new OffscreenCanvas(image.width, image.height);
          const context = canvas.getContext("2d", {
            willReadFrequently: true,
          });
          context.drawImage(image, 0, 0);
          const at = ([x, y]) =>
            context.getImageData(Math.round(x), Math.round(y), 1, 1).data;
          return Object.fromEntries(
            Object.entries(points).map(([name, point]) => [
              name,
              at(point).join(),
            ]),
          );
        },
        { png, points },
      );
      const { fill, content, ...rest } = colours;
      assert.notEqual(content, fill);
      for (const [name, colour] of Object.entries(rest))
        assert.equal(colour, content, name);
    }),
);

inBothThemes("a control in a footer that lets go scrolls into view", () =>
  withDialog(phone, {}, async (page) => {
    await page
      .getByRole("button", { name: "Simpan" })
      .evaluate((button) => button.focus({ preventScroll: true }));
    await scrollTo(page, 0.2);
    await page.setViewportSize({ width: 375, height: 280 });
    await settle(page);
    assert.deepEqual(await focus(page), { focused: "Simpan", whole: true });
  }),
);

inBothThemes("a field that a shorter window would hide stays in view", () =>
  withDialog(phone, {}, async (page) => {
    for (let n = 1; n < 7; n++) await page.keyboard.press("Tab");
    assert.deepEqual(await focus(page), { focused: "Medan 7", whole: true });
    await page.setViewportSize({ width: 375, height: 480 });
    await settle(page);
    assert.deepEqual(await focus(page), { focused: "Medan 7", whole: true });
  }),
);

inBothThemes(
  "a window that changes size doesn't scroll back to a field the user scrolled away from",
  () =>
    withDialog(phone, {}, async (page) => {
      await scrollTo(page, 1);
      assert.equal((await focus(page)).whole, false);
      await page.setViewportSize({ width: 375, height: 600 });
      await settle(page);
      assert.equal((await focus(page)).whole, false);
    }),
);

// The lines a header and a footer draw between them and the content: how many
// 1px rows of the divider's colour lie within 2px of each one's edge, halfway
// across, from a screenshot
const lines = async (page) => {
  const edges = await dialog(page).evaluate((dialog) => {
    const box = (element) => element.getBoundingClientRect();
    const [header, , footer] = dialog.children;
    const probe = dialog.appendChild(document.createElement("i"));
    probe.className = "border-otl-gray-200 hidden";
    const colour = getComputedStyle(probe).borderTopColor;
    probe.remove();
    return {
      colour,
      x: box(dialog).left + 8,
      header: box(header).bottom,
      footer: box(footer).top,
    };
  });
  await settle(page);
  const png = (await page.screenshot()).toString("base64");
  return page.evaluate(
    async ({ png, edges }) => {
      const image = new Image();
      image.src = `data:image/png;base64,${png}`;
      await image.decode();
      const canvas = new OffscreenCanvas(image.width, image.height);
      const context = canvas.getContext("2d", { willReadFrequently: true });
      context.drawImage(image, 0, 0);
      const colour = edges.colour.match(/\d+/g).slice(0, 3).join();
      const count = (edge) =>
        [-2, -1, 0, 1].filter((row) => {
          const y = Math.round(edge) + row;
          const [r, g, b] = context.getImageData(edges.x, y, 1, 1).data;
          return `${r},${g},${b}` === colour;
        }).length;
      return { header: count(edges.header), footer: count(edges.footer) };
    },
    { png, edges },
  );
};

{
  inBothThemes(
    `a stuck part shows a line only while content passes under it, and nothing moves`,
    () =>
      withDialog(phone, {}, async (page) => {
        const height = () =>
          dialog(page).evaluate((dialog) => dialog.scrollHeight);
        const before = await height();
        assert.deepEqual(await lines(page), { header: 0, footer: 1 });
        await scrollTo(page, 0.5);
        assert.deepEqual(await lines(page), { header: 1, footer: 1 });
        await scrollTo(page, 1);
        assert.deepEqual(await lines(page), { header: 1, footer: 0 });
        assert.equal(await height(), before);
      }),
  );

  inBothThemes(`with \`border\`, each part keeps its one line`, () =>
    withDialog(phone, { border: true }, async (page) => {
      for (const part of [0, 0.5, 1]) {
        await scrollTo(page, part);
        assert.deepEqual(await lines(page), { header: 1, footer: 1 });
      }
    }),
  );
}

inBothThemes(
  "`static` on the header stops it sticking, with the close cross, and the footer still does",
  () =>
    withDialog(phone, { header: "static" }, async (page) => {
      assert.deepEqual(await places(page), inPlace);
      await scrollTo(page, 0.5);
      const { title, action, cross } = await places(page);
      assert.ok(title < 0 && cross[0] < 0);
      assert.equal(action, inPlace.action);
    }),
);

inBothThemes(
  "`static` on the footer stops it sticking, and the header still does",
  () =>
    withDialog(phone, { footer: "static" }, async (page) => {
      await scrollTo(page, 0.5);
      const { action, ...rest } = await places(page);
      assert.ok(action < 0);
      assert.deepEqual(rest, { title: inPlace.title, cross: inPlace.cross });
    }),
);

inBothThemes(
  "a header and footer inside a wrapper scroll with the content",
  () =>
    withDialog(phone, { wrapped: true }, async (page) => {
      await scrollTo(page, 0.5);
      const { title, action, cross } = await places(page);
      assert.ok(title < 0 && action < 0 && cross[0] < 0);
    }),
);

inBothThemes("a long AlertDialog scrolls as a whole", () =>
  withDialog(phone, { alert: true }, async (page) => {
    await scrollTo(page, 0.5);
    const { title, action, cross } = await places(page);
    assert.ok(title < 0 && action < 0 && cross[0] < 0);
  }),
);

inBothThemes(
  "a dialog's own gap and padding move neither its content nor its close cross as the header sticks",
  () =>
    withDialog(phone, { body: "gap-4 p-6" }, async (page) => {
      const read = () =>
        dialog(page).evaluate((dialog) => {
          const top = dialog.getBoundingClientRect().top - dialog.scrollTop;
          return [
            ...["h2", "input"].map((name) =>
              Math.round(
                dialog.querySelector(name).getBoundingClientRect().top - top,
              ),
            ),
            dialog.scrollHeight,
          ];
        });
      const stuck = await read();
      assert.deepEqual((await places(page)).cross, inPlace.cross);
      await scrollTo(page, 0.5);
      assert.deepEqual((await places(page)).cross, inPlace.cross);
      await scrollTo(page, 0);
      // Without a header that sticks, the cross isn't in the column
      await page
        .locator("h2")
        .evaluate((title) => (title.parentElement.style.position = "static"));
      await page.evaluate(() => window.setTitle("Kemas kini profil "));
      await settle(page);
      await page.evaluate(() => window.setTitle("Kemas kini profil"));
      await settle(page);
      assert.deepEqual(await read(), stuck);
    }),
);

inBothThemes(
  "an author's `max-h-none` and `overflow-visible` win, and nothing sticks",
  () =>
    withDialog(phone, { body: "max-h-none overflow-visible" }, async (page) => {
      const { height } = await dialog(page).boundingBox();
      assert.ok(height > phone.height);
    }),
);

inBothThemes(
  "a stuck part takes the dialog's fill, or the one its author gives it",
  () =>
    withDialog(
      phone,
      { body: "bg-bg-primary-50", footer: "bg-bg-white" },
      async (page) => {
        const [white, body, header, , footer] = await dialog(page).evaluate(
          (dialog) =>
            [document.body, dialog, ...dialog.children].map(
              (element) => getComputedStyle(element).backgroundColor,
            ),
        );
        assert.equal(header, body);
        assert.notEqual(footer, body);
        assert.equal(footer, white);
      },
    ),
);

for (const layer of ["select", "dropdown", "popover", "tooltip"])
  inBothThemes(
    `a ${layer} opened from the dialog shows above the stuck footer`,
    () =>
      withDialog(phone, { layer, text: 280 }, async (page) => {
        const trigger = page.getByRole(
          layer === "select" ? "combobox" : "button",
          { name: "Buka", exact: true },
        );
        if (layer === "tooltip") await trigger.hover();
        else await trigger.click();
        const shown = page.locator("[data-test=layer]");
        await shown.waitFor();
        await settle(page);
        const seen = await shown.evaluate((layer) => {
          const { left, bottom, width } = layer.getBoundingClientRect();
          const footer = document.querySelector("[role=dialog]").children[2];
          const { top } = footer.getBoundingClientRect();
          return {
            reaches: bottom > top + 8,
            shows: layer.contains(
              document.elementFromPoint(left + width / 2, top + 4),
            ),
          };
        });
        assert.deepEqual(seen, { reaches: true, shows: true });
      }),
  );

inBothThemes(
  "in a dialog its author lays out as a block, the close cross stays in the header's corner at rest",
  () =>
    withDialog(phone, { body: "block" }, async (page) => {
      assert.deepEqual(await places(page), inPlace);
      await scrollTo(page, 0.5);
      // Only a column can lift the cross out of its place, so here it scrolls
      const { title, action } = await places(page);
      assert.deepEqual([title, action], [inPlace.title, inPlace.action]);
    }),
);

inBothThemes(
  "the footer lets go with 99px left for the content, and the header does too",
  () =>
    withDialog(phone, {}, async (page) => {
      // The dialog is the window's height less 36px, and has a 1px border
      const [header, footer] = await dialog(page).evaluate((dialog) =>
        [dialog.children[0], dialog.children[2]].map(
          (part) => part.offsetHeight,
        ),
      );
      const stuck = async (room) => {
        await page.setViewportSize({ width: phone.width, height: room + 38 });
        await settle(page);
        await scrollTo(page, 0.5);
        const { title, action } = await places(page);
        return [title === inPlace.title, action === inPlace.action];
      };
      assert.deepEqual(await stuck(header + footer + 100), [true, true]);
      assert.deepEqual(await stuck(header + footer + 99), [true, false]);
      assert.deepEqual(await stuck(header + 100), [true, false]);
      assert.deepEqual(await stuck(header + 99), [false, false]);
    }),
);

inBothThemes("a control in a header that lets go scrolls into view", () =>
  withDialog(phone, {}, async (page) => {
    await page
      .getByRole("button", { name: "Close" })
      .evaluate((button) => button.focus({ preventScroll: true }));
    await scrollTo(page, 0.5);
    await page.setViewportSize({ width: 375, height: 160 });
    await settle(page);
    assert.deepEqual(await focus(page), { focused: "Close", whole: true });
  }),
);

inBothThemes(
  "a field that content growing above it would push behind the footer stays in view",
  () =>
    withDialog(phone, { text: 100, autoFocus: 5 }, async (page) => {
      assert.deepEqual(await focus(page), { focused: "Medan 5", whole: true });
      await page.getByText("Arahan").evaluate((text) => {
        text.style.height = "300px";
      });
      await settle(page);
      assert.deepEqual(await focus(page), { focused: "Medan 5", whole: true });
    }),
);

inBothThemes(
  "a footer that grows by a few pixels leaves a field's whole ring in view",
  () =>
    withDialog(phone, {}, async (page) => {
      // Where the keyboard leaves a field it scrolls up to: 4px clear
      await page.getByLabel("Medan 10").evaluate((field) => {
        field.focus({ preventScroll: true });
        const dialog = field.closest("[role=dialog]");
        const footer = dialog.children[2].getBoundingClientRect().top;
        dialog.scrollTop += field.getBoundingClientRect().bottom - (footer - 4);
      });
      await settle(page);
      assert.deepEqual(await focus(page), { focused: "Medan 10", whole: true });
      await dialog(page).evaluate((dialog) => {
        dialog.children[2].style.paddingTop = "27px";
      });
      await settle(page);
      assert.deepEqual(await focus(page), { focused: "Medan 10", whole: true });
    }),
);

inBothThemes(
  "in a dialog that fits, the header and footer have no fill or place of their own",
  () =>
    withDialog(desktop, { fields: 2, body: "bg-white/50" }, async (page) => {
      const styles = await dialog(page).evaluate((dialog) =>
        [dialog.children[0], dialog.children[2]].map((part) => {
          const { backgroundColor, position } = getComputedStyle(part);
          return [backgroundColor, position];
        }),
      );
      assert.deepEqual(styles, [
        ["rgba(0, 0, 0, 0)", "static"],
        ["rgba(0, 0, 0, 0)", "static"],
      ]);
    }),
);
