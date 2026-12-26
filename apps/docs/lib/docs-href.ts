/**
 * The address of a link on a docs page in the language `lang`. A link that
 * starts with `/docs` names no language, so the site would redirect it by the
 * browser's language, which may not be the page's, and a click could lose its
 * `#section` on the way (#358).
 */
export function docsHref<Href extends string | undefined>(
  href: Href,
  lang: string,
): Href | string {
  return href && /^\/docs(?=[/?#]|$)/.test(href) ? `/${lang}${href}` : href;
}
