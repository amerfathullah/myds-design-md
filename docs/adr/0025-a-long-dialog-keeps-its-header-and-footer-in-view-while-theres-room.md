# A long dialog keeps its header and footer in view, while there's room

The design guideline's Alert dialog page calls a dialog's header "the sticky top section for long, scrollable modals" and its footer "the sticky bottom section". The library never did this. Since #567 a dialog taller than the screen scrolls as a whole, so its title, actions and close cross scrolled away (#569).

Now a DialogHeader and a DialogFooter that are DialogBody's own children stick to its top and bottom while it scrolls, and the close cross stays in its corner with the header. No prop turns this on or off.

- **Short screens.** When the stuck parts leave the content less than **100px**, the footer scrolls with it. If there's still less, the header and the cross do too. It's the rule and the number of ADR-0022's pinned columns. At 320×256 (400% zoom), a header and a footer with three actions need more than the dialog has. The header alone leaves about 150px.
- **The footer before the header**, because its actions stack on a small screen, so it's the taller, and because the title says what the dialog is and the cross closes it.
- **The dialog is still what scrolls.** So DialogContent clips nothing, focus rings at its edges included. DialogBody pads its scroll box by each stuck part's measured height plus 4px, as Table does (ADR-0016), so focus stops clear of them (WCAG 2.2 SC 2.4.11).
- **Controls inside a stuck part cancel that padding** with a negative scroll margin. Without it, Tab to the close cross scrolled the content to its top, though the cross was in view.
- **The close cross stays last in the DOM and in the Tab order.** While the header sticks, it's a sticky item, first in the column by `order`, and its margins cancel its height.
- **A line, only while content passes under a part.** `border` is off by default, and without a line the content looks cut. It takes no room, so nothing moves. With `border` on, the border is the line.
- **AlertDialog scrolls as a whole**, as before. The guideline draws a header on form dialogs only, and ADR-0017 sends forms to Dialog.

Figures are from Chromium, on this change and on a prototype of it.

## Considered Options

- **Change the guideline instead**: rejected. The actions of a long form are worth keeping in view, and each obstacle has a way round.
- **An opt-in prop**: rejected. The default would still differ from the guideline, and a dialog that fits doesn't change. `className="static"` opts a part out.
- **DialogContent scrolls, between a fixed header and footer**: rejected. It would clip focus rings at its top and bottom, and not every dialog has a DialogContent.
- **Let go by a media query on the screen's height**: rejected. How much room is left depends on how the title wraps and how many actions stack.
- **Stick inside a wrapper too**, such as a `<form>` around the whole dialog: not done. A part sticks only within its parent, and AlertDialog's own wrapper is one. The docs show a form inside DialogContent with a submit button that names it.

## Consequences

- When a long dialog's first control is in its footer, it's now in view at open, so it takes focus. Before, the dialog itself did. One that's behind the footer counts as out of view, and the dialog takes focus.
- When something other than a scroll hides the control that has focus, or its ring, the dialog scrolls to it: a part lets go, the window gets shorter, the footer grows or content above the control does. One the user had scrolled away from stays where it is.
- While it sticks, a part takes DialogBody's `background-color`, unless its author gives it one. In a dialog that fits, it has no fill, position or layer of its own, as before. A see-through one, or an image, lets the content show through, so its author has to give the parts a fill.
- An author's `max-h-*` and `overflow-*` on DialogBody still win. With `overflow-visible` nothing sticks.
- The date pickers' calendar dialog doesn't change: it has no DialogHeader or DialogFooter.
