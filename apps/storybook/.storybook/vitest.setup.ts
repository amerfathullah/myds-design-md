// Makes the page Vitest renders a story in behave as Storybook's own does.

// Storybook shows a story on a body with this class. The rules that paint a
// story's background and that turn off transitions (global.css) select it, and
// without them axe measures a dark story's contrast on a white page.
document.body.classList.add("sb-show-main");

// Storybook's <base target="_parent"> opens a story's links in the frame's
// parent. Here that's the page that runs the tests, so pressing a link, as
// the landing page's stories do, would end the run.
document.querySelector("base")?.removeAttribute("target");
