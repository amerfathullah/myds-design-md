import { useCallback, useMemo, useRef, type RefObject } from "react";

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
