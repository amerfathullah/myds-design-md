/**
 * What opened a dialog, for it to return focus to as it closes (ADR-0019).
 * Internal: the public `utils` entry doesn't re-export any of this.
 */
import {
  focusWithoutScroll,
  moveFocusToPlace,
  rememberPlace,
  type RemovedPlace,
} from "./focus";

/** What opened a dialog, and its place, for when it has gone by the close */
export interface Opener {
  element: HTMLElement;
  place: RemovedPlace;
  /**
   * What opened the dialog that `element` is in, for when that dialog has
   * gone too, as when one step of a flow opens the next (#537)
   */
  outer: Opener | null;
  /** The record of the dialog that `element` is in, if DialogBody keeps one */
  outerRecord: OpenerRecord | undefined;
}

/** A dialog's opener: set while it's open, and cleared as it returns focus */
export interface OpenerRecord {
  current: Opener | null;
  /**
   * Set as the dialog returns focus, until the dialogs that closed with it
   * have had their turn
   */
  returning?: boolean;
}

// Where DialogBody keeps its record, on its content element, so that a dialog
// opened from it finds the record, whichever copy of the library each comes
// from. It goes with the element. Copies of other versions read it too, so
// the key names the shape.
const RECORD = Symbol.for("@amerfathullah/myds-react/dialog-opener-v1");
type Recorded = { [RECORD]?: OpenerRecord };

/** Keeps `record` on `content`, the dialog's element */
export function keepRecord(content: HTMLElement, record: OpenerRecord) {
  (content as Recorded)[RECORD] = record;
}

// What opened the dialog `scope`: what its record says, else, for a dialog
// or popover that DialogBody doesn't render, the trigger that names it in
// `aria-controls`, as a Radix trigger does while it's open
function openerOfScope(scope: Element) {
  const record = (scope as Recorded)[RECORD];
  if (record)
    return { outerRecord: record, outer: withoutGone(record.current) };
  const trigger =
    scope.id &&
    [
      ...scope.ownerDocument.querySelectorAll<HTMLElement>(
        '[aria-haspopup="dialog"][aria-controls]',
      ),
    ].find((element) => element.getAttribute("aria-controls") === scope.id);
  return {
    outerRecord: undefined,
    outer: trigger && !scope.contains(trigger) ? openerOf(trigger) : null,
  };
}

// Whether the opener has gone, and the dialog it was in with it
const hasGone = ({ element, place }: Opener) =>
  !element.isConnected && !place.scope.isConnected;

// `opener`, or if it has gone, the first one outwards that hasn't. So a flow
// that goes back and forth between dialogs doesn't keep each one it closed.
function withoutGone(opener: Opener | null) {
  while (opener?.outer && hasGone(opener)) opener = opener.outer;
  return opener;
}

function openerOf(element: HTMLElement): Opener {
  const place = rememberPlace(element);
  return {
    element,
    place,
    ...(place.scope instanceof Element
      ? openerOfScope(place.scope)
      : { outer: null, outerRecord: undefined }),
  };
}

/**
 * What has focus as a dialog opens: the DialogTrigger the user pressed, or
 * the control that set `open`. A menu's item goes with its menu, so the
 * button that opened the menu stands for it. Call it while rendering: by the
 * effects, the dialog or popover that opened this one may have gone.
 */
export function findOpener(): Opener | null {
  if (typeof document === "undefined") return null;
  let element = document.activeElement;
  for (;;) {
    const labelledBy = element
      ?.closest('[role="menu"]')
      ?.getAttribute("aria-labelledby");
    const trigger = labelledBy ? document.getElementById(labelledBy) : null;
    if (!trigger?.matches('[aria-haspopup="menu"]')) break;
    element = trigger;
  }
  if (!(element instanceof HTMLElement) || element === document.body)
    return null;
  return openerOf(element);
}

/**
 * Clears `record` as its dialog closes, and returns the opener it held. For
 * the rest of this turn of timers, the record says that the dialog is
 * returning focus: Radix does that on a timer, for each dialog that closed.
 */
export function takeOpener(record: OpenerRecord) {
  const opener = record.current;
  record.current = null;
  record.returning = true;
  setTimeout(() => (record.returning = false));
  return opener;
}

/**
 * Returns focus to `opener` as `record`'s dialog closes, else, if it has gone or
 * can't take focus, moves focus to its place. If the dialog it was in has
 * gone too, does the same for what opened that one, unless that dialog closed
 * at the same time: it returns focus itself, before this one or after it. The
 * two can each have opened from the other, as when Back reopens a dialog and
 * both then close, so one that leaves it to the other says so in its record.
 * Returns whether focus is where it should be.
 */
export function returnFocus(opener: Opener, record: OpenerRecord): boolean {
  const { element, place, outer, outerRecord } = opener;
  if (element.isConnected && focusWithoutScroll(element)) return true;
  const outerReturns = outerRecord?.current || outerRecord?.returning;
  if (outer && !place.scope.isConnected && !outerReturns)
    return returnFocus(outer, record);
  if (outerRecord?.current) record.returning = false;
  moveFocusToPlace(place);
  return document.activeElement !== document.body;
}
