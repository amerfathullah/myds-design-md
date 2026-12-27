import {
  useEffect,
  useSyncExternalStore,
  type ReactNode,
  type RefObject,
} from "react";
import { Checkbox } from "@amerfathullah/myds-react/checkbox";
import { Label } from "@amerfathullah/myds-react/label";

// Whether the shortcut is on: the person's last choice, kept in this browser
const key = "search-shortcut";
const listeners = new Set<() => void>();
let choice: boolean | undefined;

function read() {
  if (choice === undefined) {
    try {
      choice = localStorage.getItem(key) !== "off";
    } catch {
      choice = true; // The browser blocks storage
    }
  }
  return choice;
}

function choose(on: boolean) {
  choice = on;
  try {
    localStorage.setItem(key, on ? "on" : "off");
  } catch {
    // The choice lasts until the page is left
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

const useChoice = () => useSyncExternalStore(subscribe, read, () => true);

/**
 * Focuses `input` when "/" is pressed, unless the person has turned that off.
 * Returns whether it's on, so that the hint can show only then. With several
 * search bars on a page, pass `active` to pick the one that answers.
 */
export function useSearchShortcut(
  input: RefObject<HTMLInputElement | null>,
  active = true,
) {
  const on = useChoice();

  useEffect(() => {
    if (!on || !active) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "/" || event.defaultPrevented) return;
      if (event.ctrlKey || event.altKey || event.metaKey) return;
      // A "/" typed in a field belongs there
      const { target } = event;
      if (
        target instanceof HTMLElement &&
        (target.isContentEditable || target.matches("input, textarea, select"))
      )
        return;
      event.preventDefault(); // Keeps the "/" out of the search
      input.current?.focus();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [input, on, active]);

  return on;
}

/** Turns the shortcut on and off. Its children are its label. */
export function SearchShortcutCheckbox({ children }: { children: ReactNode }) {
  const on = useChoice();
  return (
    <Label size="small" className="flex w-fit items-center gap-2">
      <Checkbox
        checked={on}
        onCheckedChange={(value) => choose(value === true)}
      />
      <span>{children}</span>
    </Label>
  );
}
