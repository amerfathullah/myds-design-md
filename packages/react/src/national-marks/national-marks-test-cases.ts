/**
 * What the source test and the built-package test both know about the national
 * marks (ADR-0007).
 */

/**
 * Every name either mark has had: the two that `@amerfathullah/myds-react/icon`
 * exported until 3.0, and the components' own. No public entry exports any.
 */
export const markNames = [
  "MalaysiaFlagIcon",
  "JataNegaraIcon",
  "MalaysiaFlag",
  "JataNegara",
];

/** The Jata Negara in a file name or in code, such as `legacy-jata-negara` */
export const jataNegaraPattern = /jata[-_ ]?negara/i;

/** The props the Masthead's header gives the flag */
export const mastheadFlagProps = {
  "aria-hidden": "true",
  className: "inline-block aspect-auto w-fit shrink-0",
} as const;
