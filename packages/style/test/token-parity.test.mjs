import assert from "node:assert/strict";
import fs from "node:fs";
import { test } from "node:test";

import postcss from "postcss";

import { compile } from "./compile.mjs";
import { tokenUtilities } from "./token-utilities.mjs";
import { measure } from "./measure.mjs";

// Colours are compared premultiplied, so 8-bit rounding at low alpha doesn't count
function sameValue(expected, actual) {
  const rgba = /^rgba\((\d+), (\d+), (\d+), (\d+)\)$/;
  const [e, a] = [rgba.exec(expected), rgba.exec(actual)];
  if (!e || !a) return expected === actual;
  const premultiplied = ([, r, g, b, alpha]) =>
    [r, g, b]
      .map((c) => (Number(c) * Number(alpha)) / 255)
      .concat(Number(alpha));
  const [pe, pa] = [premultiplied(e), premultiplied(a)];
  return pe.every((c, i) => Math.abs(c - pa[i]) <= 1);
}

// Colour tokens that deliberately no longer resolve as they did in v1, each
// with the issue that changed it, or what did, and its colour in each theme,
// as `measure` reads it. The v1 fixture stays as captured: it records what v1 resolved
// to, and its capture script can only measure v1 again.
const departures = {
  // Opaque, at 3:1 or more against the page (WCAG SC 1.4.11)
  "fr-primary": {
    issue: "#157",
    light: "rgba(29, 78, 216, 255)",
    dark: "rgba(150, 183, 255, 255)",
  },
  "fr-danger": {
    issue: "#157",
    light: "rgba(185, 28, 28, 255)",
    dark: "rgba(252, 165, 165, 255)",
  },
  // New: the band between a filled control and its focus ring, which v1
  // didn't have, so its fixture records v1's fallbacks
  "fr-gap": {
    issue: "#264",
    light: "rgba(255, 255, 255, 255)",
    dark: "rgba(0, 0, 0, 255)",
  },
  // The warning scale's, as the other `otl-*-300` tokens take their own; v1
  // took it from the danger scale
  "otl-warning-300": {
    issue: "warning scale",
    light: "rgba(253, 224, 71, 255)",
    dark: "rgba(161, 98, 7, 255)",
  },
  // The guideline's own values. v1 defined both tokens but generated no class
  // for them, so its fixture records v1's fallbacks
  "bg-black-600": {
    issue: "unexposed token",
    light: "rgba(82, 82, 91, 255)",
    dark: "rgba(161, 161, 170, 255)",
  },
  "bg-black-950": {
    issue: "unexposed token",
    light: "rgba(9, 9, 11, 255)",
    dark: "rgba(255, 255, 255, 255)",
  },
};

// InputOTP's caret asks for tw-animate-css's animation, which v1 never had
const caretBlink = {
  animationName: "caret-blink",
  animationDuration: "1.25s",
  animationTimingFunction: "ease-out",
  animationIterationCount: "infinite",
  keyframes:
    "@keyframes caret-blink { 0%, 70%, 100% { opacity: 1; } 20%, 50% { opacity: 0; } }",
};

// ProgressBar's segment, which v1 had no component for
const progress = {
  animationName: "progress",
  animationDuration: "1.5s",
  animationTimingFunction: "linear",
  animationIterationCount: "infinite",
  keyframes:
    "@keyframes progress { 0% { transform: translateX(-100%); } 100% { transform: translateX(250%); } }",
};

// v1 put Roboto Mono first, which neither it nor this preset ever loaded
const systemMono = {
  fontFamily:
    'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
};

// The guideline's type sizes that v1 had no token for, or had at another
// line height, as [font size, line height] in px
const typeSizes = {
  "heading-3xs": [16, 24],
  "heading-4xs": [14, 20],
  "body-6xl": [60, 72],
  "body-5xl": [48, 60],
  "body-4xl": [36, 44],
  "body-3xl": [30, 38],
  "body-2xl": [24, 32],
  "body-xl": [20, 28],
  "body-2xs": [10, 12],
  // Its Rich Text Format scale
  "rich-h1": [30, 38],
  "rich-h2": [24, 32],
  "rich-h3": [20, 28],
  "rich-h4": [18, 26],
  "rich-h5": [16, 24],
  "rich-h6": [14, 20],
  "rich-p": [16, 28],
};

// The guideline's easings, which v1 had no token for
const easings = {
  easeout: "cubic-bezier(0, 0, 0.58, 1)",
  easeoutback: "cubic-bezier(0.4, 1.4, 0.2, 1)",
};

// The guideline's motion tokens, which v1 had no classes for
const motions = Object.fromEntries(
  Object.entries({ linear: "linear", ...easings }).flatMap(
    ([type, transitionTimingFunction]) =>
      Object.entries({ short: "0.2s", medium: "0.4s", long: "0.6s" }).map(
        ([name, transitionDuration]) => [
          `${type}-${name}`,
          { transitionDuration, transitionTimingFunction },
        ],
      ),
  ),
);

// The slides run at the guideline's short duration; v1's took 300ms
const slides = [
  "slide-up",
  "slide-down",
  "accordion-slide-down",
  "accordion-slide-up",
  "collapsible-slide-down",
  "collapsible-slide-up",
];

// Inter is the page's font. v1 left Tailwind's own sans stack
const inter = {
  fontFamily:
    'Inter, ui-sans-serif, system-ui, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji"',
};

const inBothThemes = (issue, values) => ({
  issue,
  light: values,
  dark: values,
});

// Each utility that departs, as tokenUtilities() writes it, such as
// `bg-fr-primary`, with its departure: a colour's is the same for every
// property measured, and the others give the value of each one that departs
const departed = new Map([
  ...Object.entries(departures).flatMap(([token, departure]) =>
    ["bg", "text", "border"].map((utility) => [
      `${utility}-${token}`,
      departure,
    ]),
  ),
  [
    "animate-caret-blink",
    { issue: "caret blink", light: caretBlink, dark: caretBlink },
  ],
  ["animate-progress", inBothThemes("#16", progress)],
  ["font-mono", { issue: "system mono", light: systemMono, dark: systemMono }],
  ["font-sans", inBothThemes("ADR-0026", inter)],
  ...Object.entries(typeSizes).map(([token, [fontSize, lineHeight]]) => [
    `text-${token}`,
    inBothThemes("ADR-0026", {
      fontSize: `${fontSize}px`,
      lineHeight: `${lineHeight}px`,
    }),
  ]),
  ...slides.map((name) => [
    `animate-${name}`,
    inBothThemes("ADR-0026", { animationDuration: "0.2s" }),
  ]),
  ...Object.entries(easings).map(([token, transitionTimingFunction]) => [
    `ease-${token}`,
    inBothThemes("ADR-0026", { transitionTimingFunction }),
  ]),
  ...Object.entries(motions).map(([token, values]) => [
    `motion-${token}`,
    inBothThemes("ADR-0026", values),
  ]),
]);

test("every token utility DESIGN.md documents resolves as it did in v1, or to its listed departure, in both themes", async () => {
  const v1 = JSON.parse(
    fs.readFileSync(new URL("fixtures/v1-tokens.json", import.meta.url)),
  );
  const utilities = tokenUtilities();
  const classes = utilities.flatMap(({ utility }) => utility.split(" "));
  const css = await compile(`@source inline("${classes.join(" ")}");`);
  const measured = await measure(css, utilities);

  // Every departure is a token DESIGN.md documents, so the list can't go stale
  const documented = new Set(utilities.map(({ utility }) => utility));
  assert.deepEqual(
    [...departed.keys()].filter((utility) => !documented.has(utility)),
    [],
  );

  const differences = [];
  for (const { utility } of utilities) {
    assert.ok(
      v1[utility],
      `${utility} is missing from the v1 fixture; recapture it`,
    );
    const departure = departed.get(utility);
    for (const theme of ["light", "dark"]) {
      for (const [prop, v1Value] of Object.entries(v1[utility][theme])) {
        const now = departure?.[theme];
        const departedValue = typeof now === "object" ? now[prop] : now;
        const [source, expected] =
          departedValue === undefined
            ? ["v1", v1Value]
            : [departure.issue, departedValue];
        const actual = measured[utility][theme][prop];
        if (!sameValue(expected, actual)) {
          differences.push(
            `${utility} (${theme}) ${prop}: ${source} ${expected}, now ${actual}`,
          );
        }
      }
    }
  }
  assert.deepEqual(differences, []);
});

test("a page's text is Inter, or the font an app's own `@theme` sets, before MYDS or after it", async () => {
  const own = '@theme { --font-sans: "App Sans", sans-serif; }';
  const [byDefault, after, before] = await Promise.all([
    compile(""),
    compile(own),
    compile("", { before: own }),
  ]);
  const page = [{ utility: "", props: ["fontFamily"] }];
  const fonts = await Promise.all(
    [byDefault, after, before].map(
      async (css) => (await measure(css, page))[""].light.fontFamily,
    ),
  );
  assert.deepEqual(fonts, [
    inter.fontFamily,
    '"App Sans", sans-serif',
    '"App Sans", sans-serif',
  ]);
});

// The utilities among `utilities` that a rule's selector names exactly, so
// bare `drop-shadow` isn't mistaken for `drop-shadow-lg`
async function generated(utilities) {
  const css = await compile(`@source inline("${utilities.join(" ")}");`);
  const selectors = new Set();
  postcss.parse(css).walkRules((rule) => {
    for (const selector of rule.selectors) selectors.add(selector);
  });
  return utilities.filter((utility) =>
    selectors.has(`.${utility.replace(/[^\w-]/g, "\\$&")}`),
  );
}

test("every semantic colour token the themes define generates a class", async () => {
  const defined = ["light", "dark"].map((theme) => {
    const tokens = new Set();
    postcss
      .parse(
        fs.readFileSync(
          new URL(`../styles/theme/${theme}.css`, import.meta.url),
        ),
      )
      .walkDecls(/^--(bg|txt|otl|fr)-/, ({ prop }) => {
        tokens.add(prop.slice(2));
      });
    return [...tokens].sort();
  });
  assert.ok(defined[0].length > 0);
  assert.deepEqual(defined[0], defined[1]);

  const utilities = defined[0].map((token) => `bg-${token}`);
  assert.deepEqual(await generated(utilities), utilities);
});

test("Tailwind's default palette generates no CSS", async () => {
  const offPalette = [
    "bg-blue-500",
    "text-red-600",
    "border-slate-200",
    "ring-emerald-400",
    "fill-black",
  ];
  assert.deepEqual(await generated(offPalette), []);
});

test("Tailwind's own shadow scales generate no CSS", async () => {
  // Every step Tailwind's theme defines, deprecated bare steps included
  const tailwindSteps = [
    "shadow-2xs",
    "shadow-xs",
    "shadow-sm",
    "shadow",
    "shadow-md",
    "shadow-lg",
    "shadow-xl",
    "shadow-2xl",
    "shadow-inner",
    "inset-shadow-2xs",
    "inset-shadow-xs",
    "inset-shadow-sm",
    "drop-shadow",
    "drop-shadow-xs",
    "drop-shadow-sm",
    "drop-shadow-md",
    "drop-shadow-lg",
    "drop-shadow-xl",
    "drop-shadow-2xl",
    "text-shadow-2xs",
    "text-shadow-xs",
    "text-shadow-sm",
    "text-shadow-md",
    "text-shadow-lg",
  ];
  assert.deepEqual(await generated(tailwindSteps), []);
});

test("the shadow utilities that take no step still generate CSS", async () => {
  const stepless = [
    "shadow-none",
    "drop-shadow-none",
    "text-shadow-none",
    "drop-shadow-primary-600",
    "text-shadow-primary-600",
    "shadow-[0_1px_2px_black]",
    "drop-shadow-[0_1px_2px_black]",
    "text-shadow-[0_1px_2px_black]",
  ];
  assert.deepEqual(await generated(stepless), stepless);
});
