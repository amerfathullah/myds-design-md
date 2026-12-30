"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useTransition } from "react";

/**
 * Makes links to a section of a page, such as `/en#how-it-works`, move keyboard
 * focus to it. Next.js only scrolls there, so the next Tab would carry on from
 * the link and jump back. It doesn't scroll either when the address already ends
 * in the section's `id`, as when a link is followed again.
 *
 * Call what it returns in `onNavigate` of each Next.js link; it leaves links to a
 * whole page to Next.js. The element with the section's `id` needs
 * `tabIndex={-1}`, so that it can take focus. Use it in a component that stays on
 * the page: the mobile menu's links go as it closes.
 */
export function useSectionLinks() {
  const router = useRouter();
  const [isFollowing, startFollowing] = useTransition();
  const hasFollowed = useRef(false);

  // Once the section is on the page, which may not be the page it started from
  useEffect(() => {
    if (isFollowing || !hasFollowed.current) return;
    hasFollowed.current = false;
    const id = decodeURIComponent(window.location.hash.slice(1));
    const section = document.getElementById(id);
    section?.scrollIntoView();
    section?.focus({ preventScroll: true });
  }, [isFollowing]);

  return function followSection(
    event: { preventDefault: () => void },
    href: string,
  ) {
    if (!href.includes("#")) return;
    event.preventDefault();
    hasFollowed.current = true;
    startFollowing(() => router.push(href));
  };
}
