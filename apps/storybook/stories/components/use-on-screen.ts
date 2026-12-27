import { useEffect, useState, type RefObject } from "react";

/** Whether any of the element is on screen */
export function useOnScreen(ref: RefObject<Element | null>) {
  const [onScreen, setOnScreen] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver((entries) =>
      setOnScreen(entries.at(-1)!.isIntersecting),
    );
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, [ref]);

  return onScreen;
}
