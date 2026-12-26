import { useCallback, useMemo, useRef, type RefObject } from "react";
import { FOCUSABLE } from "./focus";

// One opening of a list or menu, from its content's mount on
type Opening = {
  content: HTMLElement;
  // Whether the trigger showed keyboard focus as the content mounted
  triggerRang: boolean;
  // Whether the last press while it was open was the primary button's, or a
  // tap, rather than a key's
  byPointer: boolean;
  // Whether a press outside left focus where it landed
  leavesFocus: boolean;
  stop: () => void;
};

/**
 * Drops the rest of the tap that closes a Select or a modal Dropdown by a
 * press outside it (#546). Radix closes it as the finger lands and unblocks
 * the page, but browsers send a tap's `mousedown` and `click` once the finger
 * lifts. They would then press whatever is under it, the trigger included,
 * and take focus from the trigger. A mouse sends its `mousedown` straight
 * away, so a click never gets that far. Internal: the public `utils` entry
 * doesn't re-export it.
 * @param press the `pointerdown` outside that closes it
 */
export function dropClosingTap(press: PointerEvent) {
  const { target, pointerType } = press;
  if (pointerType !== "touch" && pointerType !== "pen") return;
  const view = target instanceof Element && target.ownerDocument.defaultView;
  // While it's open, a press lands on the page's root, or a dialog's overlay.
  // One that lands on a control finds one its author keeps usable meanwhile
  // (`pointer-events: auto`), which a mouse click presses too.
  if (!view || target.closest(`label,${FOCUSABLE}`)) return;

  // Listening ends with this touch, or at the next press: a pen may send no
  // touch events, and its own `mousedown` comes straight away, as a mouse's
  const events = ["touchend", "touchcancel", "pointerdown"] as const;
  const end = (event: Event) => {
    for (const type of events) view.removeEventListener(type, end, true);
    // A touch that scrolled the page can't be cancelled, and sends no `click`
    if (event.type === "touchend" && event.cancelable) event.preventDefault();
  };
  for (const type of events) view.addEventListener(type, end, true);
}

/**
 * Keeps a Select's or Dropdown's trigger from ringing after its content
 * closes by a click, a tap or a press-drag-release (#450). Radix cancels the
 * press that opens the content, then focuses the trigger by script as it
 * closes, which browsers match with `:focus-visible` unless the last focus
 * came from the mouse. So the trigger takes focus here first, without
 * `:focus-visible`, and Radix's own `focus()` straight after does nothing. A
 * trigger that already showed keyboard focus as the content opened keeps it.
 *
 * It listens on the content's window, before Radix's listeners on the
 * document, as the content misses a press-drag-release that ends outside it.
 * Internal: the public `utils` entry doesn't re-export it.
 * @param trigger holds the trigger. Without it, as under a root from an older
 * copy of the library, Radix and the browser decide as before.
 */
export function usePointerClose(
  trigger: RefObject<HTMLElement | null> | undefined,
) {
  const opening = useRef<Opening | null>(null);

  // The content's ref. React also calls it when the consumer's ref changes,
  // which is the same opening.
  const contentRef = useCallback(
    (content: HTMLElement | null) => {
      opening.current?.stop();
      const view = content?.ownerDocument.defaultView;
      if (!content || !view || !trigger) return;

      const current: Opening =
        opening.current?.content === content
          ? opening.current
          : {
              content,
              triggerRang: Boolean(trigger.current?.matches(":focus-visible")),
              byPointer: false,
              leavesFocus: false,
              stop: () => {},
            };
      // A closing menu stays mounted for its animation: what's pressed by
      // then didn't close it
      const isOpen = () => content.dataset.state !== "closed";
      const onPointer = (event: PointerEvent) => {
        if (event.button === 0 && isOpen()) current.byPointer = true;
      };
      const onKey = () => {
        if (isOpen()) current.byPointer = false;
      };
      view.addEventListener("pointerdown", onPointer, true);
      view.addEventListener("pointerup", onPointer, true);
      view.addEventListener("keydown", onKey, true);
      current.stop = () => {
        view.removeEventListener("pointerdown", onPointer, true);
        view.removeEventListener("pointerup", onPointer, true);
        view.removeEventListener("keydown", onKey, true);
      };
      opening.current = current;
    },
    [trigger],
  );

  return useMemo(
    () => ({
      contentRef,
      /** Radix won't return focus to the trigger as this opening closes */
      leaveFocus: () => {
        if (opening.current) opening.current.leavesFocus = true;
      },
      /**
       * Call it as Radix is about to focus the trigger, with the options
       * Radix focuses it with
       */
      returnFocus: (options?: FocusOptions) => {
        const closed = opening.current;
        if (closed?.byPointer && !closed.leavesFocus)
          trigger?.current?.focus({
            ...options,
            focusVisible: closed.triggerRang,
          });
      },
    }),
    [contentRef, trigger],
  );
}
