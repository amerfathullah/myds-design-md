---
"@govtechmy/myds-storybook": patch
---

Move Storybook to 11, and test the stories with `@storybook/addon-vitest` instead of `@storybook/test-runner`, which accepts only Storybook 10. Each story's test still fails on an accessibility violation, and stories tagged `skip` still aren't tested.
