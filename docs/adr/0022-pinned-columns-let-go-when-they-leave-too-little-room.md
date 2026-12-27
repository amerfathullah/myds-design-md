# Pinned columns let go when they leave too little room

DataTable kept its pinned columns pinned however wide they were together (#381). On a 390px phone, the docs' own example, Name pinned left and Action right, rendered 230px and 150px of pins in a 358px scroll wrapper. Age, Position and Status never showed, at any scroll position, and Action covered part of Name's widen button. With a 119-character name widened at 768px, the widen button was past the wrapper's edge at every scroll position, so a mouse couldn't collapse the column.

Now, when the table scrolls sideways and its pins leave the other columns less than **100px**, the right-pinned columns scroll with the table. If there's still less than 100px, the left-pinned ones do too. They pin again as soon as there's room.

- **Right before left**, because the first columns usually name the row. On the 390px phone, Name stays beside whatever is scrolled to.
- **100px** is a judgement, not a standard. In the docs' example it keeps both pins with 118px left, where Age shows whole, and lets Action go with 88px left, where Position shows half at a time.
- **Table decides**, in the one measurement that gives the pins' offsets and the scroll padding (ADR-0016), so all three agree before each paint. It now follows the wrapper's own size too, since a pinned table's width is fixed and doesn't change with the window.
- **One custom property per side**, `--table-pin-<side>-release`, set to `auto` on the scroll wrapper. A released cell takes it for its offset, its `z-index` and its edge shadow's width, so it doesn't stick, passes under a side that's still pinned, and draws no edge.
- **Focus.** A focused control in a column that has just let go can be out of view, such as the widen button the user pressed. The wrapper then scrolls sideways to it. The page doesn't scroll, as the control may be far off screen when a phone is turned.

Figures are from Chromium, on `main` (`a3d59602`) and on prototypes of this change.

## Considered Options

- **Release both sides at once**: rejected. It's simpler, but on a phone the names scroll away though there was room for them.
- **Release only when the pins are wider than the wrapper**: rejected. At 450px the pins leave 38px, and Position shows a fifth of itself at a time.
- **Put the left pins above the right ones**: rejected. The widen button would show, but the columns between the pins still wouldn't, and Action's buttons would be covered instead.
- **Cap a pinned column's width**: rejected in ADR-0016. Widening it would do nothing.
- **A prop for the limit, or for turning this off**: not added. Nobody has asked, and an author can already pass a different `pin`.

## Consequences

- Tables that worked, if poorly, change too: in a 468px wrapper, the docs' Action column no longer stays pinned.
- Until the table is measured, on the server and before hydration, every pin is still pinned.
- Cells an author makes sticky on a plain Table don't read the property, so they keep sticking however little room they leave.
