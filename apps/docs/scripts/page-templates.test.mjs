// The preview on a page template's page renders a file in templates/, and the
// Code tab holds a copy of that file. So this fails when only one of them
// changes. Login, Forgot Password and Contact Us have samples that differ from
// their files, so it leaves them out.
import assert from "node:assert/strict";
import fs from "node:fs";
import { test } from "node:test";

import { samples } from "./docs-pages.mjs";

for (const name of ["landing-page", "registration", "standard-page"])
  test(`the code on the ${name} page is what its preview renders`, () => {
    const template = fs.readFileSync(
      new URL(`../templates/${name}.tsx`, import.meta.url),
      "utf8",
    );
    for (const extension of ["mdx", "ms.mdx"]) {
      const file = `develop/(template)/${name}.${extension}`;
      const [sample] = samples.filter((sample) => sample.file === file);
      assert.ok(sample, `${file} has no code sample`);
      assert.equal(sample.code.trimEnd(), template.trimEnd(), file);
    }
  });

test("no docs page is a stub", () => {
  const stubs = fs
    .globSync("content/docs/**/*.mdx", {
      cwd: new URL("..", import.meta.url).pathname,
    })
    .filter((file) =>
      /^#+ *work in progress/im.test(
        fs.readFileSync(new URL(`../${file}`, import.meta.url), "utf8"),
      ),
    );
  assert.deepEqual(stubs, []);
});
