# Focus moves to the place of content that goes with it

When a component removes, hides or disables the element that has focus, the browser gives focus to the document, and `document.activeElement` becomes `<body>`. Nothing then shows focus, a screen reader may lose its place, and in a Radix dialog Shift+Tab stops working until the next Tab. Callout's `dismissible` cross and CalloutClose did this (#310): dismissing a callout unmounted the focused button with it. The accessibility guide says "Focus must be appropriately managed when content changes", and the APG ("Developing a Keyboard Interface", persistence of focus) asks for an active element that isn't `<body>`, naming "the list item following the deleted item" when there is no trigger to return to. So, library-wide, when a component removes, hides or disables the element that has focus, focus goes to:

1. what opened that content, if anything did, as Dialog does;
2. else the first element Tab reaches after the content's place in document order, then the last one before it;
3. counting only the elements of the enclosing dialog (`role="dialog"` or `role="alertdialog"`, which includes a Radix Popover's content), if the content is in one;
4. else the dialog element itself;
5. else it stays on `<body>`, because nothing on the page can take it.

Focus moves without scrolling (`focus({ preventScroll: true })`), whatever input caused the change: a key, a click or a tap. If something else has taken focus by then, such as an `onDismiss` that focuses an element, focus stays where it was put. The helpers live in an internal util (`packages/react/src/utils/focus.ts`), not re-exported from the public `utils` entry.

## Instances

- **CookieBanner** (ADR-0009) was the first, and follows the rule in part: closing it with focus inside returns focus to the control that reopened it, else to the first focusable element after it, else `<body>`. It doesn't fall back to the last element before it, and it never sits in a dialog. It shares the helpers, and its behaviour is unchanged.
- **Callout** (#310): the cross and a CalloutClose remember the callout's place, as a live `Range` collapsed before its root, before it goes. Once it has gone, focus moves there by the rule above. A live range follows the page's changes, so when `onDismiss` swaps the callout for other content, such as the docs' "Show Callout" button, focus goes to what is then in its place. It works too when `onDismiss` unmounts the whole Callout. A dismissal with focus outside the callout, or a parent removing it some other way, doesn't move focus.
- **Dialog and AlertDialog** (#371): closing one returns focus to what opened it, which is what had focus as it opened: the DialogTrigger pressed, which takes focus on a press if the browser doesn't give it, as Safari doesn't, or the control that set `open`. Radix keeps one trigger ref per dialog, so it returned focus to whichever DialogTrigger mounted last, and to `<body>` with none. Dialog and DialogBody record the opener before the content mounts, so an `autoFocus` inside can't hide it.
  - **From a menu's item,** the button that opened the menu stands for the item, which goes with the menu.
  - **An opener that has gone, or can't take focus,** by the time the dialog closes leaves its place: focus moves there by the rule above. If the opener's own dialog closes at the same time, that dialog moves focus.
  - **An opener whose own dialog or popover has gone** (#537), as when one step of a flow opens the next, leaves focus to what opened that one, and so on outwards. So the last step returns focus to the control that started the flow, however many steps or "Back" presses there were. DialogBody keeps its opener on its content element, under a `Symbol.for` key, so that a dialog from another copy of the library finds it. A popover isn't ours to record, so its trigger is found by `aria-controls`, which Radix sets while it's open. Dialog looks for the opener as it renders with `open` newly set, because by its effects React has removed a first step that goes in the same update.
  - **Focus that is already elsewhere stays,** as after a press on a control outside a `modal={false}` dialog, or an `onCloseAutoFocus` that moved it.
- **Pill** (#498): `onDismiss` belongs to the author, who removes the pill. When the pill goes after a press on its remove button, at once or later, and the button still has focus, focus moves to the pill's place by the rule above.
- **DataTable's "Clear selection"** (#498) hides itself. Its `transition` delays that, so it moves focus to the next control as it's pressed, and doesn't wait for the browser to drop focus.
- **Multistep** (#18): a press on the link or button back to a step makes that step the current one, and its title plain text. Once it has changed, if it still had focus, focus moves to its place by the rule above.

### Exceptions

- **SearchBarClearButton** (#498) moves focus to its bar's input, whether or not the author then removes the button. A browser's own search field keeps focus in the input when its clear control is pressed, and a user who clears a query usually types another. By the rule, focus would go to the Search button, or out of the bar.
- **PaginationPrevious and PaginationNext** (#498) keep focus at their end of the range. While they have it, they're `aria-disabled` instead of `disabled`, look the same, and do nothing on a press; once they lose it, they're `disabled`. By the rule, focus would go to the opposite button in the `simple` and `full` types, where one more Enter goes back a page, or leave the pagination from the last page.
- **The calendars' previous and next buttons** (#469), in DatePicker and DateRangePicker, keep focus at `minYear` and `maxYear` in the same way, and share the code. By the rule, focus would go from previous to next, where one more Enter goes back to the month or year just left.

## Considered Options

- **Keyboard only**, moving focus only when the pressed control matches `:focus-visible`: rejected. CookieBanner and Dialog move focus whatever the input, and since #265 Button draws its ring on `focus-visible:` only, so after a click the next control takes focus without a ring.
- **A `returnFocusRef` prop**: rejected. Without it nothing changes, so every author would have to know to set it.
- **Docs only**, telling authors to move focus in `onDismiss`: rejected. Every author would have to write it, and the docs' own example didn't.
- **Leave it to the browser**: rejected. Chromium keeps a "sequential focus navigation starting point" for the next Tab, but `document.activeElement` stays `<body>`, nothing shows focus, and other browsers weren't measured.

## Consequences

- After a click on a callout's cross, the next control has focus without a ring; after Tab then Enter, it has the ring. In an open Dialog, Shift+Tab after a dismissal moves backwards at once.
- A popover that holds only the callout takes focus itself after the dismissal. Its element draws no focus indicator and keeps Tab until Escape closes it.
- The selector doesn't reach a contenteditable region or a scroll box that Tab reaches without a `tabindex`; focus skips them.
- When the dialog around the content goes too, focus is left to that dialog, which returns it to what opened it.
- `Dialog` is now a component around Radix's Root, with the same props, and a new shared context, `DialogContext`, carries the opener it found to DialogBody. The opener's shape is read by other copies of the library too, so a change to it needs a new key.
- An internal util, `kept-disabled.ts`, repeats each Button variant's `disabled:` look for `aria-disabled`. A Chromium test compares the two, so a change to one without the other fails.
- Navbar keeps its own tabbable check for its menu.
- Callout's change ships as a patch release of `@amerfathullah/myds-react`: no props or types change.
