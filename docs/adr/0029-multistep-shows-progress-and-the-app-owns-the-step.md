# Multistep shows progress, and the app owns the step

The guideline has no page for a multistep form, and #18 left its design to the maintainer. Multistep only shows progress. The app keeps the current step and passes it as `current`, shows that step's fields, and has the buttons that go on. People can go back to a step they're past, by a link or a button the author puts in its title, but never forward: the current step and those after it are plain text, whatever `href` they're given. Below `md:`, the row of steps becomes "Step 2 of 4" and the current step's title, over a bar for each step.

## Considered Options

- **A controller too**, that keeps the step, shows its content and has the next and back buttons: rejected. It would have to settle validation, focus and the page's address for every form, and most apps already have a router or a form library that does.
- **Display only, with no way back**: rejected. Apps would build their own links beside it.
- **A vertical list on small screens**: rejected. It would push the form down the page.
- **A function for `progressLabel`**, as Pagination's `pageLabel` is: rejected. A server component can't pass a function, and a form's steps are often rendered on the server. The author knows the step, so a string is enough.

## Consequences

- Each step's state comes from its place and `current`, so a person who goes back sees the steps after it as not yet done, even those they've filled in.
- Multistep counts its own children, those in fragments too. A component that renders several MultistepItems counts as one step.
- "Completed" and "Error" are hidden texts with English defaults (ADR-0008), which `completedLabel` and `invalidLabel` replace. ADR-0013 rejected those for a Variant's icon, because the author's title already says which Variant it is. A step's title says nothing of its state, and the author doesn't choose it, so nothing else would tell a screen reader.
- Skipped steps and custom icons were left out. An author can say a step is optional in its MultistepDescription.
