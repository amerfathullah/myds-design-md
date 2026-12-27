/**
 * Where focus goes when a component removes, hides or disables the element
 * that has it (ADR-0019). Internal: the public `utils` entry doesn't
 * re-export any of this.
 */

import { stuckPart } from "./dialog-parts";

/** What can take focus */
export const FOCUSABLE = [
  "a[href]",
  "area[href]",
  "button",
  "input:not([type='hidden'])",
  "select",
  "textarea",
  "iframe",
  "summary",
  "audio[controls]",
  "video[controls]",
  "[contenteditable]:not([contenteditable='false'])",
  "[tabindex]",
].join(",");

/** Whether Tab can reach `element` */
export function isTabbable(element: Element): element is HTMLElement {
  return (
    element instanceof HTMLElement &&
    element.tabIndex >= 0 &&
    !element.matches(":disabled") &&
    !element.closest("[inert]") &&
    (typeof element.checkVisibility !== "function" ||
      element.checkVisibility({
        checkVisibilityCSS: true,
        visibilityProperty: true,
      }))
  );
}

/**
 * Moves focus to `element` without scrolling the page, and returns whether
 * it took focus
 */
export function focusWithoutScroll(element: HTMLElement) {
  element.focus({ preventScroll: true });
  return element.ownerDocument.activeElement === element;
}

/**
 * Moves focus to `dialog` itself, for it to open at its top, when the control
 * Radix would focus as it opens is out of view, past the end of what the
 * dialog shows before it scrolls, or behind its stuck footer. Radix takes the first control Tab reaches
 * that isn't a link. Returns whether it moved focus: not when something in the
 * dialog, such as an `autoFocus`, already has it.
 */
export function focusTop(dialog: HTMLElement) {
  if (dialog.contains(dialog.ownerDocument.activeElement)) return false;
  const first = [...dialog.querySelectorAll(FOCUSABLE)].find(
    (element) => isTabbable(element) && !element.matches("a"),
  );
  if (!first) return false;
  // What sticks out of a dialog that doesn't clip it is in view
  if (getComputedStyle(dialog).overflowY === "visible") return false;
  const footer = stuckPart(dialog, "footer");
  const end = footer?.contains(first)
    ? dialog.getBoundingClientRect().bottom
    : (footer?.getBoundingClientRect().top ??
      dialog.getBoundingClientRect().bottom);
  const { bottom } = first.getBoundingClientRect();
  return bottom > end && focusWithoutScroll(dialog);
}

/**
 * The place of content that is about to go, for `moveFocusToPlace` to move
 * focus to once it has gone: `range`, a live range collapsed before the
 * content, which stays put as the page changes around it, and `scope`, the
 * dialog the content is in (`role="dialog"` or `role="alertdialog"`, a Radix
 * Popover's content included), which focus stays inside, else the document
 */
export interface RemovedPlace {
  range: Range;
  scope: Element | Document;
}

/** Remembers the place of `content`, which is about to go */
export function rememberPlace(content: Element): RemovedPlace {
  const range = content.ownerDocument.createRange();
  range.setStartBefore(content);
  range.collapse(true);
  const scope =
    content.parentElement?.closest('[role="dialog"], [role="alertdialog"]') ??
    content.ownerDocument;
  return { range, scope };
}

/**
 * Once the content at the place has gone, moves focus, without scrolling, to
 * the first element Tab reaches after its place, else the last one before
 * it, counting only the dialog's own elements when it was in one, else to
 * the dialog itself. With nothing to take it, focus stays on `<body>`. Focus
 * that something has moved by then stays where it was put. When the dialog
 * has gone too, focus is left to it: it returns focus to what opened it.
 */
export function moveFocusToPlace(place: RemovedPlace) {
  const { scope } = place;
  if (!scope.isConnected) return;
  const document =
    scope instanceof Element ? scope.ownerDocument : (scope as Document);
  const active = document.activeElement;
  if (active && active !== document.body) return;
  focusNear(place);
}

/**
 * Moves focus from `element`, which is about to be hidden, as
 * `moveFocusToPlace` does once content has gone. It doesn't wait for the
 * browser to drop focus, which a transition can delay.
 */
export function moveFocusPast(element: Element) {
  focusNear(rememberPlace(element), element);
}

// Focuses the first element Tab reaches after the place, else the last one
// before it, except `leaving`, else the dialog the place is in
function focusNear({ range, scope }: RemovedPlace, leaving?: Element) {
  const tabbables = [...scope.querySelectorAll(FOCUSABLE)].filter(
    (element): element is HTMLElement =>
      isTabbable(element) && element !== leaving,
  );
  const after = tabbables.filter(
    (element) => range.comparePoint(element, 0) > 0,
  );
  const before = tabbables.filter(
    (element) => range.comparePoint(element, 0) < 0,
  );
  for (const element of [...after, ...before.reverse()])
    if (focusWithoutScroll(element)) return;
  if (scope instanceof HTMLElement) focusWithoutScroll(scope);
}
