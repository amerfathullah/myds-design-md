import type { Language } from "./dictionaries";

/** What a visitor gets when their browser asks for no language the site has. */
export const fallbackLanguage: Language = "en";

/** The icon in the browser's tab. `/favicon.ico` redirects to it. */
export const siteIcon: string = "/logo.svg";
