import { useSyncExternalStore, type ReactNode } from "react";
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
 * The key for SearchBarInput's `shortcut`, "/", or `undefined` once the person
 * has turned it off, when the hint shouldn't show either. With several search
 * bars on a page, pass `active` to pick the one that answers.
 */
export function useSearchShortcut(active = true) {
  const on = useChoice();
  return on && active ? "/" : undefined;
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
