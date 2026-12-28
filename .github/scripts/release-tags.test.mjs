// Runs release-tags.mjs against a stand-in for npm and GitHub
import assert from "node:assert/strict";
import { test } from "node:test";
import { releaseTags } from "./release-tags.mjs";

const repository = "owner/repo";
const react = "@amerfathullah/myds-react";
const style = "@amerfathullah/myds-style";
const sha = (digit) => String(digit).repeat(40);

/**
 * `versions` maps each package's public versions to the commit in their
 * provenance, or null for none. `tags` maps tags to a commit, or to
 * `{ annotated: commit }`.
 */
function world({
  versions,
  tags = {},
  releases = [],
  offMain = [],
  refuse = [],
  source = repository,
}) {
  const state = { tags: { ...tags }, releases: [...releases], bodies: [] };
  const reply = (body, status = 200) =>
    new Response(JSON.stringify(body), { status });
  const missing = () => reply({ message: "Not Found" }, 404);

  async function fetch(url, { method = "GET", headers, body } = {}) {
    const { hostname, pathname } = new URL(url);
    const path = decodeURIComponent(pathname);
    if (hostname === "registry.npmjs.org") {
      assert.equal(headers?.authorization, undefined, "npm gets no token");
      const attested = path.match(/^\/-\/npm\/v1\/attestations\/(.+)@(.+)$/);
      if (!attested) {
        const listed = versions[path.slice(1)];
        return reply({ versions: listed });
      }
      const commit = versions[attested[1]][attested[2]];
      if (!commit) return missing();
      const uri = `git+https://github.com/${source}@refs/heads/main`;
      const payload = Buffer.from(
        JSON.stringify({
          predicate: {
            buildDefinition: {
              resolvedDependencies: [{ uri, digest: { gitCommit: commit } }],
            },
          },
        }),
      ).toString("base64");
      return reply({
        attestations: [
          { predicateType: "publish", bundle: {} },
          {
            predicateType: "https://slsa.dev/provenance/v1",
            bundle: { dsseEnvelope: { payload } },
          },
        ],
      });
    }

    assert.equal(hostname, "api.github.com");
    const route = path.replace(`/repos/${repository}/`, "");
    if (method === "POST") {
      const sent = JSON.parse(body);
      state.bodies.push(sent);
      if (route === "git/refs") {
        const tag = sent.ref.replace("refs/tags/", "");
        if (refuse.includes(tag))
          return reply({ message: "Resource not accessible" }, 403);
        assert.ok(!(tag in state.tags), `${tag} is created once`);
        state.tags[tag] = sent.sha;
      } else {
        assert.equal(route, "releases");
        assert.ok(sent.tag_name in state.tags, "a Release's tag comes first");
        state.releases.push(sent.tag_name);
      }
      return reply({}, 201);
    }
    assert.equal(method, "GET");
    const compared = route.match(/^compare\/(.+)\.\.\.main$/);
    if (compared)
      return reply({
        status: offMain.includes(compared[1]) ? "diverged" : "ahead",
      });
    if (route.startsWith("git/ref/tags/")) {
      const tag = state.tags[route.replace("git/ref/tags/", "")];
      if (!tag) return missing();
      return reply({
        object: tag.annotated
          ? { type: "tag", sha: `object-${tag.annotated}` }
          : { type: "commit", sha: tag },
      });
    }
    if (route.startsWith("git/tags/object-"))
      return reply({
        object: { type: "commit", sha: route.replace("git/tags/object-", "") },
      });
    if (route.startsWith("releases/tags/"))
      return state.releases.includes(route.replace("releases/tags/", ""))
        ? reply({})
        : missing();
    throw new Error(`Unexpected ${method} ${url}`);
  }

  const run = (options) =>
    releaseTags({ repository, token: "t", fetch, log() {}, ...options });
  return { state, run };
}

const past = {
  "0.0.0-stage": null,
  "2.0.0": sha(1),
  "2.0.1": sha(2),
  "2.1.0": sha(3),
};
const pastTags = {
  [`${react}@2.0.0`]: sha(1),
  [`${react}@2.0.1`]: sha(2),
  [`${react}@2.1.0`]: sha(3),
  [`${style}@2.0.0`]: sha(1),
  [`${style}@2.0.1`]: sha(2),
  [`${style}@2.1.0`]: sha(3),
};

test("the first run tags the past versions, with no Release and no 0.0.0-stage, and a second run creates nothing", async () => {
  const { state, run } = world({ versions: { [react]: past, [style]: past } });
  const first = await run();
  assert.deepEqual(first.problems, []);
  assert.deepEqual(state.tags, pastTags);
  assert.deepEqual(state.releases, []);
  assert.deepEqual(await run(), { created: [], problems: [] });
});

test("a new version of one package gets a tag, and a Release that links to its changelog and npm page", async () => {
  const { state, run } = world({
    versions: { [react]: { ...past, "2.2.0": sha(4) }, [style]: past },
    tags: pastTags,
  });
  assert.deepEqual((await run()).problems, []);
  assert.deepEqual(state.tags, { ...pastTags, [`${react}@2.2.0`]: sha(4) });
  assert.deepEqual(state.releases, [`${react}@2.2.0`]);
  const release = state.bodies.at(-1);
  assert.equal(release.prerelease, false);
  assert.ok(
    release.body.includes(
      `https://github.com/${repository}/blob/${sha(4)}/packages/react/CHANGELOG.md`,
    ),
  );
  assert.ok(
    release.body.includes(`https://www.npmjs.com/package/${react}/v/2.2.0`),
  );
});

test("a dry run reports the same and writes nothing", async () => {
  const { state, run } = world({
    versions: { [react]: { ...past, "2.2.0": sha(4) }, [style]: past },
  });
  const dry = await run({ dryRun: true });
  assert.deepEqual(state.bodies, []);
  assert.equal(dry.created.length, 8);
  assert.deepEqual(await run(), dry);
});

test("a Release whose tag exists is created, whether the tag is annotated or not", async () => {
  const { state, run } = world({
    versions: {
      [react]: { "2.2.0": sha(4) },
      [style]: { "2.10.0": sha(5) },
    },
    tags: {
      [`${react}@2.2.0`]: { annotated: sha(4) },
      [`${style}@2.10.0`]: sha(5),
    },
  });
  assert.deepEqual((await run()).problems, []);
  assert.deepEqual(state.releases, [`${react}@2.2.0`, `${style}@2.10.0`]);
});

test("a prerelease after 2.1.0 is marked as one, and those of 2.0.0 are skipped", async () => {
  const { state, run } = world({
    versions: {
      [react]: { "2.0.0-beta.1": sha(1), "2.2.0-beta.0": sha(4) },
      [style]: {},
    },
  });
  assert.deepEqual((await run()).problems, []);
  assert.deepEqual(Object.keys(state.tags), [`${react}@2.2.0-beta.0`]);
  assert.equal(state.bodies.at(-1).prerelease, true);
});

test("a version it can't settle is named and left alone, and the rest are still done", async () => {
  const { state, run } = world({
    versions: {
      [react]: {
        "2.2.0": null,
        "2.3.0": sha(5),
        "2.4.0": sha(6),
        "2.5.0": sha(7),
      },
      [style]: { "2.2.0": sha(4) },
    },
    tags: { [`${react}@2.3.0`]: sha(9) },
    offMain: [sha(6)],
    refuse: [`${react}@2.5.0`],
  });
  const { problems } = await run();
  assert.equal(problems.length, 4);
  assert.match(problems[0], /myds-react@2\.2\.0: npm has no provenance/);
  assert.match(problems[1], /myds-react@2\.3\.0: its tag is at 9+, but/);
  assert.match(problems[2], /myds-react@2\.4\.0: .* isn't on main/);
  assert.match(problems[3], /myds-react@2\.5\.0: 403 .*not accessible/);
  assert.deepEqual(state.tags, {
    [`${react}@2.3.0`]: sha(9),
    [`${style}@2.2.0`]: sha(4),
  });
  assert.deepEqual(state.releases, [`${style}@2.2.0`]);
});

test("provenance from another repository isn't used", async () => {
  const { state, run } = world({
    versions: { [react]: { "2.2.0": sha(4) }, [style]: {} },
    source: "owner/repo-fork",
  });
  assert.match((await run()).problems[0], /names no commit of owner\/repo/);
  assert.deepEqual(state.tags, {});
});
