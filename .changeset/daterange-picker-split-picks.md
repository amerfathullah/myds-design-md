---
"@amerfathullah/myds-react": patch
---

DateRangePicker's From calendar now changes only the start date, and its To calendar only the end date (#292). The To calendar used to store react-day-picker's one-calendar range as it was. Picking the To date it already showed made a one-day range (12–28 May became 28–28 May). A To pick in an empty picker filled in From too. With only an end date set, a To pick wiped the value and called `onValueChange(undefined)`, and a From pick threw a `TypeError` and changed nothing.

- **A pick changes only its own end.** The other end keeps its Date, or stays unset, in the popover and the dialog, by click or keyboard, in the day, month and year views.
- **Picking the day an end already holds keeps the value,** its time of day included. `onValueChange` is still called once, with the unchanged range.
- **`onValueChange` always gets a `DateRange` with both keys,** e.g. `{ from, to: undefined }`, never `undefined` or `{ from }`.
- **`excludeDisabled` works the same in both calendars.** A pick whose range would hold a disabled day keeps the picked day and clears the other end. That applies to month and year view picks too. Re-picking an end of a value that already holds a disabled day keeps it. The prop is now documented, and Storybook no longer says it defaults to `true`.
- **react-day-picker's `min`, `max` and `resetOnSelect` no longer reach the calendars** when spread onto the picker untyped. They changed only To picks, by moving `from`.

Trigger names and the calendars' look are unchanged.
