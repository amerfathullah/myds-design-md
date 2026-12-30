/**
 * Every component in the MYDS library, by the name it's imported under, in
 * MYDS's own groups. The tests fail when the library has one that isn't here,
 * or that its group's page doesn't show.
 */
export const groups = {
  buttons: ["button", "link", "backlink", "spinner", "theme-switch"],
  inputs: [
    "input",
    "textarea",
    "label",
    "date-field",
    "time-field",
    "date-picker",
    "daterange-picker",
    "input-otp",
    "character-count",
    "password-input",
    "file-upload",
    "wysiwyg-editor",
    "search-bar",
    "pill",
  ],
  selection: ["checkbox", "radio", "toggle"],
  feedback: [
    "callout",
    "toast",
    "tag",
    "skeleton",
    "progress-bar",
    "panel",
    "tooltip",
  ],
  navigation: ["breadcrumb", "pagination", "tabs", "multistep"],
  data: [
    "details",
    "inset-text",
    "task-list",
    "accordion",
    "summary-list",
    "table",
    "data-table",
  ],
  overlays: ["dialog", "alert-dialog", "dropdown", "select", "combobox"],
  page: [
    "skiplink",
    "masthead",
    "navbar",
    "footer",
    "announce-bar",
    "cookie-banner",
  ],
} as const;

export type Group = keyof typeof groups;
export type ComponentName = (typeof groups)[Group][number];

export const groupNames = Object.keys(groups) as Group[];

/** The components whose name isn't their address with spaces and capitals */
const names: Partial<Record<ComponentName, string>> = {
  textarea: "Text area",
  "daterange-picker": "Date range picker",
  "input-otp": "Input OTP",
  "wysiwyg-editor": "WYSIWYG editor",
  skiplink: "Skip link",
};

/** What people call a component. It's the same in both languages. */
export function getName(component: ComponentName) {
  const words = component.replaceAll("-", " ");
  return names[component] ?? words[0]!.toUpperCase() + words.slice(1);
}

/** The guides whose file isn't named as the component is imported */
const guides: Partial<Record<ComponentName, string>> = {
  textarea: "text-area",
  "summary-list": "summarylist",
  "announce-bar": "announcebar",
  "cookie-banner": "cookies-banner",
};

/** The address of a component's guide, with its props and code samples */
export function getGuide(component: ComponentName, lang: string) {
  const file = guides[component] ?? component;
  return `https://github.com/amerfathullah/myds-design-md/blob/main/apps/docs/content/docs/develop/%28components%29/${file}${lang === "ms" ? ".ms" : ""}.mdx`;
}
