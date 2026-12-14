---
"@amerfathullah/myds-react": patch
---

DatePicker's and DateRangePicker's calendars now close when a day is picked, and focus goes back to the trigger. The popover (from `lg:`) or dialog (below it) stayed open after a pick, with focus on the picked day: Tab only cycled the calendar, Escape was the keyboard's only way out, and in the mobile dialog, which has no close button, the new date stayed behind the overlay. A single Select already closes on a pick, as the APG's date picker dialog does.

- **A pick of an enabled day closes its calendar,** by click, Enter or Space, and so does a re-pick of the day the value already holds. Radix returns focus to that calendar's trigger, whose name then holds the new date, e.g. "Date 20 May 2026" or "Travel To: 30 May 2026".
- **Everything else leaves it open, as before:** month and year picks, the caption's month and year toggles, previous and next, a press on a disabled day, and keys that only move focus. Escape, a click outside and a tap on the overlay still close it as before.
- **DateRangePicker's From and To calendars each close on their own pick.** At most one of its calendars is open at a time: with the From popover open, one click on the To trigger opens To, with focus inside it.
- **`onValueChange` is called exactly as before,** once per pick with the same value. An `onDayClick` passed to a picker still runs, before the calendar closes.

No prop, role or name changes, and nothing changes at rest or while a calendar is open. If your tests pick a day and then read the open calendar, reopen it first.
