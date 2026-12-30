import { type NextRequest, NextResponse } from "next/server";
import { isLanguage, type Language } from "@/dictionaries";
import { languageHeader } from "@/language-header";
import { fallbackLanguage, siteIcon } from "@/site-settings";

/**
 * Sends an address with no language, such as `/` or `/foo`, to the same address
 * under the language the visitor's browser prefers, unless it looks like a file.
 * Tells the not-found page the language of an address that has one. Sends
 * `/favicon.ico` to the site's icon.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const addressLanguage = pathname.split("/")[1];
  if (isLanguage(addressLanguage)) {
    const headers = new Headers(request.headers);
    headers.set(languageHeader, addressLanguage);
    return NextResponse.next({ request: { headers } });
  }

  // Browsers can ask for this even though the page names its icon. The site's
  // icon can also be this very file, which mustn't redirect to itself.
  if (pathname === "/favicon.ico" && siteIcon !== pathname + search)
    return NextResponse.redirect(new URL(siteIcon, request.url));

  // A dot in the last part, as in `/logo.svg`, means a file in `public`
  if (/\.[^/]*$/.test(pathname)) return NextResponse.next();

  const lang = preferredLanguage(request.headers.get("accept-language") ?? "");
  const rest = pathname === "/" ? "" : pathname;
  return NextResponse.redirect(
    new URL(`/${lang}${rest}${search}`, request.url),
    // Tells caches that the answer depends on the visitor's languages
    { headers: { Vary: "Accept-Language" } },
  );
}

/**
 * The site's language that an Accept-Language header, such as
 * `ms-MY,ms;q=0.9,en;q=0.8`, wants most.
 */
function preferredLanguage(header: string): Language {
  const wanted = header
    .split(",")
    .map((entry) => {
      const [tag, ...parameters] = entry.trim().toLowerCase().split(";");
      const q = parameters.find((parameter) =>
        parameter.trim().startsWith("q="),
      );
      return {
        // `ms-MY` is Malay as spoken in Malaysia
        lang: tag.trim().split("-")[0],
        weight: q ? Number(q.trim().slice(2)) : 1,
      };
    })
    .filter(({ weight }) => weight > 0)
    .sort((a, b) => b.weight - a.weight)
    .map(({ lang }) => lang);
  return wanted.find(isLanguage) ?? fallbackLanguage;
}

// Leaves out Next.js's own files
export const config = { matcher: "/((?!_next/).*)" };
