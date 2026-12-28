// Tags every public npm version of the two packages that has no tag yet, at the
// commit its npm provenance names, and creates the GitHub Releases that are
// missing. The `release tags` workflow runs it by hand, once a maintainer has
// approved a release on npm (#593).
//
// A staged or rejected version isn't public, so npm doesn't list it and it gets
// nothing. The script only ever creates: it never moves or deletes a tag. What
// it can't settle, it names and leaves alone, and it still does the rest.
//
// Usage: GITHUB_TOKEN=… GITHUB_REPOSITORY=owner/name node release-tags.mjs [--dry-run]
import { pathToFileURL } from "node:url";

const packages = [
  { name: "@amerfathullah/myds-react", directory: "packages/react" },
  { name: "@amerfathullah/myds-style", directory: "packages/style" },
];
// Leaves out the `0.0.0-stage` placeholders
const firstTagged = "2.0.0";
// 2.1.0 and older get a tag only
const lastWithoutRelease = "2.1.0";

const npm = "https://registry.npmjs.org";
const slsa = "https://slsa.dev/provenance/v1";

/** Semver order, except that two prereleases of one version count as equal */
function compare(a, b) {
  const [x, y] = [a, b].map((version) => {
    const [core, prerelease] = version.split("+")[0].split(/-(.*)/s);
    return [...core.split(".").map(Number), prerelease === undefined ? 1 : 0];
  });
  const at = x.findIndex((part, i) => part !== y[i]);
  return at === -1 ? 0 : x[at] - y[at];
}

/**
 * Brings the tags and Releases in line with npm. Returns what it created, or
 * with `dryRun` would create, and the problems it found.
 */
export async function releaseTags({
  repository,
  token,
  dryRun = false,
  fetch = globalThis.fetch,
  log = console.log,
}) {
  const created = [];
  const problems = [];

  /** The JSON at `url`, or null on a 404 */
  async function json(url, init) {
    const response = await fetch(url, init);
    if (response.status === 404) return null;
    if (!response.ok) {
      const text = (await response.text()).slice(0, 300);
      throw new Error(`${response.status} from ${url}: ${text}`);
    }
    return response.json();
  }

  async function github(path, body) {
    const result = await json(
      `https://api.github.com/repos/${repository}/${path}`,
      {
        method: body ? "POST" : "GET",
        headers: {
          accept: "application/vnd.github+json",
          authorization: `Bearer ${token}`,
          "x-github-api-version": "2022-11-28",
        },
        body: body && JSON.stringify(body),
      },
    );
    // GitHub answers 404 to a write that the token may not make
    if (body && result === null) throw new Error(`404 from POST ${path}`);
    return result;
  }

  /** The commit in the version's npm provenance. Throws if there's none. */
  async function provenanceCommit(name, version) {
    const found = await json(
      `${npm}/-/npm/v1/attestations/${name.replace("/", "%2f")}@${version}`,
    );
    const attestation = found?.attestations.find(
      ({ predicateType }) => predicateType === slsa,
    );
    if (!attestation) throw new Error("npm has no provenance for it");
    const { predicate } = JSON.parse(
      Buffer.from(attestation.bundle.dsseEnvelope.payload, "base64").toString(),
    );
    const source = predicate.buildDefinition.resolvedDependencies.find(
      ({ uri }) => uri.startsWith(`git+https://github.com/${repository}@`),
    );
    const commit = source?.digest.gitCommit;
    if (!/^[0-9a-f]{40}$/.test(commit ?? ""))
      throw new Error(`its provenance names no commit of ${repository}`);
    return commit;
  }

  /** The commit a tag points to, or null if there's no such tag */
  async function taggedCommit(tag) {
    let object = (await github(`git/ref/tags/${tag}`))?.object;
    // An annotated tag is an object of its own
    while (object?.type === "tag")
      object = (await github(`git/tags/${object.sha}`)).object;
    return object?.sha ?? null;
  }

  async function create(what, path, body) {
    if (!dryRun) await github(path, body);
    created.push(what);
    log(`${dryRun ? "Would create" : "Created"} ${what}`);
  }

  async function settle({ name, directory }, version) {
    const tag = `${name}@${version}`;
    const commit = await provenanceCommit(name, version);
    const comparison = await github(`compare/${commit}...main?per_page=1`);
    if (!["ahead", "identical"].includes(comparison?.status))
      throw new Error(`its provenance's commit, ${commit}, isn't on main`);

    const tagged = await taggedCommit(tag);
    if (tagged === null)
      await create(`tag ${tag} at ${commit}`, "git/refs", {
        ref: `refs/tags/${tag}`,
        sha: commit,
      });
    else if (tagged !== commit)
      throw new Error(
        `its tag is at ${tagged}, but its provenance names ${commit}`,
      );

    if (compare(version, lastWithoutRelease) <= 0) return;
    if (await github(`releases/tags/${tag}`)) return;
    const changelog = `https://github.com/${repository}/blob/${commit}/${directory}/CHANGELOG.md`;
    await create(`Release ${tag}`, "releases", {
      tag_name: tag,
      name: tag,
      body: `\`${name}\` ${version} is on npm.\n\n- [Changelog](${changelog})\n- [npm](https://www.npmjs.com/package/${name}/v/${version})\n`,
      prerelease: version.includes("-"),
      // GitHub picks the latest by version and date, not by creation order
      make_latest: "legacy",
    });
  }

  for (const entry of packages) {
    const listed = await json(`${npm}/${entry.name.replace("/", "%2f")}`);
    if (!listed) throw new Error(`npm doesn't list ${entry.name}`);
    const versions = Object.keys(listed.versions)
      .filter((version) => compare(version, firstTagged) >= 0)
      .sort(compare);
    for (const version of versions) {
      try {
        await settle(entry, version);
      } catch (error) {
        problems.push(`${entry.name}@${version}: ${error.message}`);
      }
    }
  }
  if (!created.length && !problems.length) log("Nothing to create");
  return { created, problems };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const { GITHUB_REPOSITORY, GITHUB_TOKEN } = process.env;
  if (!GITHUB_REPOSITORY || !GITHUB_TOKEN)
    throw new Error("Set GITHUB_REPOSITORY and GITHUB_TOKEN");
  const { problems } = await releaseTags({
    repository: GITHUB_REPOSITORY,
    token: GITHUB_TOKEN,
    dryRun: process.argv.includes("--dry-run"),
  });
  for (const problem of problems)
    console.log(`::error::${problem.replaceAll("\n", " ")}`);
  if (problems.length) process.exitCode = 1;
}
