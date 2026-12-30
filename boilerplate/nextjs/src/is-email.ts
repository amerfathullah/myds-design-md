/** Whether it looks like `name@example.com`. It may still not exist. */
export function isEmail(value: string) {
  return /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(value);
}
