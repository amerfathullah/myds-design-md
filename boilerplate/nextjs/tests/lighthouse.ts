import lighthouse from "lighthouse";

/** The elements an accessibility audit lists as failing it */
type FailedElements = { items?: { node?: { snippet?: string } }[] };

/**
 * Lighthouse's accessibility score for `url`, out of 100, and what lost it
 * points. Lighthouse opens the page in the browser at `port`, on its mobile
 * setting, which is its default. `picture` is an image of the page it scored,
 * as a data URL.
 */
export async function scoreAccessibility(url: string, port: number) {
  const result = await lighthouse(url, {
    port,
    onlyCategories: ["accessibility"],
    // Scores the not-found page too, which it otherwise refuses to
    ignoreStatusCode: true,
    // Leaves the site's saved data alone, which holds the theme to score in
    disableStorageReset: true,
    logLevel: "error",
  });
  if (!result) throw new Error(`Lighthouse gave no result for ${url}`);

  const { audits, categories, fullPageScreenshot, runtimeError } = result.lhr;
  if (runtimeError) throw new Error(`Lighthouse: ${runtimeError.message}`);
  if (!fullPageScreenshot)
    throw new Error(`Lighthouse took no picture of ${url}`);

  const { score, auditRefs } = categories.accessibility;
  const failures = auditRefs
    // The others don't count towards the score
    .filter(({ weight }) => weight > 0)
    .map(({ id }) => audits[id])
    .filter(
      // An audit that doesn't apply to the page has no score either
      ({ score, scoreDisplayMode }) =>
        scoreDisplayMode === "error" || (score !== null && score < 1),
    )
    .map(({ id, title, details }) => {
      const { items = [] } = (details ?? {}) as FailedElements;
      const elements = items.map(({ node }) => node?.snippet);
      return [`${id}: ${title}`, ...elements].join("\n  ");
    });
  return {
    score: Math.round((score ?? 0) * 100),
    failures,
    picture: fullPageScreenshot.screenshot.data,
  };
}
