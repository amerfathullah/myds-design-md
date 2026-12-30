import { lang } from "next/root-params";
import { NotFoundMessage } from "@/components/not-found-message";

/**
 * What the page frame holds when a page calls `notFound()`. An address that has
 * no page gets `global-not-found.tsx` instead.
 */
export default async function NotFound() {
  // Next.js gives this file no `params`
  return <NotFoundMessage lang={await lang()} />;
}
