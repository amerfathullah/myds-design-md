import { version } from "react";
import { flushSync } from "react-dom";

// The layers that have taken Escape. A consumer's `ref` that's new on each
// render calls the callback refs below again for the same layer.
const taken = new WeakSet<HTMLElement>();

/**
 * Has a layer that opens over another take Escape at once (#405): a callback
 * ref for Radix's content. Radix's layers listen for Escape once a state
 * update has rendered them as the top one, and React may run that update in a
 * later task. Until then the layer below listens, so an Escape pressed right
 * after a dialog opened from another, or while the page was busy, closed the
 * one below.
 *
 * Radix's layers render again at its own `dismissableLayer.update` event. By
 * the microtask the new layer is in Radix's stack, and `flushSync` has the
 * layers hand over there, before the browser sends another key. If a Radix
 * release renames the event, this does nothing, and packages/style's
 * escape-top-layer.test.mjs fails.
 *
 * In a test's `act` it leaves the update to `act`, which runs it. Outside
 * `act`, React would warn of it. Internal: the public `utils` entry doesn't
 * re-export it.
 */
export function takeEscape(layer: HTMLElement | null) {
  if (!layer || taken.has(layer)) return;
  taken.add(layer);
  if (
    (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean })
      .IS_REACT_ACT_ENVIRONMENT
  )
    return;
  queueMicrotask(() =>
    flushSync(
      () =>
        void document.dispatchEvent(new CustomEvent("dismissableLayer.update")),
    ),
  );
}

const isReact18 = version.startsWith("18.");

/**
 * `takeEscape` for a menu, list or popover, which React 19 already hands
 * Escape to before the next key. Internal: the public `utils` entry doesn't
 * re-export it.
 */
export function takeEscapeOnReact18(layer: HTMLElement | null) {
  if (isReact18) takeEscape(layer);
}
