/**
 * Test stand-in for `next/root-params`. The real module is a placeholder the
 * Next compiler replaces, and it throws as soon as it is imported. Like
 * `headers()` before it, the getter only works inside a Next render, so it
 * throws when called; tests that render pages mock `@/lib/get-locale`.
 */
export async function domain(): Promise<string> {
  throw new Error(
    "`domain` from next/root-params was called outside a Next render. Mock @/lib/get-locale in this test."
  );
}
