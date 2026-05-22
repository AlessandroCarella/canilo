# Pages

Route-level React components rendered by the react-router-dom tree in `App.tsx`.

---

## `LandingPage.tsx`

**Route:** `/`

Public homepage. Renders six sections top-to-bottom:

1. **Hero** — emotional headline, subheadline, and CTA button linking to `/cani`.
2. **Stats strip** — live counts of available and adopted dogs fetched from `GET /api/stats`, plus a hardcoded "anni di attività" constant.
3. **How adoption works** — three static step cards (browse → WhatsApp → visit).
4. **Featured dogs** — up to 4 randomly selected "disponibile" dogs from `GET /api/dogs`, displayed as a horizontal-scroll card row. Each card links to `/cani/:id`.
5. **CTA banner** — prompt for shelters/associations to get in touch via mailto link.
6. **Map placeholder** — placeholder div where a Google Maps `<iframe>` embed should be inserted.

Tracks a page view on mount via `POST /api/stats/pageview` (fire-and-forget).

**Data fetched:** `GET /api/dogs`, `GET /api/stats`

---

## `DogsListPage.tsx`

**Route:** `/cani`

Lists all non-adopted shelter dogs in a responsive grid. Fetches all dogs on mount and filters client-side.

**Filter bar:** sticky at top on mobile; left sidebar on desktop (≥768 px breakpoint detected via `window.innerWidth`).

- Taglia: Tutti / Piccolo / Medio / Grande
- Sesso: Tutti / Maschio / Femmina
- Text search by name or breed

**Grid:** 2 columns on mobile, 3 columns on desktop. Each card shows the primary photo (amber paw-icon placeholder until `GET /r2/:key` is implemented), name, breed, age, size badge, sex icon, "Riservato" badge when applicable, and a subtle "Qualcuno è interessato 💬" line when `isContacted` is true.

**Loading state:** 6 static skeleton cards.

**Empty state:** friendly Italian message when no dogs match the active filters.

**Data fetched:** `GET /api/dogs`, `POST /api/stats/pageview`

---

## `DogDetailPage.tsx`

**Route:** `/cani/:id`

Displays the full profile of a single shelter dog fetched by UUID from the URL parameter.

**Sections top-to-bottom:**

1. **Back link** — "← Torna ai cani" linking to `/cani`.
2. **Photo gallery** — large main image (360 px tall) with a horizontal thumbnail strip when multiple photos exist; clicking a thumbnail swaps the main photo. Paw-icon placeholder when no photos.
3. **Info panel** (beside gallery on desktop, stacked below on mobile) — dog name as H1, status badge (green/amber/gray), 2-column info grid (breed, age, sex, size), arrival date, health badges (✅/❌ Vaccinato / Sterilizzato / Microchippato), personality tag chips.
4. **Description** — full text block below the gallery on desktop, below the info panel on mobile.
5. **WhatsApp CTA** — "💬 Chiedi di [nome] su WhatsApp" button (WhatsApp green). On click opens `wa.me/...` in a new tab and records the contact via `POST /api/dogs/:id/contact` (increments analytics counter + sets `isContacted: true`). Shows a subtle note when `isContacted` is already true. Sticky fixed bar at the bottom on mobile; inline on desktop.
6. **Instagram teaser strip** — small card with "Genera post Instagram" button that navigates to `/admin/statistiche`.

**Responsive:** JS breakpoint at 768 px — desktop shows gallery + info side-by-side (flex row); mobile stacks all sections vertically with the sticky WhatsApp CTA.

**Loading state:** centered "Caricamento…" text. **Not-found state:** "Cane non trovato" with a back link.

Tracks a page view on mount via `POST /api/stats/pageview`.

**Data fetched:** `GET /api/dogs/:id`, `GET /api/config`, `POST /api/stats/pageview`, `POST /api/dogs/:id/contact` on CTA click

---

## `ContactPage.tsx`

**Route:** `/contatti`

Public contact page for the shelter. Tracks a page view on mount via `POST /api/stats/pageview`.

**Sections:**

1. **Header** — Dark blue strip with "Contattaci" heading and WhatsApp subtext.

2. **WhatsApp block** — Prominent green "💬 Scrivici su WhatsApp" button opening `https://wa.me/{number}?text={message}` in a new tab. On click: fires `POST /api/stats/contact { dog_id: "general" }` (fire-and-forget). Note below: "Rispondiamo durante gli orari di apertura".

3. **Info block** — Shelter name, address + city (from config). Opening hours are hardcoded (customize via TODO comment). Email placeholder (customize via TODO comment).

4. **Map placeholder** — Gray box (`#e5e7eb`, `minHeight: 300px`) with a TODO comment marking where the Google Maps `<iframe>` should be inserted.

5. **FAQ accordion** — 4 hardcoded Italian items about the adoption process. Controlled open/close via `openIndex: number | null` state. Clicking the open item closes it; clicking another item opens it.

**Data used:** `GET /api/config`, `POST /api/stats/pageview`, `POST /api/stats/contact`

---

## `PrivacyPolicyPage.tsx`

**Route:** `/privacy`

Static Italian privacy policy text. No API calls. Stub — not yet implemented.

---

## `CookiePolicyPage.tsx`

**Route:** `/cookie`

Static Italian cookie policy text. No API calls. Stub — not yet implemented.

---

## `admin/AdminDashboard.tsx`

**Route:** `/admin` (index)

Admin overview: summary counters and quick links to other admin sections. Stub — not yet implemented.

---

## `admin/AdminAddDogPage.tsx`

**Route:** `/admin/aggiungi`

Form for shelter staff to create a new dog profile including photo/video uploads. Submits via `POST /api/admin/dogs` with `FormData`. Stub — not yet implemented.

---

## `admin/AdminManageDogsPage.tsx`

**Route:** `/admin/gestisci`

Table or card list of all dog profiles with inline edit and delete actions. Uses `GET /api/admin/dogs`, `PUT /api/admin/dogs/:id`, and `DELETE /api/admin/dogs/:id`. Stub — not yet implemented.

---

## `admin/AdminStatsPage.tsx`

**Route:** `/admin/statistiche`

Date-range picker and charts for page-view and WhatsApp contact analytics. Fetches from `GET /api/admin/stats?from=&to=`. Stub — not yet implemented.

<!-- auto-generated: do not edit below this line -->

## Exports

### `ContactPage.tsx`

| Export | Kind | Description |
| --- | --- | --- |
| `default` | function | Public contact page for the shelter (`/contatti`). |

### `CookiePolicyPage.tsx`

| Export | Kind | Description |
| --- | --- | --- |
| `default` | function | Cookie policy page — stub, content to be added. Route: /cookie |

### `DogDetailPage.tsx`

| Export | Kind | Description |
| --- | --- | --- |
| `default` | function | Full profile page for a single shelter dog. |

### `DogsListPage.tsx`

| Export | Kind | Description |
| --- | --- | --- |
| `default` | function | Public listing page for all shelter dogs available for adoption. |

### `LandingPage.tsx`

| Export | Kind | Description |
| --- | --- | --- |
| `default` | function | Public homepage for the dog shelter. |

### `PrivacyPolicyPage.tsx`

| Export | Kind | Description |
| --- | --- | --- |
| `default` | function | Privacy policy page — stub, content to be added. Route: /privacy |
