import type { Animal, Banner, Role } from "../../shared/types";

/**
 * All KV key patterns used by the shelter application.
 *
 * - `DOGS_LIST` — the aggregated array of every dog profile.
 * - `DOG` — individual dog entry, keyed by UUID.
 * - `STATS_VIEWS` — page-view counters per day, keyed by ISO date (`YYYY-MM-DD`).
 * - `STATS_CONTACTS` — WhatsApp/contact-click counter per dog, keyed by dog UUID.
 * - `STATS_UNIQ` — unique visitor set per day, keyed by ISO date (`YYYY-MM-DD`).
 */
export const KV_KEYS = {
  DOGS_LIST: "dogs",
  DOG: (id: string) => `dog:${id}`,
  STATS_VIEWS: (date: string) => `stats:views:${date}`,
  STATS_CONTACTS: (dogId: string) => `stats:contacts:${dogId}`,
  STATS_UNIQ: (date: string) => `stats:uniq:${date}`,
  BANNER: "banner:current",
  LOGIN_ATTEMPTS: (ip: string) => `auth:login-attempts:${ip}`,
  PAGE_LOADS: (ip: string) => `ratelimit:pageview:${ip}`,
} as const;

// ---------------------------------------------------------------------------
// Animal CRUD
// ---------------------------------------------------------------------------

/**
 * Returns all animal profiles stored in KV, in insertion order.
 *
 * @param kv - The `KV` namespace binding from the Workers runtime (`c.env.KV`).
 * @returns Resolves with the full array of animals, or an empty array if none are stored yet.
 */
export async function getAllAnimals(kv: KVNamespace): Promise<Animal[]> {
  const raw = await kv.get(KV_KEYS.DOGS_LIST);
  if (raw === null) return [];
  const list = JSON.parse(raw) as Animal[];
  return list.map((d) => ({ ...d, animal: d.animal ?? ("cane" as const) }));
}

/** @deprecated Use getAllAnimals */
export const getAllDogs = getAllAnimals;

/**
 * Returns a single animal by its slug id, or `null` if not found.
 *
 * @param kv - The `KV` namespace binding from the Workers runtime.
 * @param id - The animal's slug id.
 */
export async function getAnimalById(
  kv: KVNamespace,
  id: string
): Promise<Animal | null> {
  const raw = await kv.get(KV_KEYS.DOG(id));
  if (raw === null) return null;
  const d = JSON.parse(raw) as Animal;
  return { ...d, animal: d.animal ?? ("cane" as const) };
}

/** @deprecated Use getAnimalById */
export const getDogById = getAnimalById;

/** Reads the aggregated list, applies `updater`, and writes it back. */
async function patchList(kv: KVNamespace, updater: (list: Animal[]) => Animal[]): Promise<void> {
  const list = await getAllAnimals(kv);
  await kv.put(KV_KEYS.DOGS_LIST, JSON.stringify(updater(list)));
}

/**
 * Persists an animal to KV, writing both the individual entry and the aggregated list.
 *
 * @param kv - The `KV` namespace binding from the Workers runtime.
 * @param animal - The `Animal` object to persist. `id` must already be set.
 */
export async function saveAnimal(kv: KVNamespace, animal: Animal): Promise<void> {
  await kv.put(KV_KEYS.DOG(animal.id), JSON.stringify(animal));
  await patchList(kv, (list) => {
    const idx = list.findIndex((d) => d.id === animal.id);
    if (idx === -1) return [...list, animal];
    const next = [...list];
    next[idx] = animal;
    return next;
  });
}

/** @deprecated Use saveAnimal */
export const saveDog = saveAnimal;

/**
 * Removes an animal from KV, deleting its individual entry and removing it from
 * the aggregated list. Idempotent: calling this for a non-existent `id` is a no-op.
 *
 * @param kv - The `KV` namespace binding from the Workers runtime.
 * @param id - The slug id of the animal to delete.
 */
export async function deleteAnimal(kv: KVNamespace, id: string): Promise<void> {
  await kv.delete(KV_KEYS.DOG(id));
  await patchList(kv, (list) => list.filter((d) => d.id !== id));
}

/** @deprecated Use deleteAnimal */
export const deleteDog = deleteAnimal;

// ---------------------------------------------------------------------------
// Banner
// ---------------------------------------------------------------------------

/**
 * Returns the current homepage banner, or `null` if none is configured.
 *
 * @param kv - The `KV` namespace binding from the Workers runtime.
 */
export async function getBanner(kv: KVNamespace): Promise<Banner | null> {
  const raw = await kv.get(KV_KEYS.BANNER);
  if (raw === null) return null;
  return JSON.parse(raw) as Banner;
}

/**
 * Persists the homepage banner, replacing any existing entry.
 *
 * @param kv - The `KV` namespace binding from the Workers runtime.
 * @param banner - The `Banner` object to persist.
 */
export async function saveBanner(kv: KVNamespace, banner: Banner): Promise<void> {
  await kv.put(KV_KEYS.BANNER, JSON.stringify(banner));
}

// ---------------------------------------------------------------------------
// Analytics
// ---------------------------------------------------------------------------

/**
 * Increments the page-view counter for a given page on a given date.
 *
 * View counts are stored as a `Record<pageName, count>` JSON object at key
 * `stats:views:YYYY-MM-DD`. The counter for `page` is incremented by 1,
 * starting from 0 if no prior value exists.
 *
 * @param kv - The `KV` namespace binding from the Workers runtime.
 * @param page - Identifier for the viewed page (e.g. `"home"`, `"dog:abc123"`).
 * @param date - Date of the view in `YYYY-MM-DD` format.
 */
export async function incrementPageView(
  kv: KVNamespace,
  page: string,
  date: string
): Promise<void> {
  const key = KV_KEYS.STATS_VIEWS(date);
  const raw = await kv.get(key);
  const counts: Record<string, number> = raw ? (JSON.parse(raw) as Record<string, number>) : {};
  counts[page] = (counts[page] ?? 0) + 1;
  await kv.put(key, JSON.stringify(counts));
}

/** Sentinel `dogId` used for the non-dog-specific "general" contact counter. */
export const GENERAL_CONTACT_TARGET = "general";

/**
 * Reports whether `dogId` is a legitimate target for a contact-click counter.
 *
 * Accepts the literal {@link GENERAL_CONTACT_TARGET} sentinel (used by the
 * contact page) or any id that resolves to a real animal. Rejecting everything
 * else stops an unauthenticated caller from creating unbounded
 * `stats:contacts:{dogId}` KV keys or poisoning the per-dog counts.
 *
 * @param kv - The `KV` namespace binding from the Workers runtime.
 * @param dogId - The candidate contact target id to validate.
 * @returns `true` if the id is the general sentinel or an existing animal.
 */
export async function isValidContactTarget(kv: KVNamespace, dogId: string): Promise<boolean> {
  if (dogId === GENERAL_CONTACT_TARGET) return true;
  return (await getAnimalById(kv, dogId)) !== null;
}

/**
 * Increments the WhatsApp/contact-click counter for a given dog.
 *
 * The count is stored as a decimal integer string at key
 * `stats:contacts:{dogId}`.
 *
 * @param kv - The `KV` namespace binding from the Workers runtime.
 * @param dogId - UUID of the dog whose contact counter should be incremented.
 */
export async function incrementContact(
  kv: KVNamespace,
  dogId: string
): Promise<void> {
  const key = KV_KEYS.STATS_CONTACTS(dogId);
  const raw = await kv.get(key);
  const count = raw !== null ? parseInt(raw, 10) : 0;
  await kv.put(key, String(count + 1));
}

/**
 * Returns daily page-view counts for every date in the inclusive range
 * `[from, to]`.
 *
 * Dates with no stored data are omitted from the result to keep the payload
 * small. Date iteration uses UTC arithmetic to avoid DST edge cases.
 *
 * @param kv - The `KV` namespace binding from the Workers runtime.
 * @param from - Start of the range, inclusive, in `YYYY-MM-DD` format.
 * @param to - End of the range, inclusive, in `YYYY-MM-DD` format.
 * @returns An object keyed by date string, each value being a
 *   `Record<pageName, viewCount>` for that day.
 *
 * @example
 * const views = await getViewsForDateRange(kv, "2025-01-01", "2025-01-07");
 * // { "2025-01-03": { home: 42, "dog:abc": 7 }, ... }
 */
export async function getViewsForDateRange(
  kv: KVNamespace,
  from: string,
  to: string
): Promise<Record<string, Record<string, number>>> {
  const result: Record<string, Record<string, number>> = {};

  const current = new Date(from);
  const end = new Date(to);

  while (current <= end) {
    const dateStr = current.toISOString().slice(0, 10);
    const raw = await kv.get(KV_KEYS.STATS_VIEWS(dateStr));
    if (raw !== null) {
      result[dateStr] = JSON.parse(raw) as Record<string, number>;
    }
    current.setUTCDate(current.getUTCDate() + 1);
  }

  return result;
}

/**
 * Returns the total number of contact-link clicks recorded for a dog.
 *
 * @param kv - The `KV` namespace binding from the Workers runtime.
 * @param dogId - UUID of the dog.
 * @returns Resolves with the click count, or `0` if no contacts have been
 *   recorded yet.
 */
export async function getContactCount(
  kv: KVNamespace,
  dogId: string
): Promise<number> {
  const raw = await kv.get(KV_KEYS.STATS_CONTACTS(dogId));
  if (raw === null) return 0;
  return parseInt(raw, 10);
}

/**
 * Records a visitor ID for the given date. Returns `true` if this was a new
 * visitor (first time this ID is seen today), `false` if already recorded.
 *
 * Unique visitors are stored as a JSON object `{ [visitorId]: 1 }` at key
 * `stats:uniq:YYYY-MM-DD`.
 */
export async function recordUniqueVisitor(
  kv: KVNamespace,
  visitorId: string,
  date: string
): Promise<boolean> {
  const key = KV_KEYS.STATS_UNIQ(date);
  const raw = await kv.get(key);
  const set: Record<string, 1> = raw ? (JSON.parse(raw) as Record<string, 1>) : {};
  if (set[visitorId]) return false;
  set[visitorId] = 1;
  await kv.put(key, JSON.stringify(set));
  return true;
}

/**
 * Returns daily unique visitor counts for every date in the inclusive range
 * `[from, to]`. Dates with no data are omitted.
 */
export async function getUniqueVisitorCountsForDateRange(
  kv: KVNamespace,
  from: string,
  to: string
): Promise<Record<string, number>> {
  const result: Record<string, number> = {};

  const current = new Date(from);
  const end = new Date(to);

  while (current <= end) {
    const dateStr = current.toISOString().slice(0, 10);
    const raw = await kv.get(KV_KEYS.STATS_UNIQ(dateStr));
    if (raw !== null) {
      result[dateStr] = Object.keys(JSON.parse(raw) as Record<string, 1>).length;
    }
    current.setUTCDate(current.getUTCDate() + 1);
  }

  return result;
}

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------

export interface UserRecord {
  username: string;
  passwordHash: string;
  salt: string;
  role: Role;
}

export interface SessionRecord {
  username: string;
  expiresAt: number;
  role: Role;
}

export async function getUserByUsername(kv: KVNamespace, username: string): Promise<UserRecord | null> {
  const raw = await kv.get(`auth:user:${username}`);
  if (!raw) return null;
  const user = JSON.parse(raw) as UserRecord;
  // Migration: records written before the role field was added default to
  // "admin" for the bootstrapped "admin" account, "user" for everyone else.
  return { ...user, role: user.role ?? (username === "admin" ? "admin" : "user") };
}

export async function saveAuthUser(kv: KVNamespace, user: UserRecord): Promise<void> {
  await kv.put(`auth:user:${user.username}`, JSON.stringify(user));
  const list = await listUsernames(kv);
  if (!list.includes(user.username)) {
    list.push(user.username);
    await kv.put("auth:users", JSON.stringify(list));
  }
}

export async function deleteAuthUser(kv: KVNamespace, username: string): Promise<void> {
  await kv.delete(`auth:user:${username}`);
  const list = await listUsernames(kv);
  await kv.put("auth:users", JSON.stringify(list.filter((u) => u !== username)));
}

export async function listUsernames(kv: KVNamespace): Promise<string[]> {
  const raw = await kv.get("auth:users");
  return raw ? (JSON.parse(raw) as string[]) : [];
}

export async function getSession(kv: KVNamespace, token: string): Promise<SessionRecord | null> {
  const raw = await kv.get(`auth:session:${token}`);
  if (!raw) return null;
  const session = JSON.parse(raw) as SessionRecord;
  // Migration: sessions written before the role field was added.
  return { ...session, role: session.role ?? (session.username === "admin" ? "admin" : "user") };
}

export async function saveSession(kv: KVNamespace, token: string, session: SessionRecord, ttl: number): Promise<void> {
  await kv.put(`auth:session:${token}`, JSON.stringify(session), { expirationTtl: ttl });
}

export async function deleteSession(kv: KVNamespace, token: string): Promise<void> {
  await kv.delete(`auth:session:${token}`);
}

// ---------------------------------------------------------------------------
// Rate limiting (per-IP fixed window)
// ---------------------------------------------------------------------------

interface RateLimitRecord {
  /** Requests recorded so far in the current window. */
  count: number;
  /** Epoch-ms timestamp at which the window ends and the counter resets. */
  resetAt: number;
}

export interface RateLimitResult {
  /** `false` once the bucket has used up all its requests for the window. */
  allowed: boolean;
  /** Seconds until the window resets and the bucket may try again. */
  retryAfterSeconds: number;
}

/**
 * Records one request against `bucketKey` and reports whether it is allowed.
 *
 * Implements a fixed-window counter: the first request opens a window of
 * `windowSeconds` seconds during which up to `maxAttempts` requests are
 * permitted. Once the limit is reached the bucket is blocked until the window
 * expires — the KV entry carries an `expirationTtl`, so it cleans itself up and
 * a blocked request never extends the window.
 *
 * Counting uses KV, which is eventually consistent; under a fast burst against a
 * single bucket the effective limit may end up slightly higher than configured.
 * That is an acceptable trade-off for the mitigations this app relies on.
 *
 * @param kv - The `KV` namespace binding from the Workers runtime.
 * @param bucketKey - The KV key identifying the rate-limit bucket.
 * @param maxAttempts - Requests permitted per window before blocking.
 * @param windowSeconds - Length of the fixed window, in seconds.
 */
export async function registerRateLimit(
  kv: KVNamespace,
  bucketKey: string,
  maxAttempts: number,
  windowSeconds: number
): Promise<RateLimitResult> {
  const now = Date.now();

  const raw = await kv.get(bucketKey);
  let record = raw ? (JSON.parse(raw) as RateLimitRecord) : null;

  // No record yet, or the previous window has elapsed → open a fresh window.
  if (!record || now >= record.resetAt) {
    record = { count: 0, resetAt: now + windowSeconds * 1000 };
  }

  const retryAfterSeconds = Math.max(1, Math.ceil((record.resetAt - now) / 1000));

  // Already exhausted: block without re-writing so the window stays fixed.
  if (record.count >= maxAttempts) {
    return { allowed: false, retryAfterSeconds };
  }

  record.count += 1;
  // KV enforces a 60 s minimum TTL; clamp so a future shorter window stays valid.
  await kv.put(bucketKey, JSON.stringify(record), {
    expirationTtl: Math.max(60, retryAfterSeconds),
  });

  return { allowed: true, retryAfterSeconds };
}

// ---------------------------------------------------------------------------
// Login rate limiting
// ---------------------------------------------------------------------------

/** Maximum number of login attempts permitted per IP within one window. */
export const LOGIN_RATE_LIMIT_MAX_ATTEMPTS = 10;

/** Length of the rate-limit window, in seconds (15 minutes). */
export const LOGIN_RATE_LIMIT_WINDOW_S = 15 * 60;

/** @deprecated Use {@link RateLimitResult}. Kept as an alias for callers. */
export type LoginRateLimitResult = RateLimitResult;

/**
 * Records one login attempt for `ip` and reports whether it is allowed.
 *
 * Thin wrapper over {@link registerRateLimit} keyed on the login bucket: the
 * first attempt opens a window of {@link LOGIN_RATE_LIMIT_WINDOW_S} seconds
 * during which up to {@link LOGIN_RATE_LIMIT_MAX_ATTEMPTS} attempts are
 * permitted, after which the IP is blocked until the window expires.
 *
 * @param kv - The `KV` namespace binding from the Workers runtime.
 * @param ip - Client IP address used as the bucket key.
 */
export async function registerLoginAttempt(
  kv: KVNamespace,
  ip: string
): Promise<LoginRateLimitResult> {
  return registerRateLimit(
    kv,
    KV_KEYS.LOGIN_ATTEMPTS(ip),
    LOGIN_RATE_LIMIT_MAX_ATTEMPTS,
    LOGIN_RATE_LIMIT_WINDOW_S
  );
}

/**
 * Clears the login-attempt counter for `ip`. Call after a successful login so
 * legitimate users are never locked out by their own earlier typos.
 *
 * @param kv - The `KV` namespace binding from the Workers runtime.
 * @param ip - Client IP address whose counter should be reset.
 */
export async function clearLoginAttempts(kv: KVNamespace, ip: string): Promise<void> {
  await kv.delete(KV_KEYS.LOGIN_ATTEMPTS(ip));
}

// ---------------------------------------------------------------------------
// Page-load rate limiting (captcha trigger)
// ---------------------------------------------------------------------------

/** Page loads permitted per IP within one window before a captcha is required. */
export const PAGE_LOAD_RATE_LIMIT_MAX_LOADS = 3;

/** Length of the page-load rate-limit window, in seconds (1 minute). */
export const PAGE_LOAD_RATE_LIMIT_WINDOW_S = 60;

interface PageLoadRecord {
  /** Loads recorded so far in the current window. */
  count: number;
  /** Epoch-ms timestamp at which the window ends and the counter resets. */
  resetAt: number;
}

export interface PageLoadRateLimitResult {
  /** `false` once the IP has loaded the site more than the permitted number of
   *  times in the window — the caller should then require a captcha. */
  allowed: boolean;
  /** Seconds until the window resets and the IP is no longer rate limited. */
  retryAfterSeconds: number;
}

/**
 * Records one page load for `ip` and reports whether it is still allowed.
 *
 * Uses the same fixed-window counter as {@link registerLoginAttempt}: the first
 * load opens a window of {@link PAGE_LOAD_RATE_LIMIT_WINDOW_S} seconds during
 * which up to {@link PAGE_LOAD_RATE_LIMIT_MAX_LOADS} loads are permitted. The
 * load that pushes the count past the limit returns `allowed: false`, signalling
 * the caller to require a captcha. A blocked load does not re-write the record,
 * so it never extends the window.
 *
 * Counting uses KV, which is eventually consistent; under a fast burst from a
 * single IP the effective limit may end up slightly higher than configured.
 * That is an acceptable trade-off for this app.
 *
 * @param kv - The `KV` namespace binding from the Workers runtime.
 * @param ip - Client IP address used as the bucket key.
 */
export async function registerPageLoad(
  kv: KVNamespace,
  ip: string
): Promise<PageLoadRateLimitResult> {
  const key = KV_KEYS.PAGE_LOADS(ip);
  const now = Date.now();

  const raw = await kv.get(key);
  let record = raw ? (JSON.parse(raw) as PageLoadRecord) : null;

  // No record yet, or the previous window has elapsed → open a fresh window.
  if (!record || now >= record.resetAt) {
    record = { count: 0, resetAt: now + PAGE_LOAD_RATE_LIMIT_WINDOW_S * 1000 };
  }

  const retryAfterSeconds = Math.max(1, Math.ceil((record.resetAt - now) / 1000));

  // Over the limit: block without re-writing so the window stays fixed.
  if (record.count >= PAGE_LOAD_RATE_LIMIT_MAX_LOADS) {
    return { allowed: false, retryAfterSeconds };
  }

  record.count += 1;
  // KV enforces a 60 s minimum TTL; clamp so the entry self-cleans on schedule.
  await kv.put(key, JSON.stringify(record), {
    expirationTtl: Math.max(60, retryAfterSeconds),
  });

  return { allowed: true, retryAfterSeconds };
}

/**
 * Clears the page-load counter for `ip`. Call after the visitor solves the
 * captcha so they can keep browsing without being challenged again immediately.
 *
 * @param kv - The `KV` namespace binding from the Workers runtime.
 * @param ip - Client IP address whose counter should be reset.
 */
export async function clearPageLoads(kv: KVNamespace, ip: string): Promise<void> {
  await kv.delete(KV_KEYS.PAGE_LOADS(ip));
}
