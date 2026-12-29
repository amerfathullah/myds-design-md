import { type ClassNameValue, extendTailwindMerge } from "tailwind-merge";

// `short`, `medium`, `long` or a number of milliseconds
const isMotionDuration = (value: string) =>
  /^(short|medium|long|\d+)$/.test(value);

// The MYDS theme in @amerfathullah/myds-style, so tailwind-merge can tell its
// utilities apart: `text-body-sm` is a size and `text-txt-danger` a colour
const twMergeConfig = extendTailwindMerge<"motion">({
  extend: {
    conflictingClassGroups: {
      motion: ["duration", "ease"],
    },
    theme: {
      text: [
        "heading-xl",
        "heading-lg",
        "heading-md",
        "heading-sm",
        "heading-xs",
        "heading-2xs",
        "heading-3xs",
        "heading-4xs",
        "body-6xl",
        "body-5xl",
        "body-4xl",
        "body-3xl",
        "body-2xl",
        "body-xl",
        "body-lg",
        "body-md",
        "body-sm",
        "body-xs",
        "body-2xs",
        "rich-h1",
        "rich-h2",
        "rich-h3",
        "rich-h4",
        "rich-h5",
        "rich-h6",
        "rich-p",
      ],
      font: ["body", "heading", "mono"],
      shadow: ["button", "card", "context-menu"],
      animate: [
        "expire",
        "slide-up",
        "slide-down",
        "accordion-slide-down",
        "accordion-slide-up",
        "collapsible-slide-down",
        "collapsible-slide-up",
        "shimmer",
        "progress",
        "caret-blink",
      ],
      ease: ["easeout", "easeoutback"],
      breakpoint: ["tablet", "desktop"],
      container: ["content", "article", "media"],
    },
    classGroups: {
      duration: [{ duration: ["short", "medium", "long"] }],
      // One class for a duration and an easing: `motion-easeoutback-medium`
      motion: [
        "motion-instant",
        {
          motion: [
            { linear: [isMotionDuration] },
            { easeout: [isMotionDuration] },
            { easeoutback: [isMotionDuration] },
          ],
        },
      ],
      "transform-origin": [{ origin: ["tooltip-origin"] }],
    },
  },
});

/**
 * Conditional class joiner.
 * @param args classNames
 * @returns string
 */
export const clx = (...args: ClassNameValue[]): string => {
  return twMergeConfig(args);
};

/**
 * Pick into key-pairs from array of objects.
 * @param results Array of objects
 * @param key Key of record
 * @param value Value of record
 * @returns {Record<string, any>} ObjectMap
 */
export const pick = <T = string>(
  results: Array<T>,
  key: keyof T | ((item: T) => string),
  value: keyof T | ((item: T) => unknown),
): Record<string, any> => {
  return results.reduce((previous, current) => {
    const _key = typeof key === "function" ? key(current) : current[key];
    const _value =
      typeof value === "function" ? value(current) : current[value];
    return { ...previous, [_key as string]: _value };
  }, {});
};

export { getThemeScript, type ThemeScriptOptions } from "./theme";
