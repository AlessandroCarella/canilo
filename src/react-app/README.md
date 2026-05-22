# react-app/

React application root. Contains the Vite entry point, React bootstrapping, and the react-router-dom v7 route tree. All UI lives under this folder — public pages in `pages/`, shared components in `components/`, and static assets in `assets/`.

---

## Files

### `main.tsx`

Vite entry point. Mounts `<App />` into the `#root` DOM element with `ReactDOM.createRoot`. No exports — runs at import time.

### `App.tsx`

Root component. Defines the full react-router-dom v7 `<BrowserRouter>` route tree.

**Exports:** `default App`

**Route tree:**

| Path | Layout | Component |
| --- | --- | --- |
| `/` | `<Layout>` | `LandingPage` |
| `/cani` | `<Layout>` | `DogsListPage` |
| `/cani/:id` | `<Layout>` | `DogDetailPage` |
| `/contatti` | `<Layout>` | `ContactPage` |
| `/privacy` | `<Layout>` | `PrivacyPolicyPage` |
| `/cookie` | `<Layout>` | `CookiePolicyPage` |
| `/admin` (index) | `<AdminLayout>` | `AdminDashboard` |
| `/admin/aggiungi` | `<AdminLayout>` | `AdminAddDogPage` |
| `/admin/gestisci` | `<AdminLayout>` | `AdminManageDogsPage` |
| `/admin/statistiche` | `<AdminLayout>` | `AdminStatsPage` |
| `/admin/modifica/:id` | `<AdminLayout>` | `AdminEditDogPage` |

### `vite-env.d.ts`

Vite client type reference (`/// <reference types="vite/client" />`). No exports — type declarations only.

---

## Contracts

### `App`

```ts
export default function App(): JSX.Element
```

No props. Self-contained router root. Should be used only once, at the `<App />` mount point in `main.tsx`.

<!-- auto-generated: do not edit below this line -->

## Exports

### `App.tsx`

| Export | Kind | Description |
| --- | --- | --- |
| `default` | function | Root application component. Defines the full react-router-dom v7 route tree for public and admin pages. |

### `main.tsx`

_No public exports._
