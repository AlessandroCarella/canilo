# Components

Shared UI components used across the React application.

---

## `layout/`

Layout primitives consumed by the react-router-dom route tree in `App.tsx`.

---

### `layout/Navbar.tsx`

Top navigation bar rendered on every public page.

**Exports:** `default Navbar`  
**Props:** none — self-contained.

**Behaviour:**

- Renders links to Home (`/`), Cani in cerca di casa (`/cani`), Contatti (`/contatti`) using `<Link>` from react-router-dom.
- Manages `menuOpen: boolean` state internally. The hamburger `<button>` toggles it.
- When `menuOpen` is `true`, a second `<ul>` with the same links is rendered below the bar (mobile menu). Tapping any link sets `menuOpen` back to `false`.

---

### `layout/Footer.tsx`

Site footer rendered at the bottom of every public page.

**Exports:** `default Footer`  
**Props:** none — uses hardcoded defaults until the `/api/config` endpoint is wired in.

**Renders:**

- Shelter name, address, and city.
- WhatsApp deep-link (`https://wa.me/<number>`).
- Links to `/privacy` and `/cookie` using `<Link>`.

---

### `layout/Layout.tsx`

Wrapper layout for all public-facing routes.

**Exports:** `default Layout`  
**Props:** none — children are provided by the react-router-dom `<Outlet />`.

**Rendering order:** `<Navbar />` → `<Outlet />` → `<Footer />`  
Uses `minHeight: 100vh` flex column so the footer stays at the bottom even on short pages.

---

### `layout/AdminLayout.tsx`

Wrapper layout for all `/admin/*` routes.

**Exports:** `default AdminLayout`  
**Props:** none — children are provided by the react-router-dom `<Outlet />`.

**Structure:** Fixed-width left sidebar (`220px`) + flex-grow content area.

**Sidebar links (via `<NavLink>`):**

| Label | Path |
| --- | --- |
| Dashboard | `/admin` (index, `end` prop) |
| Aggiungi cane | `/admin/aggiungi` |
| Gestisci cani | `/admin/gestisci` |
| Statistiche | `/admin/statistiche` |

Active link is highlighted with a blue background (`#2563eb`) and white text.

---

## `InstagramGenerator.tsx`

**Export:** `InstagramGenerator({ dog, onClose })`

Reusable modal for generating an Instagram post for a shelter dog.

**Props:**

- `dog: Dog` — full dog object from the API
- `onClose: () => void` — called when the user closes the modal (× button or overlay click)

**Sections:**

1. **Caption area** — editable textarea pre-filled with an auto-generated Italian caption (name, personality tags, age, breed, size, health status, emotional closing, shelter footer block)
2. **Copy buttons** — "📋 Copia caption" copies the full textarea text; "📋 Copia hashtag" copies only the 30-tag hashtag block. Both show "Copiato! ✅" for 2 s after clicking.
3. **Post preview** — fake Instagram card: circular avatar, shelter name as account, dog photo (`/r2/:key`) or paw placeholder, first two non-hashtag caption lines
4. **Instructions** — numbered Italian step-by-step guide; muted note about future automation
5. **"Apri Instagram →" button** — opens `https://www.instagram.com` in a new tab

Fetches `GET /api/config` on mount for shelter name/city used in the caption footer.

**Used in:** `AdminManageDogsPage` (per-dog action button), `AdminAddDogPage` (post-submit shortcut card)

<!-- auto-generated: do not edit below this line -->

## Exports

### `CookieBanner.tsx`

| Export | Kind | Description |
| --- | --- | --- |
| `default` | function | Cookie consent banner fixed at the bottom of the viewport. Appears on every |

### `InstagramGenerator.tsx`

| Export | Kind | Description |
| --- | --- | --- |
| `InstagramGenerator` | function | Reusable modal for generating, previewing, and copying an Instagram post for |
