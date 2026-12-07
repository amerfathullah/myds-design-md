---
"@amerfathullah/myds-react": minor
"@amerfathullah/myds-style": patch
"@govtechmy/myds-docs": patch
---

Button and the other controls you don't type into now show their focus ring on keyboard focus only, so a mouse click or a tap on one shows no ring. A primary or danger Button kept its 3px ring and `fr-gap` band after a click, until focus moved on, which looked like a stuck state.

- **Which controls.** Button, and everything that renders it or reuses its classes, such as Pagination, the DatePicker and DateRangePicker triggers and the Calendar's buttons and days; Checkbox, DataTable's included; the Switch's track; TabsTrigger; SelectTrigger; the Masthead's trigger; and the CookieBanner's close cross. Each now draws its ring, its `fr-gap` band where it has one, and its forced-colours outline behind `focus-visible:`, or `peer-focus-visible:` on the Switch.
- **Script focus.** Focus a component moves with `focus()`, such as a Dialog focusing its first control as it opens, rings unless the last focus came from the mouse: a Dialog opened by a click focuses its close cross with no ring, and one opened by Enter rings it.
- **Tabs.** A click on a TabsTrigger focuses it without the ring, where Radix's own focus on press drew it. The arrow keys after a click ring the next trigger. An `onMouseDown` you pass is still called once per press, and one that calls `preventDefault()` still keeps focus where it was.
- **Unchanged.** Controls you type into, such as Input, TextArea, DateField, TimeField, SearchBar and Input OTP, still ring on any focus, as browsers show their own focus indicator there. The SkipLink still shows its ring whenever it shows, including after a CookieBanner closed by a click moves focus to it. Keyboard focus looks the same as before on every control.

**If you set focus styles on these yourself:** put them behind `focus-visible:`, or `peer-focus-visible:` on ToggleThumb. A `focus:` class no longer overrides the component's ring, because `clx` doesn't merge `focus:` with `focus-visible:` and Tailwind emits `focus-visible:` rules after `focus:` ones:

```diff
- <Button className="focus:ring-0" />
+ <Button className="focus-visible:ring-0" />
```

`full.css` in `@amerfathullah/myds-style` carries the new classes. The docs (EN/MS) say a mouse click or a tap doesn't show the focus ring on Button, Pagination, Radio, Switch and Tabs, and the Toggle docs advise `peer-focus-visible:`.
