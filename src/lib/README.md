# KV Storage Schema

`src/lib/kv.ts` is the single source of truth for all Cloudflare KV operations in the shelter worker. Import from it directly — do not call `c.env.KV` in route handlers without going through these helpers.

---

## Key Schema

All keys are plain strings. No namespacing prefix is used because the binding is already scoped to a single KV namespace.

| Constant | Key pattern | Value type | Description |
|---|---|---|---|
| `KV_KEYS.DOGS_LIST` | `"dogs"` | `Dog[]` (JSON array) | Full list of every dog profile. Updated on every `saveDog` / `deleteDog`. |
| `KV_KEYS.DOG(id)` | `"dog:{uuid}"` | `Dog` (JSON object) | Individual dog profile, keyed by UUID. |
| `KV_KEYS.STATS_VIEWS(date)` | `"stats:views:YYYY-MM-DD"` | `Record<page, count>` (JSON object) | Page-view counters per day. `page` is a free-form string (e.g. `"home"`, `"dog:abc"`). |
| `KV_KEYS.STATS_CONTACTS(dogId)` | `"stats:contacts:{uuid}"` | Integer decimal string | Total WhatsApp/contact-link clicks for one dog. |

---

## Dog Type

Defined and exported as `Dog` from `kv.ts`.

| Field | Type | Description |
|---|---|---|
| `id` | `string` | UUID v4. Set by the caller before passing to `saveDog`. |
| `name` | `string` | Display name of the dog. |
| `breed` | `string` | Breed name (free text). |
| `ageYears` | `number` | Full years of age. |
| `ageMonths` | `number` | Additional months on top of `ageYears`. Use for puppies under 1 year (e.g. `ageYears: 0, ageMonths: 6`). |
| `sex` | `"M" \| "F"` | |
| `size` | `"piccolo" \| "medio" \| "grande"` | |
| `description` | `string` | Free-text description shown on the adoption page. |
| `isVaccinated` | `boolean` | |
| `isSterilized` | `boolean` | |
| `isMicrochipped` | `boolean` | |
| `personalityTags` | `string[]` | Short trait labels (e.g. `["giocoso", "socievole"]`). |
| `arrivalDate` | `string` | ISO date string (`YYYY-MM-DD`). |
| `status` | `"disponibile" \| "riservato" \| "adottato"` | Adoption lifecycle state. |
| `isContacted` | `boolean` | `true` once a visitor has opened the WhatsApp contact flow. |
| `primaryMediaKey` | `string` | R2 object key for the main listing photo. Resolve to a URL in the worker. |
| `mediaKeys` | `string[]` | R2 object keys for all photos and videos. |
| `createdAt` | `string` | ISO 8601 timestamp, set at creation. |
| `updatedAt` | `string` | ISO 8601 timestamp, updated on every `saveDog` call. |

---

## Helper Functions

### `getAllDogs(kv)`

```ts
getAllDogs(kv: KVNamespace): Promise<Dog[]>
```

**Reads:** `KV_KEYS.DOGS_LIST`  
**Returns:** The full array of dogs in insertion order, or `[]` if no dogs exist yet.

---

### `getDogById(kv, id)`

```ts
getDogById(kv: KVNamespace, id: string): Promise<Dog | null>
```

**Reads:** `KV_KEYS.DOG(id)`  
**Returns:** The matching `Dog`, or `null` if the key does not exist.

---

### `saveDog(kv, dog)`

```ts
saveDog(kv: KVNamespace, dog: Dog): Promise<void>
```

**Side effects:**
1. PUT `KV_KEYS.DOG(dog.id)` ← serialised dog object.
2. GET `KV_KEYS.DOGS_LIST`, replace the entry with matching `id` in-place (or append if new), PUT the updated array back.

Both writes are independent PUTs — KV has no transactions. The `id` field must be set before calling this function (generate a UUID in the route handler).

---

### `deleteDog(kv, id)`

```ts
deleteDog(kv: KVNamespace, id: string): Promise<void>
```

**Side effects:**
1. DELETE `KV_KEYS.DOG(id)`.
2. GET `KV_KEYS.DOGS_LIST`, filter out the entry with matching `id`, PUT the filtered array back.

Idempotent: calling this for a non-existent `id` is safe.

---

### `incrementPageView(kv, page, date)`

```ts
incrementPageView(kv: KVNamespace, page: string, date: string): Promise<void>
```

**Reads/writes:** `KV_KEYS.STATS_VIEWS(date)`

The value is a `Record<pageName, count>` JSON object. This function increments `counts[page]` by 1, defaulting from 0. Call this on every page render from the worker.

**Example `page` values:** `"home"`, `"adopt"`, `"dog:abc123"`

---

### `incrementContact(kv, dogId)`

```ts
incrementContact(kv: KVNamespace, dogId: string): Promise<void>
```

**Reads/writes:** `KV_KEYS.STATS_CONTACTS(dogId)`

The value is an integer stored as a decimal string. Increments by 1. Call this when a visitor taps the WhatsApp CTA for a specific dog.

---

### `getViewsForDateRange(kv, from, to)`

```ts
getViewsForDateRange(
  kv: KVNamespace,
  from: string,
  to: string
): Promise<Record<string, Record<string, number>>>
```

**Reads:** `KV_KEYS.STATS_VIEWS(date)` for every date in `[from, to]` inclusive.  
**Returns:** An object keyed by `YYYY-MM-DD` date strings. Dates with no stored data are omitted (not zero-filled).

```ts
// Example return value
{
  "2025-06-01": { home: 120, "dog:abc": 14 },
  "2025-06-03": { home: 98 },
}
```

Date iteration uses UTC arithmetic (`setUTCDate`) to avoid DST edge cases.

---

### `getContactCount(kv, dogId)`

```ts
getContactCount(kv: KVNamespace, dogId: string): Promise<number>
```

**Reads:** `KV_KEYS.STATS_CONTACTS(dogId)`  
**Returns:** The total contact-link click count for the dog, or `0` if none recorded.

---

## `api.ts` — Typed API Client

`src/lib/api.ts` is the single fetch-based API client for the React frontend. Import from it in page and component files — do not call `fetch` directly in route components.

### Interfaces

#### `SiteConfig`

Mirrors `SiteConfig` from `config/site.config.ts`. Redefined here so the React app does not depend on the worker-side module.

| Field | Type |
| --- | --- |
| `shelterName` | `string` |
| `shelterAddress` | `string` |
| `shelterCity` | `string` |
| `whatsappNumber` | `string` |
| `whatsappDefaultMessage` | `string` |

#### `StatsResponse`

| Field | Type | Description |
| --- | --- | --- |
| `views` | `Record<string, Record<string, number>>` | Daily page-view counts: date → page → count |
| `contacts` | `Record<string, number>` | Total contact clicks per dog UUID |

### Functions

| Function | Endpoint | Return type |
| --- | --- | --- |
| `getSiteConfig()` | `GET /api/config` | `Promise<SiteConfig>` |
| `getAllDogs()` | `GET /api/dogs` | `Promise<Dog[]>` |
| `getDogById(id)` | `GET /api/dogs/:id` | `Promise<Dog \| null>` |
| `recordContact(dogId)` | `POST /api/dogs/:id/contact` | `Promise<void>` |
| `adminGetAllDogs()` | `GET /api/admin/dogs` | `Promise<Dog[]>` |
| `adminSaveDog(data)` | `POST /api/admin/dogs` | `Promise<Dog>` |
| `adminUpdateDog(id, data)` | `PUT /api/admin/dogs/:id` | `Promise<Dog>` |
| `adminDeleteDog(id)` | `DELETE /api/admin/dogs/:id` | `Promise<void>` |
| `adminGetStats(from, to)` | `GET /api/admin/stats?from=&to=` | `Promise<StatsResponse>` |

All functions throw `Error` if the response status is not ok. `getDogById` returns `null` instead of throwing on a 404 response.

---

## `constants.ts` — Italian Labels

`src/lib/constants.ts` provides Italian display strings and predefined tag options for dog fields. Import these in form and display components instead of hardcoding strings.

| Export | Type | Purpose |
| --- | --- | --- |
| `SIZE_LABELS` | `Record<Dog["size"], string>` | `piccolo` → `"Piccolo"`, `medio` → `"Medio"`, `grande` → `"Grande"` |
| `SEX_LABELS` | `Record<Dog["sex"], string>` | `M` → `"Maschio"`, `F` → `"Femmina"` |
| `STATUS_LABELS` | `Record<Dog["status"], string>` | `disponibile` → `"Disponibile"`, `riservato` → `"Riservato"`, `adottato` → `"Adottato"` |
| `PERSONALITY_TAGS` | `string[]` | 14 predefined Italian trait tags shown in dog profile forms |

<!-- auto-generated: do not edit below this line -->

## Exports

### `api.ts`

| Export | Kind | Description |
| --- | --- | --- |
| `getSiteConfig` | function | Fetches the shelter's display configuration from the worker. |
| `getAllDogs` | function | Returns every dog profile available for adoption. |
| `getDogById` | function | Returns a single dog profile by its UUID. |
| `recordContact` | function | Records a WhatsApp contact-link click for a dog. |
| `uploadMedia` | function | Uploads a single media file to R2 via the worker. |
| `createDog` | function | Creates a new dog profile in KV with the given payload. |
| `updateDogStatus` | function | Updates the adoption status of a dog. |
| `removeDog` | function | Deletes a dog profile and all associated R2 media. |
| `adminGetAllDogs` | function | Returns all dog profiles (admin view — may include non-public entries). |
| `adminSaveDog` | function | Creates a new dog profile, including optional media uploads. |
| `adminUpdateDog` | function | Updates an existing dog profile with the provided JSON payload. |
| `adminDeleteDog` | function | Deletes a dog profile and its associated media from R2. |
| `getPublicStats` | function | Fetches public adoption statistics (disponibili/adottati counts) from the API. |
| `recordPageView` | function | Records a page view for the given page identifier. |
| `trackGeneralContact` | function | Tracks a general (non-dog-specific) WhatsApp contact event. |
| `adminGetStats` | function | Returns aggregated view and contact stats for the given date range. |
| `SiteConfig` | interface | Shelter display configuration returned by `GET /api/config`. |
| `StatsResponse` | interface | Response shape returned by `GET /api/admin/stats`. |
| `CreateDogPayload` | interface | Payload for creating a new dog via `POST /api/dogs`. |
| `UpdateDogPayload` | interface | Payload for fully updating an existing dog via `PUT /api/admin/dogs/:id`. |
| `PublicStatsResponse` | interface | Returns the current public shelter stats: available and adopted dog counts. |

### `constants.ts`

| Export | Kind | Description |
| --- | --- | --- |
| `SIZE_LABELS` | constant | Italian display labels for dog size values. |
| `SEX_LABELS` | constant | Italian display labels for dog sex values. |
| `STATUS_LABELS` | constant | Italian display labels for adoption status values. |
| `PERSONALITY_TAGS` | constant | Predefined personality trait tags shown in the dog profile form and detail |

### `kv.ts`

| Export | Kind | Description |
| --- | --- | --- |
| `getAllDogs` | function | Returns all dog profiles stored in KV, in insertion order. |
| `getDogById` | function | Returns a single dog by its UUID, or `null` if not found. |
| `saveDog` | function | Persists a dog to KV, writing both the individual entry and the aggregated |
| `deleteDog` | function | Removes a dog from KV, deleting its individual entry and removing it from |
| `incrementPageView` | function | Increments the page-view counter for a given page on a given date. |
| `incrementContact` | function | Increments the WhatsApp/contact-click counter for a given dog. |
| `getViewsForDateRange` | function | Returns daily page-view counts for every date in the inclusive range |
| `getContactCount` | function | Returns the total number of contact-link clicks recorded for a dog. |
| `KV_KEYS` | constant | All KV key patterns used by the shelter application. |
| `Dog` | interface | A dog profile stored in the shelter's KV namespace. |
