"use client";

import { MoonIcon, SunIcon } from "@amerfathullah/myds-react/icon";
import { ThemeSwitch } from "@amerfathullah/myds-react/theme-switch";
import type { Dictionary } from "@/dictionaries";

/** Switches between light and dark. The browser remembers the choice. */
export function SiteThemeSwitch({ names }: { names: Dictionary["theme"] }) {
  return (
    <ThemeSwitch
      themes={[
        { value: "light", label: names.light, icon: <SunIcon /> },
        { value: "dark", label: names.dark, icon: <MoonIcon /> },
      ]}
    />
  );
}
