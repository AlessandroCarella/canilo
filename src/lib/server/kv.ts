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
