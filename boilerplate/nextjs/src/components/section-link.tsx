"use client";

import NextLink from "next/link";
import { type ComponentProps, type ReactNode, useEffect } from "react";

// Next.js scrolls to a section that a link leads to, but leaves keyboard focus
// on the link, so the next Tab would jump back there. These two parts move
// focus to the section's heading, which screen readers then announce.

/** The `id` of the heading that the link just followed leads to, if any */
let followed: string | undefined;

/** Goes to a heading if a link to it was just followed, and it's on the page. */
function focusIfFollowed(id: string) {
  const heading = document.getElementById(id);
  if (followed !== id || !heading) return;
  followed = undefined;
  // Next.js doesn't scroll when the address already names the section
  heading.scrollIntoView();
  heading.focus({ preventScroll: true });
}

type SectionLinkProps = Omit<
  ComponentProps<typeof NextLink>,
  "href" | "onNavigate"
> & { href: string };

/** A link to a page, or to a section of one, such as `/en#how-it-works`. */
export function SectionLink({ href, ...props }: SectionLinkProps) {
  function follow() {
    const id = href.split("#")[1];
    followed = id;
    // For a section of this page. It waits for the mobile menu to close, which
    // keeps focus inside while it's open.
    if (id) setTimeout(() => focusIfFollowed(id));
  }

  return <NextLink {...props} href={href} onNavigate={follow} />;
}

type SectionHeadingProps = {
  id: string;
  className?: string;
  children: ReactNode;
};

/** The heading of a section that a `SectionLink` leads to, by its `id`. */
export function SectionHeading({
  id,
  className = "",
  children,
}: SectionHeadingProps) {
  // For a link followed on another page, which arrives with this heading
  useEffect(() => focusIfFollowed(id), [id]);

  return (
    <h2
      id={id}
      // Takes focus from the link, and isn't a Tab stop
      tabIndex={-1}
      // Shows focus, as it's where the keyboard is, and the margin keeps the
      // ring clear of the Navbar
      className={`focus-visible:ring-fr-primary w-fit scroll-mt-4 rounded-xs focus-visible:ring-3 focus-visible:outline-hidden ${className}`}
    >
      {children}
    </h2>
  );
}
