/**
 * Dog-detail URL prefixes that all map to the same dog ID.
 * Used in both the worker (stats recording) and the admin stats page
 * (view-count aggregation) to extract the dog ID from a stored page key.
 *
 * Legacy aliases (/animali/, /cani/) are kept for backward-compatibility with
 * existing KV stats keys. Target sunset: when no stats data older than the
 * redirect date remains in KV (expected: mid-2026).
 */
export const DOG_PAGE_PREFIXES: { prefix: string; idStart: number }[] = [
  { prefix: "/adotta/",  idStart: 8 },  // canonical
  { prefix: "/animali/", idStart: 9 },  // legacy alias
  { prefix: "/cani/",    idStart: 6 },  // legacy alias
];

/**
 * Extracts a dog UUID from a stored page key if the key matches any known
 * dog-detail URL pattern. Returns `null` for non-dog-detail pages.
 *
 * @example
 * dogIdFromPageKey("/adotta/buddy") // "buddy"
 * dogIdFromPageKey("/")             // null
 */
export function dogIdFromPageKey(page: string): string | null {
  for (const { prefix, idStart } of DOG_PAGE_PREFIXES) {
    if (page.startsWith(prefix)) return page.slice(idStart);
  }
  return null;
}
