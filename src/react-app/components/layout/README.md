# layout/

Layout shell components consumed directly by the react-router-dom route tree in `App.tsx`. Each component wraps an `<Outlet />` so child routes render inside the correct shell.

See also: the parent `components/README.md` for a narrative description of each component.

---

## Files

### `Navbar.tsx`

**Exports:** `default Navbar`  
**Props:** none — self-contained.

Top navigation bar rendered on every public page. Manages `menuOpen: boolean` state for a hamburger mobile menu. Links: Home (`/`), Cani in cerca di casa (`/cani`), Contatti (`/contatti`).

### `Footer.tsx`

**Exports:** `default Footer`  
**Props:** none — hardcoded defaults until `/api/config` is wired in.

Site footer. Renders shelter name, address, city, a WhatsApp deep-link (`https://wa.me/<number>`), and links to `/privacy` and `/cookie`.

### `Layout.tsx`

**Exports:** `default Layout`  
**Props:** none — children via `<Outlet />`.

Public-page wrapper. Rendering order: `<Navbar />` → `<Outlet />` → `<Footer />`. Uses `minHeight: 100vh` flex column so the footer stays pinned at the bottom on short pages.

### `AdminLayout.tsx`

**Exports:** `default AdminLayout`  
**Props:** none — children via `<Outlet />`.

Admin-page wrapper. Fixed-width left sidebar (220 px) with `<NavLink>` entries; flex-grow content area renders `<Outlet />`.

**Sidebar links:**

| Label | Path |
| --- | --- |
| Dashboard | `/admin` (index, `end` prop) |
| Aggiungi cane | `/admin/aggiungi` |
| Gestisci cani | `/admin/gestisci` |
| Statistiche | `/admin/statistiche` |

Active link: blue background (`#2563eb`), white text.

---

## Contracts

```ts
export default function Navbar(): JSX.Element
export default function Footer(): JSX.Element
export default function Layout(): JSX.Element   // wraps <Outlet />
export default function AdminLayout(): JSX.Element  // wraps <Outlet /> + sidebar
```

All four are zero-prop components; all configuration is internal or comes from the router context.

<!-- auto-generated: do not edit below this line -->

## Exports

### `AdminLayout.tsx`

| Export | Kind | Description |
| --- | --- | --- |
| `default` | function | Admin-page shell: fixed 220px sidebar with NavLinks + flex-grow Outlet for content. |

### `Footer.tsx`

| Export | Kind | Description |
| --- | --- | --- |
| `default` | function | Site footer with shelter name, address, WhatsApp link, and links to /privacy and /cookie. |

### `Layout.tsx`

| Export | Kind | Description |
| --- | --- | --- |
| `default` | function | Public-page shell: renders Navbar → Outlet → Footer in a min-height 100vh flex column. |

### `Navbar.tsx`

| Export | Kind | Description |
| --- | --- | --- |
| `default` | function | Top navigation bar rendered on every public page. Manages a hamburger mobile menu via internal state. |
