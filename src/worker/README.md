# worker/

Cloudflare Worker backend. A single Hono v4 application (`index.ts`) that handles all API routes and serves R2 media objects. Deployed via `wrangler deploy`; runs at the edge alongside the static React build.

**Bindings used:**

| Binding | Type | Purpose |
| --- | --- | --- |
| `KV` | Cloudflare KV | Dog profiles, page-view counters, contact counters |
| `MEDIA` | Cloudflare R2 | Uploaded dog photos and videos |

---

## Files

### `index.ts`

**Exports:** `default app` (Hono instance — required by Cloudflare Workers runtime)

---

## API Routes

### Public routes

| Method | Path | Description |
| --- | --- | --- |
| GET | `/api/config` | Shelter configuration (name, address, city, WhatsApp number, default message) derived from `wrangler.json` vars |
| GET | `/api/dogs` | List all dog profiles from KV |
| GET | `/api/dogs/:id` | Single dog profile by UUID; 404 if not found |
| POST | `/api/dogs/:id/contact` | Increment the contact counter for a dog; sets `isContacted = true` on the profile |
| GET | `/api/stats` | Public stats: count of dogs in `disponibile` and `adottato` status |
| POST | `/api/stats/pageview` | Record a page-view event; body `{ page: string }` |
| POST | `/api/stats/contact` | Record a general (non-dog-specific) WhatsApp contact event |
| GET | `/r2/:key` | Serve an R2 media object with its original HTTP metadata headers |

### Admin routes

| Method | Path | Description |
| --- | --- | --- |
| POST | `/api/dogs` | Create a new dog profile; body matches `Dog` fields minus `id`/`createdAt`/`updatedAt`; returns full `Dog` with status 201 |
| PATCH | `/api/dogs/:id` | Update dog `status` (`disponibile` / `riservato` / `adottato`); returns updated `Dog` |
| DELETE | `/api/dogs/:id` | Delete dog profile from KV and all associated R2 media objects |
| GET | `/api/admin/stats` | Admin stats: daily view counts + per-dog contact counts for a date range; query params `?from=YYYY-MM-DD&to=YYYY-MM-DD` (defaults to last 30 days) |
| POST | `/api/imagesVideo/upload` | Upload a single file (`multipart/form-data`, field `file`) to R2; returns `{ key: string }` |

---

## Request / Response shapes

### `POST /api/dogs` request body

```ts
{
  name: string;
  breed: string;
  ageYears: number;
  ageMonths: number;
  sex: "M" | "F";
  size: "piccolo" | "medio" | "grande";
  description: string;
  isVaccinated: boolean;
  isSterilized: boolean;
  isMicrochipped: boolean;
  personalityTags: string[];
  arrivalDate: string;          // ISO date YYYY-MM-DD
  mediaKeys: string[];          // R2 keys returned by /api/imagesVideo/upload
}
```

### `GET /api/admin/stats` response

```ts
{
  views: Record<string, Record<string, number>>;   // { page: { YYYY-MM-DD: count } }
  contacts: Record<string, number>;                // { dogId: count, "general": count }
}
```

<!-- auto-generated: do not edit below this line -->

## Exports

### `index.ts`

| Export | Kind | Description |
| --- | --- | --- |
| `default` | constant | _no docstring_ |
