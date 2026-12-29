import { useEffect, useLayoutEffect, useRef } from "react";
import { moveFocusToPlace, rememberPlace, type RemovedPlace } from "./focus";

// Runs before the browser paints, as a layout effect. On the server it's an
// effect, which never runs there, so React 18 doesn't warn.
const useBeforePaint =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * For an element whose author removes it once its button is pressed, and the
 * focused button with it. So that focus doesn't fall to `<body>`, it moves to
 * the element's place (ADR-0019). Internal: the public `utils` entry doesn't
 * re-export it.
 * @returns a function to call as the button is pressed, with the element and
 * the button
 */
export function useRemovedFocus() {
  const pressed = useRef<{ content: Element; button: Element } | null>(null);
  const place = useRef<RemovedPlace | null>(null);
  // The first cleanup runs while the element is still on the page, the second
  // once it has gone
  useBeforePaint(
    () => () => {
      const { content, button } = pressed.current ?? {};
      place.current =
        content && button?.ownerDocument.activeElement === button
          ? rememberPlace(content)
          : null;
    },
    [],
  );
  useEffect(
    () => () => {
      if (place.current) moveFocusToPlace(place.current);
    },
    [],
  );
  return (content: Element, button: Element) => {
    pressed.current = { content, button };
  };
}
