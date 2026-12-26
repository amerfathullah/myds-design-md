import { useCallback, type Ref } from "react";

/**
 * Sets `ref` to `node` as React sets a ref it's given, and returns what a
 * callback ref returns: under React 19, a cleanup to run in place of a later
 * call with `null`. Internal: the public `utils` entry doesn't re-export it.
 */
export function setRef<T>(ref: Ref<T> | undefined, node: T | null): unknown {
  if (typeof ref === "function") return ref(node);
  if (ref) (ref as { current: T | null }).current = node;
}

/**
 * A callback ref that gives an element to the component's own `ours`, then to
 * the consumer's `theirs`. A cleanup `theirs` returns runs on unmount, in
 * place of a call with `null`. Keep `ours` the same between renders.
 * Internal: the public `utils` entry doesn't re-export it.
 */
export function useBothRefs<T>(
  theirs: Ref<T> | undefined,
  ours: (node: T | null) => void,
) {
  return useCallback(
    (node: T | null) => {
      ours(node);
      const cleanup = setRef(theirs, node);
      if (typeof cleanup === "function")
        return () => {
          ours(null);
          cleanup();
        };
    },
    [theirs, ours],
  );
}
