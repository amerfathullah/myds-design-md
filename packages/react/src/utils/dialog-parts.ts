/**
 * Keeps a dialog's header, footer and close cross in view while its content
 * scrolls (#569, ADR-0025). Internal: the public `utils` entry doesn't
 * re-export any of this.
 */

/** What DialogHeader, DialogFooter and DialogBody's close cross spread */
export const dialogPart = (part: Part) => ({ "data-dialog-part": part });

type Part = "header" | "footer" | "close";

const findPart = (dialog: Element, part: Part) =>
  Array.from(dialog.children).find(
    (child): child is HTMLElement =>
      child instanceof HTMLElement && child.dataset.dialogPart === part,
  );

/** `dialog`'s `part`, while it sticks */
export function stuckPart(dialog: Element, part: Part) {
  const found = findPart(dialog, part);
  return found?.hasAttribute("data-sticks") ? found : undefined;
}

/**
 * Whether `control` is whole inside `dialog`, and not behind a stuck part. One
 * in a stuck part always is.
 */
function isClear(dialog: Element, control: Element) {
  const header = stuckPart(dialog, "header");
  const footer = stuckPart(dialog, "footer");
  const close = stuckPart(dialog, "close");
  if ([header, footer, close].some((part) => part?.contains(control)))
    return true;
  const outer = dialog.getBoundingClientRect();
  const { top, bottom } = control.getBoundingClientRect();
  return (
    top >= (header?.getBoundingClientRect().bottom ?? outer.top) &&
    bottom <= (footer?.getBoundingClientRect().top ?? outer.bottom)
  );
}

/**
 * The least room, in pixels, that stuck parts leave the content. With less,
 * the footer scrolls with the content, and then the header. It's what pinned
 * columns leave the others (ADR-0022).
 */
const leastRoom = 100;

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
 * inside a wrapper doesn't stick, and nor does one whose author replaced its
 * `sticky`, as with `static`.
 */
export function followParts(dialog: HTMLElement): FollowedParts {
  const view = dialog.ownerDocument.defaultView ?? window;

  // 0 for a part that isn't there or whose author stopped it sticking. Not
  // from `getBoundingClientRect()`, which the opening animation shrinks.
  const heightToStick = (part: HTMLElement | undefined) =>
    part && view.getComputedStyle(part).position === "sticky"
      ? part.offsetHeight
      : 0;

  // Browsers stick a box inside the scroller's padding, so an author's padding
  // on the dialog would leave a gap past a stuck part: each part's inset takes
  // it off. In the column, the close cross keeps the distance from the dialog's
  // top and right that it has when it's `absolute`, and its margins cancel its
  // height, and the gap after it.
  const place = (header?: HTMLElement, footer?: HTMLElement) => {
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
    const top = heightToStick(header);
    const bottom = heightToStick(footer);
    const headerSticks = scrolls && top > 0 && height - top >= leastRoom;
    const footerSticks =
      scrolls && bottom > 0 && height - top - bottom >= leastRoom;
    if (scrolls) place(header, footer);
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
    divide();
    keepFocusInView(
      `${height} ${headerSticks && top} ${footerSticks && bottom}`,
    );
    follow();
  };

  // Marks a stuck part with `data-covers` while the content next to it passes
  // under its edge, for the line it then draws
  const divide = () => {
    const children = Array.from(dialog.children);
    const next = (from: Element, step: 1 | -1) => {
      let at = children.indexOf(from) + step;
      while (children[at]?.getClientRects().length === 0) at += step;
      return children[at]?.getBoundingClientRect();
    };
    const header = findPart(dialog, "header");
    const footer = findPart(dialog, "footer");
    if (header) {
      const { bottom } = header.getBoundingClientRect();
      const top = next(header, 1)?.top ?? bottom;
      header.toggleAttribute(
        "data-covers",
        header.hasAttribute("data-sticks") && top < bottom - 0.5,
      );
    }
    if (footer) {
      const { top } = footer.getBoundingClientRect();
      const bottom = next(footer, -1)?.bottom ?? top;
      footer.toggleAttribute(
        "data-covers",
        footer.hasAttribute("data-sticks") && bottom > top + 0.5,
      );
    }
  };

  // A control that has focus stays in view when the room for it changes, as
  // when its part lets go or the window gets shorter, unless the user had
  // scrolled away from it. At first, it's one with `autoFocus`, which the
  // browser scrolled to before anything stuck.
  let room = "";
  let inView = true;
  const focused = () => {
    const { activeElement } = dialog.ownerDocument;
    return activeElement !== dialog && dialog.contains(activeElement)
      ? activeElement
      : null;
  };
  const look = () => {
    const control = focused();
    inView = !control || isClear(dialog, control);
  };
  const keepFocusInView = (next: string) => {
    const control = focused();
    if (next !== room && inView && control && !isClear(dialog, control))
      control.scrollIntoView({ block: "nearest" });
    room = next;
    look();
  };
  const onScroll = () => {
    divide();
    look();
  };
  dialog.addEventListener("scroll", onScroll, { passive: true });
  dialog.addEventListener("focusin", look);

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
        sizes?.observe(element);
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
      dialog.removeEventListener("focusin", look);
    },
  };
}
