import { useCallback, useEffect, useRef, useState, type Ref } from "react";
import { useBothRefs } from "./set-ref";

/** The roles of the two Radix groups that move focus on to their options */
const options = { radiogroup: "radio", tablist: "tab" } as const;

/**
 * Takes a Radio or TabsList out of the Tab order while every option in it is
 * `:disabled` (#429). Radix makes the group itself a Tab stop, for it to pass
 * focus on to an option, and leaves it out only once each option's `disabled`
 * prop is set. A `<fieldset disabled>` sets none, so Tab stopped on a group
 * that showed no focus and had nothing to do.
 *
 * It keys on the options' own `:disabled`, not on a fieldset, so a group in
 * the first `<legend>` of a disabled fieldset, which the browser leaves
 * enabled, stays in the Tab order. An option of a group inside this one
 * counts for that group alone. Internal: the public `utils` entry doesn't
 * re-export it.
 * @param role the group's role
 * @param theirs the consumer's ref for the group
 * @returns props for Radix's group, to go before the consumer's. They hold no
 * `tabIndex` while an option is enabled: even `undefined` would replace the
 * one Radix gives the group, and leave it out of the Tab order.
 */
export function useDisabledGroup<T extends HTMLElement>(
  role: keyof typeof options,
  theirs: Ref<T> | undefined,
): { ref: Ref<T>; tabIndex?: -1 } {
  const [disabled, setDisabled] = useState(false);
  const watched = useRef<{ check: () => void; stop: () => void } | null>(null);

  const watch = useCallback(
    (group: T | null) => {
      watched.current?.stop();
      watched.current = null;
      if (!group) return;

      // Reads the options again. `setDisabled` with what it already holds
      // renders nothing.
      const check = () => {
        const own = [
          ...group.querySelectorAll(`[role="${options[role]}"]`),
        ].filter((option) => option.closest(`[role="${role}"]`) === group);
        setDisabled(
          own.length > 0 && own.every((option) => option.matches(":disabled")),
        );
      };

      // A fieldset, or an option by its own component's state, can change
      // while the group doesn't render
      const observer = new MutationObserver(check);
      const disabling = { attributes: true, attributeFilter: ["disabled"] };
      observer.observe(group, { ...disabling, childList: true, subtree: true });
      for (
        let fieldset = group.closest("fieldset");
        fieldset;
        fieldset = fieldset.parentElement?.closest("fieldset") ?? null
      )
        observer.observe(fieldset, disabling);

      watched.current = { check, stop: () => observer.disconnect() };
      check();
    },
    [role],
  );

  // A change that comes with the group's own render is read here, before the
  // observer sees it, so in a consumer's test it falls inside React's `act`
  useEffect(() => watched.current?.check());

  const ref = useBothRefs(theirs, watch);
  return disabled ? { ref, tabIndex: -1 } : { ref };
}
