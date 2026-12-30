"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Moves to a form's first field with an error each time `result` changes, which
 * has a screen reader say it. Sent with Enter from that field, there's nowhere
 * to move, so `isAnnounced` says to announce the error instead. On a page that
 * arrives with errors, the browser has already moved, because of `autoFocus`.
 */
export function useFirstError<Result>(result: Result) {
  const form = useRef<HTMLFormElement>(null);
  const [initialResult] = useState(result);
  const [announcedResult, setAnnouncedResult] = useState<Result>();
  useEffect(() => {
    if (result === initialResult) return;
    const invalid = form.current?.querySelector<HTMLElement>(
      "[aria-invalid=true]",
    );
    // A group of radio buttons can't take focus itself, so its first one does
    const field = invalid?.matches("[role=radiogroup]")
      ? invalid.querySelector<HTMLElement>("button")
      : invalid;
    if (field && field === document.activeElement) setAnnouncedResult(result);
    else field?.focus();
  }, [result, initialResult]);

  return { form, isAnnounced: announcedResult === result };
}
