/**
 * Dog-detail URL prefixes that all map to the same dog ID.
 * Used in both the worker (stats recording) and the admin stats page
 * (view-count aggregation) to extract the dog ID from a stored page key.
 */
export const DOG_PAGE_PREFIXES: { prefix: string; idStart: number }[] = [
  { prefix: "/adotta/",  idStart: 8 },
  { prefix: "/animali/", idStart: 9 },
  { prefix: "/cani/",    idStart: 6 },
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
