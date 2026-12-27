import { leastRoom } from "./least-room";
import { clx } from "./index";

/**
 * Keeps a dialog's header, footer and close cross in view while its content
 * scrolls (#569, ADR-0025). Internal: the public `utils` entry doesn't
 * re-export any of this.
 */

type Part = "header" | "footer" | "close";

/** What marks an element as `part` of the DialogBody it's straight inside */
export const dialogPart = (part: Part) => ({ "data-dialog-part": part });

// Whether an author's `className` leaves `utility` in force, so doesn't have
// one of the same kind
const keeps = (utility: string, className: string | undefined) =>
  clx(utility, className).split(" ").includes(utility);

/**
 * What DialogHeader and DialogFooter spread to stick, and the classes they
 * need while they do. An author's `static`, or another position, stops it.
 * While it sticks, a part takes DialogBody's fill, to cover the content
 * passing under it, unless its author gives it one.
 */
export const stickyPart = (
  part: "header" | "footer",
  className: string | undefined,
) => ({
  mark: keeps("sticky", className) ? dialogPart(part) : undefined,
  classes: clx(
    "data-sticks:sticky data-sticks:z-50",
    keeps("bg-inherit", className) && "data-sticks:bg-inherit",
  ),
});

const findPart = (dialog: Element, part: Part) =>
  Array.from(dialog.children).find(
    (child): child is HTMLElement =>
      child instanceof HTMLElement && child.dataset.dialogPart === part,
  );

const stuckPart = (dialog: Element, part: Part) => {
  const found = findPart(dialog, part);
  return found?.hasAttribute("data-sticks") ? found : undefined;
};

/**
 * Where what `dialog` shows of `control` starts and ends: at its own edges, or
 * at those of its stuck header and footer. `undefined` for a control in a
 * stuck part, which always shows.
 */
export function shownRange(dialog: Element, control: Element) {
  const header = stuckPart(dialog, "header");
  const footer = stuckPart(dialog, "footer");
  const close = stuckPart(dialog, "close");
  if ([header, footer, close].some((part) => part?.contains(control)))
    return undefined;
  const { top, bottom } = dialog.getBoundingClientRect();
  return {
    start: header?.getBoundingClientRect().bottom ?? top,
    end: footer?.getBoundingClientRect().top ?? bottom,
  };
}

/** How much of a control shows: all of it and its 3px ring, all of it, or not */
type Shown = "ring" | "control" | "part";

function howShown(dialog: Element, control: Element): Shown {
  const range = shownRange(dialog, control);
  if (!range) return "ring";
  const { top, bottom } = control.getBoundingClientRect();
  const clears = (by: number) =>
    top - by >= range.start && bottom + by <= range.end;
  return clears(3) ? "ring" : clears(0) ? "control" : "part";
}

/** What `followParts` returns */
export interface FollowedParts {
  /** Looks at the parts again, as after a render */
  update: () => void;
  /** Stops following them */
  stop: () => void;
}

/**
 * Decides which of `dialog`'s parts stick, and marks each with `data-sticks`,
 * which their classes read. Only its own children count: a header or footer
 * inside a wrapper doesn't stick.
 */
export function followParts(dialog: HTMLElement): FollowedParts {
  const view = dialog.ownerDocument.defaultView ?? window;

  // Browsers stick a box inside the scroller's padding, so an author's padding
  // on the dialog would leave a gap past a stuck part: each part's inset takes
  // it off. In the column, the close cross keeps the distance from the dialog's
  // top and right that it has when it's `absolute`, and its margins cancel its
  // height, and the gap after it.
  const setInsets = (header?: HTMLElement, footer?: HTMLElement) => {
    const style = view.getComputedStyle(dialog);
    const px = (value: string) => parseFloat(value) || 0;
    const top = px(style.paddingTop);
    header?.style.setProperty("--dialog-part-inset", `${-top}px`);
    footer?.style.setProperty(
      "--dialog-part-inset",
      `${-px(style.paddingBottom)}px`,
    );
    const close = header && findPart(dialog, "close");
    if (!close) return;
    // `1rem` is its `top-4` and `right-4`
    const inset = `calc(1rem - ${top}px)`;
    const right = `calc(1rem - ${px(style.paddingRight)}px)`;
    const after = close.offsetHeight + px(style.rowGap);
    const bottom = `calc(${top - after}px - 1rem)`;
    close.style.setProperty("--dialog-part-inset", inset);
    close.style.setProperty(
      "--dialog-close-margin",
      `${inset} ${right} ${bottom} auto`,
    );
  };

  const update = () => {
    const { overflowY, display, flexDirection } = view.getComputedStyle(dialog);
    const height = dialog.clientHeight;
    const scrolls =
      /auto|scroll/.test(overflowY) && dialog.scrollHeight > height;
    const header = findPart(dialog, "header");
    const footer = findPart(dialog, "footer");
    // Not from `getBoundingClientRect()`, which the opening animation shrinks
    const top = header?.offsetHeight ?? 0;
    const bottom = footer?.offsetHeight ?? 0;
    const headerSticks = scrolls && !!header && height - top >= leastRoom;
    const footerSticks =
      scrolls && !!footer && height - top - bottom >= leastRoom;
    if (scrolls) setInsets(header, footer);
    header?.toggleAttribute("data-sticks", headerSticks);
    footer?.toggleAttribute("data-sticks", footerSticks);
    // Only in a column can `order` lift the cross to the top. In a layout of
    // the author's own it stays `absolute`, and scrolls with the content.
    const column = /flex/.test(display) && flexDirection === "column";
    findPart(dialog, "close")?.toggleAttribute(
      "data-sticks",
      headerSticks && column,
    );
    dialog.style.setProperty(
      "--dialog-header-height",
      `${headerSticks ? top : 0}px`,
    );
    dialog.style.setProperty(
      "--dialog-footer-height",
      `${footerSticks ? bottom : 0}px`,
    );
    markCovers();
    keepFocusShown();
    follow();
  };

  // Marks a stuck part with `data-covers` while the content next to it passes
  // under its edge, for the line it then draws
  const markCovers = () => {
    const children = Array.from(dialog.children);
    const neighbour = (from: Element, step: 1 | -1) => {
      let at = children.indexOf(from) + step;
      while (children[at]?.getClientRects().length === 0) at += step;
      return children[at]?.getBoundingClientRect();
    };
    const header = findPart(dialog, "header");
    const footer = findPart(dialog, "footer");
    if (header) {
      const { bottom } = header.getBoundingClientRect();
      const top = neighbour(header, 1)?.top ?? bottom;
      header.toggleAttribute(
        "data-covers",
        header.hasAttribute("data-sticks") && top < bottom - 0.5,
      );
    }
    if (footer) {
      const { top } = footer.getBoundingClientRect();
      const bottom = neighbour(footer, -1)?.bottom ?? top;
      footer.toggleAttribute(
        "data-covers",
        footer.hasAttribute("data-sticks") && bottom > top + 0.5,
      );
    }
  };

  // A control that has focus stays in view when something other than a scroll
  // hides it, or its ring: its part lets go, the window gets shorter, the
  // footer grows, or content above it does. One the user had scrolled away
  // from doesn't come back. At first, it's one with `autoFocus`, which the
  // browser scrolled to before anything stuck.
  const grades: Shown[] = ["part", "control", "ring"];
  let shown: Shown = "ring";
  const focused = () => {
    const { activeElement } = dialog.ownerDocument;
    return activeElement !== dialog && dialog.contains(activeElement)
      ? activeElement
      : null;
  };
  const noteShown = () => {
    const control = focused();
    shown = control ? howShown(dialog, control) : "ring";
  };
  const keepFocusShown = () => {
    const before = shown;
    noteShown();
    if (grades.indexOf(shown) >= grades.indexOf(before)) return;
    focused()?.scrollIntoView({ block: "nearest" });
    noteShown();
  };
  const onScroll = () => {
    markCovers();
    noteShown();
  };
  dialog.addEventListener("scroll", onScroll, { passive: true });
  dialog.addEventListener("focusin", noteShown);

  // Follows the sizes of the dialog, which change with the window, and of its
  // children, which change with their content, also when nothing renders
  // DialogBody. A child added or removed changes what there is to follow.
  const sizes =
    typeof ResizeObserver === "undefined"
      ? undefined
      : new ResizeObserver(() => update());
  const followed = new Set<Element>();
  const follow = () => {
    const next = new Set<Element>([dialog, ...Array.from(dialog.children)]);
    for (const element of followed)
      if (!next.has(element)) {
        sizes?.unobserve(element);
        followed.delete(element);
      }
    for (const element of next)
      if (!followed.has(element)) {
        // Their padding and borders count too
        sizes?.observe(element, { box: "border-box" });
        followed.add(element);
      }
  };
  const children =
    typeof MutationObserver === "undefined"
      ? undefined
      : new MutationObserver(() => update());
  children?.observe(dialog, { childList: true });

  update();
  return {
    update,
    stop: () => {
      sizes?.disconnect();
      children?.disconnect();
      dialog.removeEventListener("scroll", onScroll);
      dialog.removeEventListener("focusin", noteShown);
    },
  };
}
