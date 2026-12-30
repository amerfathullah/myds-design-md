// The components the library gained last from the guideline, in Chromium, with
// real keyboard and mouse input: what each one does, and the measures the
// guideline draws. The text's width depends on the machine's fonts, so
// nothing here does.
//
// The page is guideline-components.page.jsx: the React components themselves,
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
  new URL("./guideline-components.page.jsx", import.meta.url),
);
const reactModules = fileURLToPath(
  new URL("../../react/node_modules", import.meta.url),
);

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
  html = `<!doctype html><html><head><style>${css}</style></head><body class="bg-bg-white"><div id="root" class="p-6"></div><script>${script}</script></body></html>`;
  browser = await chromium.launch();
});
after(() => browser?.close());

// Runs `use` on the page that shows `show`. Nothing logs an error or a
// warning, and no request leaves the page.
async function withPage(show, use, viewport = { width: 900, height: 800 }) {
  const context = await browser.newContext({
    viewport,
    reducedMotion: "reduce",
  });
  try {
    const page = await context.newPage();
    page.setDefaultTimeout(5000);
    const logged = [];
    page.on("console", (message) => {
      if (["error", "warning"].includes(message.type()))
        logged.push(message.text());
    });
    page.on("pageerror", (error) => logged.push(String(error)));
    await page.route("**/*", (route) =>
      route.fulfill({ contentType: "text/html", body: html }),
    );
    await page.goto(`http://test.local/?show=${show}`);
    await page.locator("#root > *").first().waitFor();
    await use(page);
    assert.deepEqual(logged, []);
  } finally {
    await context.close();
  }
}

const submitted = async (page) => {
  await page.getByRole("button", { name: "Send" }).click();
  return page.evaluate(() => window.submitted.at(-1));
};
const css = (locator, property, pseudo) =>
  locator.evaluate(
    (element, [property, pseudo]) =>
      getComputedStyle(element, pseudo)[property],
    [property, pseudo],
  );
// Waits for focus to be on it, as Radix moves it in a later task
const focused = async (locator) => {
  const element = await locator.elementHandle();
  await locator
    .page()
    .waitForFunction((element) => element === document.activeElement, element);
};
const hasFocus = (locator) =>
  locator.evaluate((element) => element === document.activeElement);

test("Backlink is a link whose text alone is underlined on hover", () =>
  withPage("backlink", async (page) => {
    const link = page.getByRole("link", { name: "Back", exact: true });
    assert.equal(await css(link, "textDecorationLine"), "none");
    await link.hover();
    assert.equal(await css(link, "textDecorationLine"), "underline");
    // A flex container's underline doesn't reach a replaced item, the arrow
    assert.match(await css(link, "display"), /flex$/);
    const routed = page.getByRole("link", { name: "Back to all articles" });
    assert.equal(await routed.locator("svg").count(), 1);
    await routed.click();
    assert.equal(new URL(page.url()).hash, "#articles");
  }));

test("CharacterCount counts down, warns, and stops the form past the limit", () =>
  withPage("character-count", async (page) => {
    const field = page.getByRole("textbox", { name: "Message" });
    const count = page.locator("textarea + p");
    const colour = async (name) => [
      await css(count, "color"),
      await page.evaluate((name) => {
        const probe = document.body.appendChild(document.createElement("i"));
        probe.className = `text-${name}`;
        const { color } = getComputedStyle(probe);
        probe.remove();
        return color;
      }, name),
    ];
    assert.equal(await count.textContent(), "20 characters remaining");
    assert.equal(
      await field.getAttribute("aria-describedby"),
      await count.getAttribute("id"),
    );
    assert.equal(...(await colour("txt-black-500")));
    await field.fill("x".repeat(9));
    assert.equal(await count.textContent(), "11 characters remaining");
    await field.fill("x".repeat(10));
    assert.equal(await count.textContent(), "10 characters left");
    assert.equal(...(await colour("txt-warning")));
    await field.fill("x".repeat(19));
    assert.equal(await count.textContent(), "1 character left");
    await field.fill("x".repeat(22));
    assert.equal(await count.textContent(), "-2 characters over the limit");
    assert.equal(...(await colour("txt-danger")));
    assert.equal(await field.getAttribute("aria-invalid"), "true");
    assert.equal(await submitted(page), undefined);
    // Read out once, after the typing stops
    await page
      .getByRole("status")
      .filter({ hasText: "-2 characters over the limit" })
      .waitFor();
    await field.fill("x".repeat(20));
    assert.equal(await count.textContent(), "0 characters left");
    assert.deepEqual(await submitted(page), [["message", "x".repeat(20)]]);
    await page.getByRole("button", { name: "Reset" }).click();
    await count.filter({ hasText: "20 characters remaining" }).waitFor();
  }));

test("Details opens from its whole row and turns its chevron", () =>
  withPage("details", async (page) => {
    const trigger = page.locator("summary");
    const content = page.getByText("A Design System is a set");
    assert.equal(await content.isVisible(), false);
    const row = await trigger.boundingBox();
    assert.equal(row.height, 40, "8px above and below a 24px line");
    // Past the end of the text
    await trigger.click({ position: { x: row.width - 5, y: 5 } });
    assert.equal(await content.isVisible(), true);
    assert.equal(await css(trigger.locator("svg"), "rotate"), "90deg");
    assert.equal(await css(content, "borderLeftWidth"), "4px");
    const lefts = await page.evaluate(() => {
      const start = (element) => {
        const range = document.createRange();
        range.selectNodeContents(element);
        return range.getBoundingClientRect().left;
      };
      const summary = document.querySelector("summary");
      return [summary.lastElementChild, summary.nextElementSibling].map(
        (element) => start(element) - summary.getBoundingClientRect().left,
      );
    });
    assert.deepEqual(lefts, [18, 18]);
    await page.keyboard.press("Tab");
    await trigger.focus();
    await page.keyboard.press("Enter");
    assert.equal(await content.isVisible(), false);
  }));

test("InsetText and BlockQuote have the guideline's bar, and the quote its author", () =>
  withPage("inset-text", async (page) => {
    const inset = page.getByText("It may take up to 1 month");
    assert.equal(await css(inset, "borderLeftWidth"), "4px");
    assert.equal(await css(inset, "paddingLeft"), "14px");
    const figure = page.getByRole("figure");
    assert.equal(await css(figure, "borderLeftWidth"), "4px");
    assert.equal(await figure.getByRole("blockquote").count(), 1);
    assert.equal(
      await figure.locator("figcaption").textContent(),
      "– The Designer",
    );
  }));

test("Panel's title is a heading, and its icon isn't read out", () =>
  withPage("panel", async (page) => {
    const titles = page.getByRole("heading", { level: 2, name: "Panel Title" });
    assert.equal(await titles.count(), 4);
    assert.equal(await css(titles.first(), "fontSize"), "30px");
    assert.match(await css(titles.first(), "fontFamily"), /^"?Inter/);
    assert.equal(await page.locator("svg[aria-hidden=true]").count(), 1);
    const sizes = await page
      .getByText("Detail", { exact: true })
      .evaluateAll((details) =>
        details.map((detail) => getComputedStyle(detail).fontSize),
      );
    assert.deepEqual(sizes, ["20px", "48px", "20px", "20px"]);
  }));

test("PasswordInput shows and hides the password, and hides it on submit", () =>
  withPage("password-input", async (page) => {
    const field = page.getByLabel("Small", { exact: true });
    const wrapper = page.locator("div:has(> input[aria-label=Small])");
    await field.fill("dX806/94aLV:");
    const show = wrapper.getByRole("button", { name: "Show password" });
    const [button, box] = [await show.boundingBox(), await field.boundingBox()];
    assert.equal(button.height, box.height, "the field's full height");
    await show.hover();
    await page.getByRole("tooltip", { name: "Show password" }).waitFor();
    await show.click();
    assert.equal(await field.getAttribute("type"), "text");
    const hide = wrapper.getByRole("button", { name: "Hide password" });
    assert.equal(await hasFocus(hide), true);
    await hide.press("Enter");
    assert.equal(await field.getAttribute("type"), "password");
    await show.press("Enter");
    assert.deepEqual(await submitted(page), [["password", "dX806/94aLV:"]]);
    assert.equal(await field.getAttribute("type"), "password");
  }));

test("PasswordInput in error shows the warning while it's empty, then its button", () =>
  withPage("password-input", async (page) => {
    const field = page.getByLabel("Invalid", { exact: true });
    const wrapper = page.locator("div:has(> input[aria-label=Invalid])");
    const button = wrapper.getByRole("button");
    const warning = wrapper.locator(":scope > svg");
    assert.equal(await warning.isVisible(), true);
    assert.equal(await button.count(), 0);
    await field.fill("wrong");
    assert.equal(await warning.isVisible(), false);
    assert.equal(await button.isVisible(), true);
    const disabled = page.locator("div:has(> input[aria-label=Disabled])");
    assert.equal(await disabled.getByRole("button").isDisabled(), true);
  }));

test("A task's whole row follows its link, which its hint and status describe", () =>
  withPage("task-list", async (page) => {
    const link = page.getByRole("link", {
      name: "Upload Supporting Documents",
    });
    const description = await link.evaluate((element) =>
      element
        .getAttribute("aria-describedby")
        .split(" ")
        .map((id) => document.getElementById(id)?.textContent),
    );
    assert.deepEqual(description, [
      "Include payslips from the past 6 months",
      "Incomplete",
    ]);
    const row = page.getByRole("listitem").nth(1);
    const { width, height } = await row.boundingBox();
    assert.equal(await css(link, "textDecorationLine"), "none");
    await page.mouse.move(0, 0);
    await row.hover({ position: { x: width / 2, y: height - 4 } });
    assert.equal(await css(link, "textDecorationLine"), "underline");
    await row.click({ position: { x: width - 4, y: height - 4 } });
    assert.equal(new URL(page.url()).hash, "#upload");
    // A task without a link is text
    assert.equal(await page.getByRole("link").count(), 2);
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Tab");
    assert.notEqual(await css(link, "boxShadow", "::after"), "none");
  }));

const file = (name, size, mimeType) => ({
  name,
  mimeType,
  buffer: Buffer.alloc(size),
});

test("FileUpload checks, lists, removes and submits files", () =>
  withPage("file-upload", async (page) => {
    const group = page.getByRole("group", {
      name: "Upload Required Documents",
    });
    const upload = group.getByRole("button", { name: "Upload" });
    const pick = async (...files) => {
      const chooser = page.waitForEvent("filechooser");
      await upload.click();
      await (await chooser).setFiles(files);
    };
    await pick(
      file("letter.pdf", 1000, "application/pdf"),
      file("photo.png", 10, "image/png"),
      file("notes.txt", 10, "text/plain"),
      file("big.pdf", 1025, "application/pdf"),
    );
    assert.equal(
      await page.getByRole("alert").textContent(),
      "Rejected: type,size",
    );
    // A second pick adds to the first, and the same file isn't added twice
    await pick(file("more.PDF", 20, ""));
    const names = () =>
      group
        .locator("ul")
        .first()
        .locator("[title]")
        .evaluateAll((shown) => shown.map(({ title }) => title));
    assert.deepEqual(await names(), ["letter.pdf", "photo.png", "more.PDF"]);
    assert.equal(await page.getByRole("alert").count(), 0);
    await page.getByRole("status").filter({ hasText: "more.PDF" }).waitFor();
    // The picture is its own thumbnail
    assert.match(await group.locator("img").getAttribute("src"), /^blob:/);
    const sent = () =>
      page.evaluate(() =>
        window.submitted.at(-1).map(([name, { name: file }]) => [name, file]),
      );
    const send = page.getByRole("button", { name: "Send" });
    await send.click();
    assert.deepEqual(await sent(), [
      ["documents", "letter.pdf"],
      ["documents", "photo.png"],
      ["documents", "more.PDF"],
    ]);

    // Focus goes to the next file's button (ADR-0019)
    await group
      .getByRole("button", { name: "Remove file: photo.png" })
      .press("Enter");
    assert.deepEqual(await names(), ["letter.pdf", "more.PDF"]);
    const next = group.getByRole("button", { name: "Remove file: more.PDF" });
    assert.equal(await hasFocus(next), true);
    await send.click();
    assert.deepEqual(await sent(), [
      ["documents", "letter.pdf"],
      ["documents", "more.PDF"],
    ]);
    await page.getByRole("button", { name: "Reset" }).click();
    assert.equal(await group.locator("ul").count(), 1);
  }));

test("FileUpload lists three files across, and fewer in a narrow card", async () => {
  const columns = (page) =>
    page
      .locator("ul")
      .last()
      .evaluate(
        (list) => getComputedStyle(list).gridTemplateColumns.split(" ").length,
      );
  await withPage("file-upload", async (page) => {
    assert.equal(await columns(page), 3);
    const [name] = await page
      .locator("[title^='A very long']")
      .evaluateAll((names) =>
        names.map(({ lastElementChild, parentElement }) => ({
          extension: lastElementChild.textContent,
          fits:
            lastElementChild.getBoundingClientRect().right <=
            parentElement.getBoundingClientRect().right,
        })),
      );
    assert.deepEqual(name, { extension: ".docx", fits: true });
    // No button to remove one that's disabled or still uploading
    assert.equal(await page.getByRole("button", { name: /Remove/ }).count(), 2);
  });
  await withPage(
    "file-upload",
    async (page) => assert.equal(await columns(page), 1),
    { width: 320, height: 800 },
  );
});

/*--------------------------------------------------------------- WYSIWYG ---*/

const editorHtml = (page) => page.evaluate(() => window.editorHtml);
const letter = (page) => page.getByRole("textbox", { name: "Letter" });
const tool = (page, name) => page.getByRole("button", { name, exact: true });

// Selects what the editor holds and types over it
async function write(page, text) {
  await letter(page).click();
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.type(text);
}

test("The editor's marks, styles and lists make plain HTML", () =>
  withPage("editor", async (page) => {
    await write(page, "One ");
    for (const [name, tag] of [
      ["Bold", "strong"],
      ["Italic", "em"],
      ["Underline", "u"],
      ["Strikethrough", "s"],
    ]) {
      await tool(page, name).click();
      assert.equal(await tool(page, name).getAttribute("aria-pressed"), "true");
      await page.keyboard.type(tag);
      await tool(page, name).click();
    }
    assert.equal(
      await editorHtml(page),
      "<p>One <strong>strong</strong><em>em</em><u>u</u><s>s</s></p>",
    );

    await write(page, "Title");
    const style = page.getByRole("combobox", { name: "Text style" });
    await style.click();
    await page.getByRole("option", { name: "Heading 2" }).click();
    // Focus is in the text again
    await focused(letter(page));
    await page.keyboard.type(" two");
    assert.equal(await editorHtml(page), "<h2>Title two</h2>");
    assert.equal(await style.textContent(), "Heading 2");

    await page.keyboard.press("Enter");
    await tool(page, "Bulleted list").click();
    await page.keyboard.type("a");
    await page.keyboard.press("Enter");
    await page.keyboard.type("b");
    await page.keyboard.press("ControlOrMeta+]");
    assert.equal(
      await editorHtml(page),
      "<h2>Title two</h2><ul><li><p>a</p><ul><li><p>b</p></li></ul></li></ul>",
    );
    await page.keyboard.press("ControlOrMeta+[");
    await tool(page, "Numbered list").click();
    assert.equal(
      await tool(page, "Numbered list").getAttribute("aria-pressed"),
      "true",
    );
    assert.equal(
      await editorHtml(page),
      "<h2>Title two</h2><ol><li><p>a</p></li><li><p>b</p></li></ol>",
    );
    await tool(page, "Numbered list").click();
    assert.equal(
      await editorHtml(page),
      "<h2>Title two</h2><ol><li><p>a</p></li></ol><p>b</p>",
    );

    // Emptied, it's "", what a form sends too
    await page.keyboard.press("ControlOrMeta+a");
    await page.keyboard.press("Backspace");
    await style.click();
    await page.getByRole("option", { name: "Paragraph" }).click();
    await focused(letter(page));
    assert.equal(await editorHtml(page), "");
    assert.deepEqual(await submitted(page), [["letter", ""]]);
    assert.equal(await page.getByText("Write here").isVisible(), true);
  }));

test("The editor undoes and redoes, and an undone button keeps focus", () =>
  withPage("editor", async (page) => {
    const [undo, redo] = [tool(page, "Undo"), tool(page, "Redo")];
    assert.equal(await undo.getAttribute("aria-disabled"), "true");
    const before = await editorHtml(page);
    await write(page, "x");
    assert.equal(await undo.getAttribute("aria-disabled"), null);
    await undo.press("Enter");
    assert.equal(await editorHtml(page), before);
    assert.equal(await undo.getAttribute("aria-disabled"), "true");
    assert.equal(await hasFocus(undo), true);
    await redo.press("Enter");
    assert.equal(await editorHtml(page), "<p>x</p>");
  }));

test("The editor's link pop-up adds, refuses, shows, edits and removes a link", () =>
  withPage("editor", async (page) => {
    await write(page, "my site");
    await page.keyboard.press("ControlOrMeta+Shift+ArrowLeft");
    await page.keyboard.press("ControlOrMeta+k");
    const address = page.getByRole("textbox", { name: "Link address" });
    await address.waitFor();
    assert.equal(await hasFocus(address), true);
    for (const typed of ["not a link", "javascript:alert(1)", ""]) {
      await address.fill(typed);
      await address.press("Enter");
      await page.getByRole("alert").waitFor();
      assert.equal(await address.getAttribute("aria-invalid"), "true");
    }
    await address.fill("gov.my");
    await address.press("Enter");
    const linked = '<p>my <a href="https://gov.my">site</a></p>';
    assert.equal(await editorHtml(page), linked);
    assert.equal(await page.evaluate(() => window.submitted.length), 0);
    assert.equal(await hasFocus(letter(page)), true);

    // A click on it shows its address and leaves focus in the text
    const link = letter(page).getByRole("link");
    await link.click();
    const dialog = page.getByRole("dialog", { name: "Link" });
    const shown = dialog.getByRole("link", { name: "https://gov.my" });
    await shown.waitFor();
    assert.equal(await hasFocus(letter(page)), true);
    await dialog.evaluate((element) =>
      Promise.all(element.getAnimations().map(({ finished }) => finished)),
    );
    const [popup, text] = [
      await dialog.boundingBox(),
      await link.boundingBox(),
    ];
    const gap = popup.y - (text.y + text.height);
    assert.ok(gap >= 4 && gap <= 14, `it's just under the text: ${gap}px`);
    // Typing closes it
    await page.keyboard.press("End");
    await page.keyboard.type("!");
    await dialog.waitFor({ state: "detached" });

    // From the keyboard, focus goes to it, and Escape takes it back
    await page.keyboard.press("ArrowLeft");
    await page.keyboard.press("ArrowLeft");
    await page.keyboard.press("ControlOrMeta+k");
    await focused(dialog.getByRole("button", { name: "Edit link" }));
    await page.keyboard.press("Escape");
    await dialog.waitFor({ state: "detached" });
    assert.equal(await hasFocus(letter(page)), true);

    await tool(page, "Link").click();
    await dialog.getByRole("button", { name: "Edit link" }).click();
    assert.equal(await address.inputValue(), "https://gov.my");
    assert.equal(await hasFocus(address), true);
    await address.fill("/apply");
    await dialog.getByRole("button", { name: "Save link" }).click();
    assert.equal(
      await editorHtml(page),
      '<p>my <a href="/apply">site</a>!</p>',
    );
    await page.keyboard.press("ArrowLeft");
    await tool(page, "Link").click();
    await dialog.getByRole("button", { name: "Remove link" }).click();
    assert.equal(await editorHtml(page), "<p>my site!</p>");

    // With nothing selected, the address is the text
    await page.keyboard.press("End");
    await tool(page, "Link").click();
    await address.fill("a@gov.my");
    await address.press("Enter");
    assert.equal(
      await editorHtml(page),
      '<p>my site!<a href="mailto:a@gov.my">a@gov.my</a></p>',
    );
  }));

test("The editor drops what it can't show from the HTML it's pasted", () =>
  withPage("editor", async (page) => {
    await write(page, "x");
    await page.evaluate(() => {
      const data = new DataTransfer();
      data.setData(
        "text/html",
        '<h3 style="color:red" onclick="alert(1)">Hi</h3><script>alert(1)</script><p>a<img src="x" onerror="window.ran = 1"> <a href="java\tscript:alert(1)">bad</a> <a href="/ok">ok</a></p>',
      );
      document.activeElement.dispatchEvent(
        new ClipboardEvent("paste", {
          clipboardData: data,
          bubbles: true,
          cancelable: true,
        }),
      );
    });
    const pasted = await editorHtml(page);
    assert.match(pasted, /<h3>Hi<\/h3>|Hi/);
    assert.match(pasted, /bad <a href="\/ok">ok<\/a>/);
    assert.doesNotMatch(pasted, /script|style|onclick|img|onerror/);
    assert.equal(await page.evaluate(() => window.ran), undefined);
  }));

test("The editor's toolbar is one stop for Tab, and the text lets Tab out", () =>
  withPage("editor", async (page) => {
    const style = page.getByRole("combobox", { name: "Text style" });
    await page.keyboard.press("Tab");
    assert.equal(await hasFocus(style), true);
    await page.keyboard.press("ArrowRight");
    assert.equal(await hasFocus(tool(page, "Bold")), true);
    await page.keyboard.press("End");
    assert.equal(await hasFocus(tool(page, "Redo")), true);
    // "More" isn't shown at this width, and the arrow keys pass it
    assert.equal(await tool(page, "More").count(), 0);
    await page.keyboard.press("ArrowRight");
    assert.equal(await hasFocus(style), true);
    await page.keyboard.press("ArrowLeft");
    await page.keyboard.press("Tab");
    assert.equal(await hasFocus(letter(page)), true);
    await page.keyboard.press("Shift+Tab");
    assert.equal(await hasFocus(style), true);
    await page.keyboard.press("Tab");
    await page.keyboard.press("Tab");
    assert.equal(
      await hasFocus(page.getByRole("button", { name: "Send" })),
      true,
    );
  }));

test("On a phone, the editor keeps lists, link, undo and redo behind More", () =>
  withPage(
    "editor",
    async (page) => {
      const more = tool(page, "More");
      assert.equal(await more.getAttribute("aria-expanded"), "false");
      assert.equal(await tool(page, "Undo").count(), 0);
      await more.click();
      assert.equal(await more.getAttribute("aria-expanded"), "true");
      for (const name of ["Numbered list", "Bulleted list", "Link", "Undo"])
        assert.equal(await tool(page, name).isVisible(), true, name);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      );
      assert.ok(overflow <= 0, `the page is ${overflow}px too wide`);
    },
    { width: 360, height: 700 },
  ));

test("A disabled editor takes no text, and a reset brings the first back", async () => {
  await withPage("editor-states", async (page) => {
    const [empty, invalid, disabled] = await letter(page).all();
    assert.equal(await empty.getAttribute("aria-placeholder"), "Write here");
    assert.equal(await invalid.getAttribute("aria-invalid"), "true");
    assert.equal(await disabled.getAttribute("contenteditable"), "false");
    assert.equal(await disabled.getAttribute("aria-disabled"), "true");
    assert.equal(
      await page.getByRole("button", { name: "Bold" }).last().isDisabled(),
      true,
    );
  });
  await withPage("editor", async (page) => {
    const first = await editorHtml(page);
    await write(page, "x");
    await page.getByRole("button", { name: "Reset" }).click();
    assert.equal(await editorHtml(page), first);
  });
});

/*-------------------------------------------------------------- Combobox ---*/

const search = (page) => page.getByRole("combobox", { name: "Search" });
const active = (page) =>
  search(page).evaluate(
    (input) =>
      document.getElementById(input.getAttribute("aria-activedescendant"))
        ?.firstElementChild?.textContent ??
      document.getElementById(input.getAttribute("aria-activedescendant"))
        ?.textContent,
  );

test("Combobox finds an option by typing, picks it and submits it", () =>
  withPage("combobox", async (page) => {
    const trigger = page.getByRole("combobox", { name: "State", exact: true });
    // Nothing is picked, so the form isn't sent and focus is on the trigger
    assert.equal(await submitted(page), undefined);
    assert.equal(await hasFocus(trigger), true);
    await page.keyboard.press("ArrowDown");
    await search(page).waitFor();
    assert.equal(await hasFocus(search(page)), true);
    assert.match(await active(page), /^Johor/);
    // Past Kelantan, which is disabled
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("ArrowDown");
    assert.match(await active(page), /^Melaka/);
    await page.keyboard.type("PER");
    assert.deepEqual(
      (await page.getByRole("option").allTextContents()).map((text) =>
        text.slice(0, 6),
      ),
      ["Perak7", "Perlis"],
    );
    await page.keyboard.press("ArrowDown");
    assert.match(await active(page), /^Perlis/);
    await page.keyboard.press("Enter");
    await search(page).waitFor({ state: "detached" });
    assert.equal(await hasFocus(trigger), true);
    assert.match(await trigger.textContent(), /Perlis/);
    const values = Object.fromEntries(await submitted(page));
    assert.equal(values.state, "perlis");
    await trigger.click();
    assert.match(await active(page), /^Perlis/);
    await page.keyboard.type("zzz");
    await page.getByRole("status").filter({ hasText: "No results" }).waitFor();
    await page.keyboard.press("Enter");
    await page.keyboard.press("Escape");
    assert.equal(await hasFocus(trigger), true);
    await page.getByRole("button", { name: "Reset" }).click();
    assert.match(await trigger.textContent(), /Select a state/);
  }));

test("A Combobox's panel and list have its name, whatever names it", () =>
  withPage("combobox-named", async (page) => {
    for (const [index, name] of [
      "Negeri",
      "Daerah",
      "Bandar anda",
      "Pekan",
      "Mukim",
    ].entries()) {
      await page.locator("button[role=combobox]").nth(index).click();
      await page.getByRole("dialog", { name, exact: true }).waitFor();
      assert.equal(
        await page.getByRole("listbox", { name, exact: true }).count(),
        1,
        name,
      );
      await page.keyboard.press("Escape");
      await search(page).waitFor({ state: "detached" });
    }
  }));

test("A multiple Combobox stays open, and Tab reaches its Clear button", () =>
  withPage("combobox", async (page) => {
    // The label is its name, and the count its value
    const trigger = page.getByRole("combobox", { name: "States", exact: true });
    assert.match(await trigger.ariaSnapshot(), /combobox "States": "?2"?/);
    await trigger.click();
    const options = page.getByRole("listbox");
    assert.equal(await options.getAttribute("aria-multiselectable"), "true");
    await page.getByRole("option", { name: /^Melaka/ }).click();
    assert.equal(await hasFocus(search(page)), true);
    assert.equal(await page.getByRole("option", { selected: true }).count(), 3);
    await page.getByRole("option", { name: /^Johor/ }).click();
    assert.equal(await page.getByRole("option", { selected: true }).count(), 2);
    // A press on a disabled one does nothing
    await page
      .getByRole("option", { name: /^Kelantan/ })
      .click({ force: true });
    assert.equal(await page.getByRole("option", { selected: true }).count(), 2);
    await page.keyboard.press("Tab");
    const clear = page.getByRole("button", { name: "Clear" });
    assert.equal(await hasFocus(clear), true);
    await page.keyboard.press("Enter");
    assert.equal(await page.getByRole("option", { selected: true }).count(), 0);
    assert.equal(await clear.count(), 0);
    assert.equal(await hasFocus(search(page)), true);
  }));

test("A Combobox with tags removes them by button and by Backspace", () =>
  withPage("combobox", async (page) => {
    await page.getByRole("combobox", { name: "Tags" }).click();
    const [list, field] = [
      await page.getByRole("listbox").boundingBox(),
      await search(page).boundingBox(),
    ];
    assert.ok(field.y >= list.y + list.height, "the search field is below");
    await page.keyboard.press("Shift+Tab");
    const perak = page.getByRole("button", { name: "Remove Perak" });
    assert.equal(await hasFocus(perak), true);
    await page.keyboard.press("Enter");
    assert.equal(await perak.count(), 0);
    assert.equal(await hasFocus(search(page)), true);
    await page.keyboard.type("x");
    await page.keyboard.press("Backspace");
    const sabah = page.getByRole("button", { name: "Remove Sabah" });
    assert.equal(await sabah.count(), 1);
    await page.keyboard.press("Backspace");
    assert.equal(await sabah.count(), 0);
  }));
