# Admin Pages

Route-level React components for shelter staff, rendered under the `/admin` prefix in `App.tsx`.

---

## `AdminAddDogPage.tsx`

**Route:** `/admin/aggiungi`

Form for shelter staff to create a new dog profile. Uses controlled React state and `onClick` handlers — no HTML `<form>` tags.

**Sections:**

1. **Foto e video** — Drag-and-drop + click-to-upload area. Accepts images and videos, up to 10 files total. Each file is uploaded immediately on selection via `POST /api/imagesVideo/upload`. Each file shows an upload status badge (⏳ / ✅ / ❌). Files can be reordered with ↑/↓ buttons (first file becomes `primaryMediaKey`). Individual files can be removed.

2. **Informazioni base** — Nome (required), Razza, Età (Anni + Mesi inputs side by side), Sesso (pill toggle Maschio/Femmina), Taglia (pill toggle Piccolo/Medio/Grande).

3. **Salute** — Three animated toggle switches: Vaccinato / Sterilizzato / Microchippato.

4. **Personalità** — Multi-select chip picker sourced from `PERSONALITY_TAGS` in `constants.ts`. Custom tags can be added via text input + "Aggiungi" button, and removed with ×.

5. **Descrizione** — Resizable textarea for the dog's free-text description.

6. **Data arrivo** — Native `<input type="date">` defaulting to today.

**Validation (on submit):**
- Nome required → inline Italian error message
- At least one successfully uploaded photo required → inline Italian error message
- Upload still in progress → blocks submit with Italian message

**Submit flow:**
1. Collects R2 keys from all successfully uploaded files (in display order)
2. Calls `createDog()` → `POST /api/dogs` with JSON payload
3. On success: shows green toast "Cane aggiunto con successo!", then navigates to `/admin/gestisci` after 1.5 s
4. On error: shows red toast with the error message

**Instagram shortcut:** After successful creation, a card appears with "✅ Cane aggiunto! Vuoi generare il post Instagram?" and a button navigating to `/admin/statistiche`.

**Data used:** `POST /api/imagesVideo/upload` (per file), `POST /api/dogs`

---

## `AdminDashboard.tsx`

**Route:** `/admin` (index)

Admin overview: summary counters and quick links to other admin sections. Stub — not yet implemented.

---

## `AdminManageDogsPage.tsx`

**Route:** `/admin/gestisci`

Dog management table (desktop) / card list (mobile) for shelter staff. Fetches all profiles on mount via `GET /api/dogs` and supports filtering by status and name search.

**Summary strip:** Three `SummaryChip` counters — X disponibili / Y riservati / Z adottati — derived from the fetched list.

**Filter bar:** Status pill buttons (Tutti / Disponibile / Riservato / Adottato) + name search input (case-insensitive substring match). Both filters compose.

**Desktop table columns:** thumbnail, nome + razza, età, taglia, stato badge, 💬 (if contacted), data aggiunta, azioni.

**Mobile card list:** Same data in a vertical card layout with a bottom action strip.

**Actions per dog:**

- **Status `<select>`** — Disponibile / Riservato / Adottato → `PATCH /api/dogs/:id { status }`, optimistically updates row badge.
- **Modifica** — navigates to `/admin/modifica/:id` (stub, full edit form is a future task).
- **Genera post Instagram** — navigates to `/admin/statistiche` (placeholder until the Instagram generator is implemented).
- **Elimina** — shows `ConfirmDialog` inline below the row/card (no `window.confirm()`). On confirm: optimistically removes dog from list, calls `DELETE /api/dogs/:id`. On error: restores list and shows error toast.

**Empty states:**

- No dogs in the shelter: "Nessun cane presente. Inizia aggiungendo il primo!" with link to `/admin/aggiungi`.
- Filters produce no match: "Nessun cane trovato con i filtri selezionati."

**Responsive strategy:** `window.innerWidth >= 768` checked on mount + resize listener stored in `isDesktop` state; no CSS media queries.

**Data used:** `GET /api/dogs`, `PATCH /api/dogs/:id`, `DELETE /api/dogs/:id`

---

## `AdminEditDogPage.tsx`

**Route:** `/admin/modifica/:id`

Stub — navigation target for the Modifica action in `AdminManageDogsPage`. Full pre-populated edit form planned for a future task.

---

## `AdminStatsPage.tsx`

**Route:** `/admin/statistiche`

Admin statistics dashboard. Fetches `GET /api/dogs` and `GET /api/admin/stats` (last 30 days) in parallel on mount via the `useStats()` hook.

**KPI strip:** 7 cards — Disponibili / Riservati / Adottati / Contatti WhatsApp totali / Visite totali (30 gg) / Cane più visto (name + count) / Cane più richiesto (name + count).

**Top 5 contattati:** Horizontal recharts `BarChart` (`layout="vertical"`) of the 5 most-WhatsApp-contacted dogs. Empty state: "Nessun dato disponibile ancora".

**Visite giornaliere:** recharts `LineChart` of total daily page views for the last 30 days, missing dates filled with 0. Empty state: "Nessun dato disponibile ancora".

**Cloudflare Analytics card:** Static card linking to `https://dash.cloudflare.com` with guidance on what advanced analytics to look for there.

**Export CSV:** "Esporta dati CSV" button builds CSV client-side from loaded data — no extra API call. Columns: Nome, Razza, Stato, Data aggiunta, Visite, Contatti WhatsApp.

**Custom hook:** `useStats()` encapsulates the parallel fetch and returns `{ dogs, stats, loading, error }`.

**Data used:** `GET /api/dogs`, `GET /api/admin/stats?from=YYYY-MM-DD&to=YYYY-MM-DD`

<!-- auto-generated: do not edit below this line -->

## Exports

### `AdminAddDogPage.tsx`

| Export | Kind | Description |
| --- | --- | --- |
| `default` | function | Admin form for adding a new shelter dog. |

### `AdminDashboard.tsx`

| Export | Kind | Description |
| --- | --- | --- |
| `default` | function | Admin dashboard overview — stub, summary counters and quick links to be implemented. Route: /admin |

### `AdminEditDogPage.tsx`

| Export | Kind | Description |
| --- | --- | --- |
| `default` | function | Stub for the dog edit page — full pre-populated form planned for a future task. |

### `AdminManageDogsPage.tsx`

| Export | Kind | Description |
| --- | --- | --- |
| `default` | function | Admin page listing all dog profiles with status management, inline delete |

### `AdminStatsPage.tsx`

| Export | Kind | Description |
| --- | --- | --- |
| `default` | function | Admin statistics dashboard (`/admin/statistiche`). |
