/**
 * The address in ?returnTo=, if it's a page on this site, or "" if it isn't. Anyone can put anything
 * in a link, so an address on another site (https://…, //…, /\…) is never followed.
 */
export function safeReturnTo(raw: string | null | undefined): string {
  if (!raw || raw[0] !== "/" || /[\\\u0000-\u001f]/.test(raw)) return "";
  const here = "https://tme.invalid";
  try {
    const u = new URL(raw, here);
    const path = u.pathname + u.search + u.hash;
    // "/.//example.com" resolves to "//example.com", which a browser reads as another site.
    return u.origin === here && !path.startsWith("//") ? path : "";
  } catch {
    return "";
  }
}
