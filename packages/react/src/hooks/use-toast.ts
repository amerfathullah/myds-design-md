import { useMemo, useState } from "react";
import { emitter } from "../utils/events";
import type { ToastEvent } from "../components/toast";

/**
 * What useToast keeps, for AutoToast: each toast with a key of its own, and
 * `remove`, which drops one. Internal, so it isn't exported from the hooks
 * entry.
 */
export const useToastList = () => {
  const [entries, setEntries] = useState<{ key: number; toast: ToastEvent }[]>(
    [],
  );

  // Made once, not on every render: the emitter finds a handler to remove by
  // its identity, so `unsubscribe` from any render removes it
  const [handlers] = useState(() => {
    let nextKey = 0;
    const add = (toast: ToastEvent) => {
      const key = nextKey++;
      setEntries((prev) => [...prev, { key, toast }]);
    };
    return {
      subscribe: () => emitter.on("toast.add", add),
      unsubscribe: () => emitter.off("toast.add", add),
      remove: (key: number) =>
        setEntries((prev) => prev.filter((entry) => entry.key !== key)),
    };
  });

  return { entries, ...handlers };
};

/**
 * Fires toasts, and listens for the toasts fired anywhere in the app.
 *
 * It takes nothing, and returns:
 * - `toast`: shows a toast in the app's AutoToast, or in a toaster you
 *   compose yourself.
 * - `toasts`: every toast fired since this call's `subscribe()`, closed ones
 *   included. Each `useToast()` call has its own list, empty until it
 *   subscribes.
 * - `subscribe` and `unsubscribe`: start and stop adding toasts to `toasts`.
 *   They're the same functions in every render.
 */
const useToast = () => {
  const { entries, subscribe, unsubscribe } = useToastList();
  const toasts = useMemo(() => entries.map(({ toast }) => toast), [entries]);

  const toast = (props: ToastEvent) => {
    emitter.emit("toast.add", props);
  };

  return {
    toasts,
    toast,
    subscribe,
    unsubscribe,
  };
};

export default useToast;
