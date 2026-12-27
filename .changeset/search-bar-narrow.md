---
"@amerfathullah/myds-react": patch
---

A narrow SearchBar keeps its buttons inside it (#564). Its input never got narrower than a browser's default text input, about 220px to 250px. So on a small phone, or in a 1280px window at 400% zoom, SearchBarSearchButton was pushed out past the bar's edge, and could make the page scroll sideways. Now the input shrinks. A bar that already had room looks the same, and a `min-w-*` class you pass SearchBarInput wins.
