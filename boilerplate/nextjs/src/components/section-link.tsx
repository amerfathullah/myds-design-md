"use client";

import NextLink from "next/link";
import { type ComponentProps, useEffect, useRef } from "react";

// Next.js scrolls to a section that a link leads to, but leaves keyboard focus
// on the link, so the next Tab would jump back there. These two parts move
// focus to the section's heading, which screen readers then announce.

type SectionLinkProps = Omit<ComponentProps<typeof NextLink>, "href"> & {
  href: string;
};

/** A link to a page, or to a section of one, such as `/en#how-it-works`. */
export function SectionLink({ href, ...props }: SectionLinkProps) {
  function focusSection() {
    const id = href.split("#")[1];
    if (!id) return;
    // Once the mobile menu has closed, as it keeps focus inside while it's
    // open. On another page there's no such heading yet: it takes focus itself
    // when it arrives.
    setTimeout(() => focus(document.getElementById(id)));
  }

  return <NextLink href={href} onNavigate={focusSection} {...props} />;
}

type SectionHeadingProps = Omit<ComponentProps<"h2">, "ref" | "tabIndex"> & {
  id: string;
};

/** The heading of a section that a `SectionLink` leads to, by its `id`. */
export function SectionHeading({
  id,
  className,
  children,
  ...props
}: SectionHeadingProps) {
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (window.location.hash === `#${id}`) focus(heading.current);
  }, [id]);

  return (
    <h2
      ref={heading}
      id={id}
      // Takes focus from the link, and isn't a Tab stop
      tabIndex={-1}
      // The margin keeps its focus ring clear of the Navbar
      className={`focus-visible:ring-fr-primary w-fit scroll-mt-4 rounded-xs focus-visible:ring-3 focus-visible:outline-hidden ${className ?? ""}`}
      {...props}
    >
      {children}
    </h2>
  );
}

/** Leaves the scrolling to Next.js. */
function focus(element: HTMLElement | null) {
  element?.focus({ preventScroll: true });
}
