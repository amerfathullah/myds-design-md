// What the state tests share: the props a consumer passes a field, the
// attributes they give the field's native element, and the computed colours
// and shadow the looks of the fields, their labels and the search bar use

// The props a consumer passes, and the look they give at rest, `valid` or
// `invalid`. A disabled field can't take focus, and its border is fainter.
export const cases = [
  { name: "invalid omitted", props: {}, look: "valid" },
  { name: "invalid={null}", props: { invalid: null }, look: "valid" },
  { name: "invalid={false}", props: { invalid: false }, look: "valid" },
  { name: "invalid", props: { invalid: true }, look: "invalid" },
  { name: "aria-invalid", props: { "aria-invalid": true }, look: "invalid" },
  {
    name: "invalid aria-invalid={false}",
    props: { invalid: true, "aria-invalid": false },
    look: "valid",
  },
  { name: "disabled", props: { disabled: true }, look: "valid" },
  {
    name: "disabled invalid",
    props: { disabled: true, invalid: true },
    look: "invalid",
  },
];

/**
 * The attribute a component sets from a prop, before the remaining props, so
 * an attribute prop of the same name overrides it: `aria-invalid` from
 * `invalid`, or `data-disabled` from `disabled`. A `null` or omitted value
 * sets none.
 * @param {Record<string, boolean | null | undefined>} props
 * @param {string} prop e.g. `invalid`
 * @param {string} attribute e.g. `aria-invalid`
 * @returns {string} the attribute with a leading space, or ""
 */
export function propAttribute(props, prop, attribute) {
  const value =
    attribute in props ? props[attribute] : (props[prop] ?? undefined);
  return value == null ? "" : ` ${attribute}="${value}"`;
}

/**
 * The attributes a field gives its native element for `props`: `disabled`,
 * and `aria-invalid` from `invalid` unless an `aria-invalid` prop overrides it
 * @param {{ disabled?: boolean, invalid?: boolean | null, "aria-invalid"?: boolean }} props
 * @returns {string} each attribute with a leading space
 */
export function stateAttributes(props) {
  return `${props.disabled ? " disabled" : ""}${propAttribute(
    props,
    "invalid",
    "aria-invalid",
  )}`;
}

// `shadow-button`, which a field or the search bar keeps under its ring
export const shadowButton = "rgba(0, 0, 0, 0.07) 0px 1px 3px 0px";

// The computed colours of the tokens the looks use, in each theme
export const colours = {
  light: {
    transparent: "rgba(0, 0, 0, 0)",
    "bg-white": "rgb(255, 255, 255)",
    "bg-washed": "rgb(244, 244, 245)",
    "bg-white-disabled": "rgba(244, 244, 245, 0.4)",
    "bg-black-500": "rgb(107, 107, 116)",
    "bg-black-700": "rgb(63, 63, 70)",
    "bg-danger-600": "rgb(220, 38, 38)",
    "otl-gray-200": "rgb(228, 228, 231)",
    "otl-gray-300": "rgb(212, 212, 216)",
    "otl-primary-300": "rgb(150, 183, 255)",
    "otl-danger-300": "rgb(252, 165, 165)",
    "fr-primary": "rgb(29, 78, 216)",
    "fr-danger": "rgb(185, 28, 28)",
    "fr-gap": "rgb(255, 255, 255)",
    "txt-black-900": "rgb(24, 24, 27)",
    "txt-black-700": "rgb(63, 63, 70)",
    "txt-black-500": "rgb(107, 107, 116)",
    "txt-black-disabled": "rgba(82, 82, 91, 0.4)",
  },
  dark: {
    transparent: "rgba(0, 0, 0, 0)",
    "bg-white": "rgb(24, 24, 27)",
    "bg-washed": "rgb(29, 29, 33)",
    "bg-white-disabled": "rgba(39, 39, 42, 0.4)",
    "bg-black-500": "rgb(107, 107, 116)",
    "bg-black-700": "rgb(212, 212, 216)",
    "bg-danger-600": "rgb(248, 113, 113)",
    "otl-gray-200": "rgb(39, 39, 42)",
    "otl-gray-300": "rgb(63, 63, 70)",
    "otl-primary-300": "rgb(29, 78, 216)",
    "otl-danger-300": "rgb(185, 28, 28)",
    "fr-primary": "rgb(150, 183, 255)",
    "fr-danger": "rgb(252, 165, 165)",
    "fr-gap": "rgb(0, 0, 0)",
    "txt-black-900": "rgb(255, 255, 255)",
    "txt-black-700": "rgb(212, 212, 216)",
    "txt-black-500": "rgb(161, 161, 170)",
    "txt-black-disabled": "rgba(161, 161, 170, 0.4)",
  },
};
