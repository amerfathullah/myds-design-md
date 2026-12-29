---
"@amerfathullah/myds-react": minor
"@govtechmy/myds-docs": patch
"@govtechmy/myds-storybook": patch
---

Add `Multistep`, which shows the steps of a form or flow and how far through them the person is. Import it from `@amerfathullah/myds-react/multistep`.

- **`current`** is the number of the step the person is on, from 1. The steps before it are completed. Your app keeps the step and has the buttons that go on.
- **On small screens**, below 768px, it shows "Step 2 of 4" and the current step's title over a bar for each step.
- **Going back:** a title with an `href`, or a link or button through `asChild`, goes back to its step once the person is past it.
- **`invalid`** on `MultistepItem` marks a step that needs correcting.
