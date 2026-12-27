// React 18's server renderer warns of every layout effect it meets. The
// components, and Radix, use a plain effect where there's no `window`, so a
// real server logs nothing. But a test that renders server HTML in a browser,
// or in happy-dom, has a `window`, so there React 18 warns. React 19 never
// does.
const warning = /^Warning: useLayoutEffect does nothing on the server/;

/**
 * Runs `render`, which renders server HTML, and returns what it does. Where
 * there's a `window`, that one warning isn't logged. Everything else is, so a
 * test that nothing is logged still fails on it.
 */
export function withoutServerWarning(render) {
  if (typeof window === "undefined") return render();
  const { error } = console;
  console.error = (...message) => {
    if (!warning.test(String(message[0]))) error.apply(console, message);
  };
  try {
    return render();
  } finally {
    console.error = error;
  }
}
