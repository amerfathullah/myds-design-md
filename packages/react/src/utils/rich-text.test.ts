// @vitest-environment happy-dom
//
// What the WYSIWYG editor takes and gives as HTML, and the addresses its link
// field takes. The style package's guideline-components.test.mjs types in the
// editor itself, in Chromium.
import { describe, expect, test } from "vitest";

import { documentFrom, hrefFrom, htmlFrom, isSafeHref } from "./rich-text";

describe("the editor's HTML", () => {
  test.each([
    "<p>One <strong>two</strong> <em>three</em> <u>four</u> <s>five</s></p>",
    "<h1>1</h1><h2>2</h2><h3>3</h3><h4>4</h4><h5>5</h5><h6>6</h6>",
    "<ul><li><p>a</p><ol><li><p>b</p></li></ol></li></ul>",
    '<ol start="3"><li><p>c</p></li></ol>',
    '<p><a href="https://gov.my">a <strong>link</strong></a><br>line</p>',
    '<p><a href="/apply">Apply</a></p>',
    "<p>a</p><p></p><p>b</p>",
  ])("comes back as it went in: %s", (html) => {
    expect(htmlFrom(documentFrom(html))).toBe(html);
  });

  test.each([
    ["nothing", "", ""],
    ["an empty paragraph", "<p></p>", ""],
    ["plain text", "Hello", "<p>Hello</p>"],
    [
      "other tags for a mark",
      "<p><b>b</b><i>i</i><del>s</del></p>",
      "<p><strong>b</strong><em>i</em><s>s</s></p>",
    ],
    [
      "Google Docs' wrapper",
      '<b style="font-weight:normal"><p>a</p></b>',
      "<p>a</p>",
    ],
    ["a script", "<p>a</p><script>alert(1)</script>", "<p>a</p>"],
    [
      "a handler and a style",
      '<p onclick="x()" style="color:red">a</p>',
      "<p>a</p>",
    ],
    ["a picture", '<p>a<img src="x" onerror="x()"></p>', "<p>a</p>"],
    [
      "an unsafe link",
      '<p><a href="javascript:alert(1)">a</a></p>',
      "<p>a</p>",
    ],
    ["a data link", '<p><a href="data:text/html,x">a</a></p>', "<p>a</p>"],
  ])("cleans %s", (_, html, clean) => {
    expect(htmlFrom(documentFrom(html))).toBe(clean);
  });
});

describe("a link's address", () => {
  test.each([
    ["https://gov.my", "https://gov.my"],
    ["  gov.my/a?b=c#d ", "https://gov.my/a?b=c#d"],
    ["HTTP://gov.my", "HTTP://gov.my"],
    ["localhost.test:8080", "https://localhost.test:8080"],
    ["aduan@gov.my", "mailto:aduan@gov.my"],
    ["mailto:aduan@gov.my", "mailto:aduan@gov.my"],
    ["tel:+60380008000", "tel:+60380008000"],
    ["/apply", "/apply"],
    ["#fees", "#fees"],
  ])("%s is %s", (typed, href) => {
    expect(hrefFrom(typed)).toBe(href);
  });

  test.each([
    "",
    " ",
    "word",
    "two words",
    "https://",
    "javascript:alert(1)",
    "data:text/html,x",
    "file:///etc/passwd",
    "user:pass@gov.my",
  ])("%j isn't one", (typed) => {
    expect(hrefFrom(typed)).toBeUndefined();
  });

  test("an address with a hidden scheme isn't safe", () => {
    expect(isSafeHref("java\nscript:alert(1)")).toBe(false);
    expect(isSafeHref("\u0001javascript:alert(1)")).toBe(false);
  });
});
