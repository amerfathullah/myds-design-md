// @vitest-environment happy-dom
//
// What ProgressBar tells assistive technology: how far along it is, or, with
// no amount to give, only that something is in progress. The style package's
// progress-bar.test.mjs checks what it draws, in Chromium.
import { createElement, createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, test } from "vitest";

import { ProgressBar, type ProgressBarProps } from "./progress-bar";

// The bar's root, from its server markup
function render(props: ProgressBarProps) {
  const page = document.createElement("div");
  page.innerHTML = renderToString(createElement(ProgressBar, props));
  return page.firstElementChild!;
}

// What the bar says of its progress; an attribute it leaves out is null
function progress(props: ProgressBarProps) {
  const bar = render(props);
  return {
    role: bar.getAttribute("role"),
    now: bar.getAttribute("aria-valuenow"),
    min: bar.getAttribute("aria-valuemin"),
    max: bar.getAttribute("aria-valuemax"),
  };
}

describe("a known amount", () => {
  test("is out of 100 by default", () => {
    expect(progress({ value: 60 })).toEqual({
      role: "progressbar",
      now: "60",
      min: "0",
      max: "100",
    });
  });

  test("is out of `max`", () => {
    expect(progress({ value: 3, max: 8 })).toMatchObject({
      now: "3",
      max: "8",
    });
  });

  test("stays between 0 and `max`", () => {
    expect(progress({ value: -5 }).now).toBe("0");
    expect(progress({ value: 9, max: 8 }).now).toBe("8");
  });
});

describe("an unknown amount", () => {
  const unknown = { role: "progressbar", now: null, min: null, max: null };

  test("is a progress bar with no value", () => {
    expect(progress({})).toEqual(unknown);
    expect(progress({ value: null })).toEqual(unknown);
  });

  // Such as 0 of 0 files, before the list has loaded
  test("is what a value out of nothing gives", () => {
    expect(progress({ value: 0, max: 0 })).toEqual(unknown);
    expect(progress({ value: 0 / 0 })).toEqual(unknown);
  });

  // A full bar would say the task is done
  test("is what a `max` that isn't a total gives", () => {
    expect(progress({ value: 5, max: -10 })).toEqual(unknown);
    expect(progress({ value: 60, max: Infinity })).toEqual(unknown);
  });
});

describe("the author's own props", () => {
  test("name the bar, and can say its value in words", () => {
    const bar = render({
      value: 3,
      max: 8,
      "aria-label": "Memuat naik dokumen",
      "aria-valuetext": "3 daripada 8 fail",
    });
    expect(bar.getAttribute("aria-label")).toBe("Memuat naik dokumen");
    expect(bar.getAttribute("aria-valuetext")).toBe("3 daripada 8 fail");
  });

  // The name says what the task is, which only the author knows (ADR-0008)
  test("are the only source of its name", () => {
    const bar = render({ value: 60 });
    expect(bar.hasAttribute("aria-label")).toBe(false);
    expect(bar.textContent).toBe("");
  });
});
