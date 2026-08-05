/**
 * Dog-detail URL prefixes that all map to the same dog ID.
 * Used by dogIdFromPageKey to normalise page keys stored in KV stats.
 *
 * Legacy aliases (/animali/, /cani/) are kept for backward-compatibility with
 * existing KV stats keys. Target sunset: when no stats data older than the
 * redirect date remains in KV (expected: mid-2026).
 */
const DOG_PAGE_PREFIXES: { prefix: string; idStart: number }[] = [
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

/**
 * The app's known static (non-dog-detail) public page paths, mirroring the
 * public <Route> definitions in src/react-app/App.tsx. Shared by the SPA's
 * page-view tracking and the worker's pageview validation so both agree on the
 * allow-list — any page key that is neither a dog detail nor a member of this
 * set is rejected, bounding the cardinality of analytics keys.
 */
export const STATIC_PAGE_PATHS = [
  "/",
  "/adotta",
  "/contatti",
  "/privacy",
  "/cookie",
] as const;

/** Set view of {@link STATIC_PAGE_PATHS} for O(1) membership checks. */
export const STATIC_PAGE_PATH_SET: ReadonlySet<string> = new Set(STATIC_PAGE_PATHS);
