# Maintainability Review — `canilo` (Vite + React + TypeScript)


## 1. Code repetition and duplication

### 1.1 Four full pages duplicated and shipped as dead weight — **Critical**

[src/react-app/pages/DogsListPage.tsx](src/react-app/pages/DogsListPage.tsx) (662 lines), [src/react-app/pages/DogDetailPage.tsx](src/react-app/pages/DogDetailPage.tsx) (644 lines), [src/react-app/pages/CatsListPage.tsx](src/react-app/pages/CatsListPage.tsx) (655 lines), [src/react-app/pages/CatDetailPage.tsx](src/react-app/pages/CatDetailPage.tsx) (632 lines) are near-clones of [src/react-app/pages/AnimaliListPage.tsx](src/react-app/pages/AnimaliListPage.tsx) and [src/react-app/pages/AnimalDetailPage.tsx](src/react-app/pages/AnimalDetailPage.tsx). Not one of them is imported in [src/react-app/App.tsx](src/react-app/App.tsx) — the only routes use `AnimaliListPage` and `AnimalDetailPage`. ~2,500 lines of dead, divergent UI sitting in the repo, with their own copy of `PawIcon`, `formatAge`, `CheckIcon`, `XIcon`, `SkeletonCard`, `FilterBar`, `FilterGroups`, `WhatsAppCTA`, etc.

- **Why a problem:** Anyone fixing a bug in `AnimalDetailPage` will not propagate it to the four dead twins. The next developer will waste an hour figuring out whether they're live. They aren't.
- **Cost:** Massive cognitive load, lint/typecheck noise, larger code-search hits, bloated PRs.
- **Refactor:** `git rm` all four files plus `src/lib/mock-cats.ts` (its only consumers are the two dead Cat pages — see §2.1).
- **Severity:** Critical.

### 1.2 `formatAge` defined in 8 separate files — **High**

[AnimalDetailPage.tsx:13](src/react-app/pages/AnimalDetailPage.tsx#L13), [AnimaliListPage.tsx:8](src/react-app/pages/AnimaliListPage.tsx#L8), [LandingPage.tsx:18](src/react-app/pages/LandingPage.tsx#L18), [AdminManageDogsPage.tsx:23](src/react-app/pages/admin/AdminManageDogsPage.tsx#L23) — plus the four dead pages. Even the `AdminManageDogsPage` variant uses a *different* short format (`{years}a {months}m`) than the public one (full Italian inflection). That divergence already creates inconsistent UX.

- **Refactor:** Move to `src/lib/format.ts` (`formatAge`, `formatDate`). Take the AdminManageDogsPage short form as a `formatAgeShort` companion if it's really intentional. Delete the seven copies.
- **Severity:** High.

### 1.3 `fmtDate(iso)` reinvented in three places — **High**

Identical 3-line `dd-mm-yyyy` helper at [worker/index.ts:613](src/worker/index.ts#L613), [AdminStatsPage.tsx:24](src/react-app/pages/admin/AdminStatsPage.tsx#L24), [AdminManageDogsPage.tsx:18](src/react-app/pages/admin/AdminManageDogsPage.tsx#L18). Worker can't import from React app, fair — but the two React-side copies should live in the same `lib/format.ts`.

- **Severity:** High.

### 1.4 The Excel export logic exists *twice*, in two languages of the stack — **Critical**

[src/worker/index.ts:480-711](src/worker/index.ts#L480-L711) (`/api/admin/backup`) and [src/react-app/pages/admin/AdminStatsPage.tsx:204-322](src/react-app/pages/admin/AdminStatsPage.tsx#L204-L322) (`exportExcel`) produce essentially the same workbook: `Riepilogo`, `Visite giornaliere`, `Cani`, `Gatti`. Same headers, same column widths array, same `animalToRow` function, same `historyStr` rendering. The drift has already started — backup uses all-time stats; the page uses the filter range.

- **Why a problem:** Two implementations of one report. Change the "Animali disponibili" label and you'll fix it in one place. The README of `AdminBackupPage` even says it is "mirrors the export in AdminStatsPage" — a self-confessed duplicate.
- **Refactor:** Move the headers, column widths, and `animalToRow` into a shared module the worker imports. Both call sites just provide the date range and totals. (`xlsx` already runs in both contexts.)
- **Severity:** Critical.

### 1.5 Mock cats data copy-pasted between worker and lib — **High**

[src/worker/index.ts:67-73](src/worker/index.ts#L67-L73) (`MOCK_CATS_SEED`) is the same five-cat array as [src/lib/mock-cats.ts:31-147](src/lib/mock-cats.ts#L31-L147) (`MOCK_CATS`). The worker variant is live (it seeds KV); the lib variant is consumed only by the dead Cat pages.

- **Refactor:** Delete `src/lib/mock-cats.ts` entirely once the dead pages are removed (§1.1).
- **Severity:** High.

### 1.6 `SectionCard` defined twice, `Toast` defined twice — **High**

- [DogFormComponents.tsx:17](src/react-app/components/admin/DogFormComponents.tsx#L17) exports `SectionCard` (white card with `#1e3a5f` title). [AdminUsersPage.tsx:5](src/react-app/pages/admin/AdminUsersPage.tsx#L5) re-defines its own `SectionCard` with a slightly different border/padding. Same name, divergent styling.
- [DogFormComponents.tsx:307](src/react-app/components/admin/DogFormComponents.tsx#L307) exports `Toast`. [AdminManageDogsPage.tsx:118](src/react-app/pages/admin/AdminManageDogsPage.tsx#L118) defines its *own* `Toast`. Same name. Same prop shape. Different paddings and shadows.
- **Refactor:** Promote the `DogFormComponents.tsx` versions to a real shared module (e.g. `src/react-app/components/ui/`), delete the local copies.
- **Severity:** High.

### 1.7 `PawIcon` defined inline in 7 page files — **Medium**

[grep result above](src/react-app/pages/AnimalDetailPage.tsx#L19): 7 identical SVG arrow-function components. There's no `src/react-app/components/icons/` despite the project having that exact problem solved a thousand other times.

- **Refactor:** `src/react-app/components/icons/index.tsx` exporting `PawIcon`, `HeartIcon`, `CheckIcon`, `XIcon`, `WhatsAppIcon`, `InstagramIcon`, `FacebookIcon`, `MapPinIcon`, `ChevronDownIcon`, the menu/close hamburger icons in `Navbar.tsx`, plus the burger from `AdminLayout.tsx`. None of them are clickable — they're all decorative SVGs.
- **Severity:** Medium.

### 1.8 `InstagramIcon` / `FacebookIcon` duplicated — **Medium**

Footer and ContactPage each declare their own copies: [Footer.tsx:4](src/react-app/components/layout/Footer.tsx#L4), [Footer.tsx:14](src/react-app/components/layout/Footer.tsx#L14), [ContactPage.tsx:18](src/react-app/pages/ContactPage.tsx#L18), [ContactPage.tsx:28](src/react-app/pages/ContactPage.tsx#L28). Subset of §1.7.

### 1.9 `AdminAddDogPage` and `AdminEditDogPage` are 90% the same form — **Critical**

[AdminAddDogPage.tsx](src/react-app/pages/admin/AdminAddDogPage.tsx) (473 lines) and [AdminEditDogPage.tsx](src/react-app/pages/admin/AdminEditDogPage.tsx) (544 lines) share, byte-for-byte:

- The 13 individual `useState` field declarations (animalType, name, breed, ageYears, ageMonths, sex, size, ageCategory, isVaccinated, isSterilized, isMicrochipped, selectedTags, customTags, customTag, description, arrivalDate).
- `handleFilesSelected` — only the cap (`10 - mediaItems.length` vs `10 - totalExisting`) differs.
- `handleMoveUp`/`handleMoveDown` reorder logic — identical.
- `handleToggleTag`, `handleAddCustomTag`, `handleRemoveCustomTag` — *literally identical text*.
- `fieldLabel`, `inputStyle`, `pillToggle` — *literally identical text*.
- The "Tipo di animale" / "Informazioni base" / "Salute" / "Personalità" / "Descrizione" / "Data arrivo" `SectionCard` JSX trees — identical save for two placeholder strings (`"Es. Fido"` vs `"Es. Luna"`, `"Es. Labrador"` vs `"Es. Meticcio"`).

- **Why a problem:** Two giant forms that must stay perfectly in sync. They already diverge: AddPage groups Anni/Mesi inside one `fieldLabel("Età")` block; EditPage uses two separate `fieldLabel("Anni") / fieldLabel("Mesi")`. The "Età"/"Anni/Mesi" copy difference is invisible drift that nobody intended.
- **Refactor:** Extract a `DogForm` component (or hook + component pair) that owns all scalar state, validation, and JSX. Add/Edit pages reduce to ~80 lines each — they load initial state, render `<DogForm initialState={...} onSubmit={...}/>`, and post-success behaviors. `fieldLabel`, `inputStyle`, `pillToggle` move into `DogFormComponents.tsx` next to `SectionCard`/`Toggle`/`MediaUploader`.
- **Severity:** Critical.

### 1.10 Hardcoded design tokens (colors, paddings) repeated everywhere — **High**

The project ships a full token system in [index.css:9-141](src/react-app/index.css#L9-L141) (`--color-primary`, `--color-text-primary`, etc.) — and most admin pages ignore it and inline raw hex values:

- `#1e3a5f` appears 74 times across 12 files.
- `AdminManageDogsPage.tsx` alone has 34 occurrences of `#1e3a5f`/`#dc2626`/`#6b7280`/`#d1d5db`/`#f5f0eb`/`#16a34a`.
- Public pages mostly use `var(--color-*)`; admin pages don't. Two visual systems.

- **Why a problem:** The token system exists so a theme change is a one-line edit. Today it requires touching a dozen files. If branding changes, the admin area drifts visually.
- **Refactor:** Either retrofit admin pages to use the CSS variables and built-in utility classes (`.btn`, `.btn-primary`, `.card`, `.input`, `.pill`) defined in [index.css:278-473](src/react-app/index.css#L278-L473) — which today are entirely unused — or admit the token system is aspirational and delete the unused utility classes. Pick one. The current state is the worst of both.
- **Severity:** High.

### 1.11 Status-color logic duplicated — **Medium**

Status pill background/foreground color is computed inline in [AnimaliListPage.tsx:81-118](src/react-app/pages/AnimaliListPage.tsx#L81-L118) (disponibile / riservato branches), [AnimalDetailPage.tsx:180-199](src/react-app/pages/AnimalDetailPage.tsx#L180-L199) (full ternary chain), and [AdminManageDogsPage.tsx:73-77](src/react-app/pages/admin/AdminManageDogsPage.tsx#L73-L77) (`Record<Dog["status"], string>`). Three implementations, three slightly different choices.

- **Refactor:** Extend `STATUS_LABELS` in [src/lib/constants.ts](src/lib/constants.ts) with `STATUS_COLORS` and a `<StatusBadge>` component that everyone uses. The AdminManageDogsPage version is the closest to right.
- **Severity:** Medium.

### 1.12 "Cane vs Gatto" pill styling duplicated — **Medium**

The amber/blue pill (`background: dog.animal === "gatto" ? "#f0f4ff" : "#fff7ed"`, `color: ...3b5bdb / c2410c`) appears verbatim in [AnimaliListPage.tsx:179-191](src/react-app/pages/AnimaliListPage.tsx#L179-L191), [AnimalDetailPage.tsx:246-260](src/react-app/pages/AnimalDetailPage.tsx#L246-L260), [AdminManageDogsPage.tsx:488-499](src/react-app/pages/admin/AdminManageDogsPage.tsx#L488-L499), [AdminManageDogsPage.tsx:609-618](src/react-app/pages/admin/AdminManageDogsPage.tsx#L609-L618). Same problem as 1.11.

### 1.13 Responsive `window.innerWidth` listener pattern repeated 8 times — **Medium**

The exact `useState(window.innerWidth >= 768) + addEventListener("resize")` pattern lives in 8 components (search above). And it does the wrong thing under SSR — every component will throw if rendered outside a browser, though Vite SPA mode hides that.

- **Refactor:** Single `useIsWide(breakpoint = 768)` hook in `src/react-app/hooks/useIsWide.ts`. Or just use CSS media queries — the project already has them in [Navbar.css:144-154](src/react-app/components/layout/Navbar.css#L144-L154).
- **Severity:** Medium.

### 1.14 Visitor / contact tracking helpers split between two layers inconsistently — **Medium**

[AuthContext.tsx:45-79](src/react-app/contexts/AuthContext.tsx#L45-L79) bypasses [src/lib/api.ts](src/lib/api.ts) and does raw `fetch("/api/auth/login", ...)`. Everything else routes through `api.ts`. Either the API client is the seam or it isn't.

---

## 2. Dead code

### 2.1 Confirmed unused files

| File | LOC | Evidence |
| --- | --- | --- |
| [src/react-app/pages/DogsListPage.tsx](src/react-app/pages/DogsListPage.tsx) | 662 | Not imported in `App.tsx`; only self-references. |
| [src/react-app/pages/DogDetailPage.tsx](src/react-app/pages/DogDetailPage.tsx) | 644 | Not imported. |
| [src/react-app/pages/CatsListPage.tsx](src/react-app/pages/CatsListPage.tsx) | 655 | Not imported. |
| [src/react-app/pages/CatDetailPage.tsx](src/react-app/pages/CatDetailPage.tsx) | 632 | Not imported. |
| [src/lib/mock-cats.ts](src/lib/mock-cats.ts) | 147 | Only imported by the dead Cat pages. |
| [src/react-app/App.css](src/react-app/App.css) | 45 | Not imported by `main.tsx` or anywhere; classes `.logo`/`.read-the-docs` are Vite template leftovers. |
| [src/react-app/assets/Cloudflare_Logo.svg](src/react-app/assets/Cloudflare_Logo.svg), `hono.svg`, `react.svg` | — | No `import` references; classic Vite template residue. |
| [project-structure.txt](project-structure.txt) | 134 | Out of date (references `AdminDashboard.tsx`, no `AnimaliListPage`). |

Total dead React/lib code: **≈ 2,800 lines**. Severity: **Critical**.

### 2.2 Dead exports

- `adminGetAllDogs` ([api.ts:232](src/lib/api.ts#L232)), `adminSaveDog` ([api.ts:245](src/lib/api.ts#L245)), `adminDeleteDog` ([api.ts:296](src/lib/api.ts#L296)) — not imported anywhere except the auto-generated README. The admin worker routes exist (`PUT /api/admin/dogs/:id`, `DELETE /api/admin/dogs/:id`) and are called via `adminUpdateDog` and `removeDog` instead, so these helpers are orphaned. **High.**
- `storeToken` and `clearStoredToken` from [api.ts:41,45](src/lib/api.ts#L41-L45) — never imported by anything; `AuthContext.tsx` declares its *own* copies. **High.**
- `getStoredToken` from `api.ts` is used only inside `api.ts` itself; the exported form is dead. **Medium.**
- `Banner` re-export from [api.ts:2](src/lib/api.ts#L2) and again from [kv.ts:3](src/lib/kv.ts#L3) — pointless, all consumers import the real `Banner` from those modules anyway. **Low.**

### 2.3 Dead CSS

The entire utility kit in [index.css:278-473](src/react-app/index.css#L278-L473) — `.btn`, `.btn-primary`, `.btn-secondary`, `.btn-whatsapp`, `.btn-ghost`, `.btn-sm`, `.btn-lg`, `.btn-icon`, `.input`, `.textarea`, `.select`, `.card`, `.card-hover`, `.pill`, `.pill-*` — is **never referenced by `className`** anywhere in `src/`. The components instead use inline `style={{}}` literals everywhere. **High.**

`.container` and `.sr-only` and `.step-card` are referenced (3 uses); the rest is dead.

### 2.4 Dead/stale README pointers

[src/react-app/pages/admin/README.md](src/react-app/pages/admin/README.md) documents an `AdminDashboard.tsx` that does not exist. The `/admin` index route in [App.tsx:71](src/react-app/App.tsx#L71) now uses `<AdminManageDogsPage />`. The manual section above the auto-generated marker is stale.

### 2.5 Legacy redirects

[App.tsx:59-64](src/react-app/App.tsx#L59-L64) redirects `/animali`, `/animali/:id`, `/cani`, `/cani/:id`, `/gatti`, `/gatti/:id` to `/adotta`. Fine if there are inbound links; suspicious if the site was never live under those URLs. Worth checking analytics before removing, but these need a deletion date in the code (a comment) or a feature flag — they'll quietly accumulate forever.

### 2.6 `MOCK_CATS_SEED` will run forever, then never again

[worker/index.ts:75-86](src/worker/index.ts#L75-L86) seeds 5 fake cats once per KV instance via the `cats:seeded` flag. If this was a demo crutch, it's a permanent landmine in production data. **Medium.**

---

## 3. Data structures & state management

### 3.1 The string-union dog shape declared 5+ times — **High**

The `"piccolo" | "medio" | "grande"` union appears in [types.ts:21](src/lib/types.ts#L21), [api.ts:159](src/lib/api.ts#L159), [api.ts:260](src/lib/api.ts#L260), [worker/index.ts:354](src/worker/index.ts#L354), [mock-cats.ts:15](src/lib/mock-cats.ts#L15), and as `useState` generic parameters in both admin form pages. Same story for `"cucciolo" | "adulto" | "anziano"` and `"disponibile" | "riservato" | "adottato"`.

Worse, `CreateDogPayload` ([api.ts:152-168](src/lib/api.ts#L152-L168)) and `UpdateDogPayload` ([api.ts:253-271](src/lib/api.ts#L253-L271)) are both essentially `Omit<Dog, "id" | "primaryMediaKey" | "createdAt" | "updatedAt" | "statusHistory">` plus a status field. They could be derived from `Dog` in one line each. Worker's inline JSON body type at [worker/index.ts:347-363](src/worker/index.ts#L347-L363) duplicates `CreateDogPayload` *again*.

- **Refactor:** Declare `type Size`, `type Sex`, `type AgeCategory`, `type Status` in [types.ts](src/lib/types.ts). Re-derive everywhere with `Dog["size"]`/`Size`. Replace `CreateDogPayload`/`UpdateDogPayload` with `Omit<Dog, "id" | ...>` aliases.
- **Severity:** High.

### 3.2 `Cat` interface that duplicates `Dog` minus one field — **High**

[mock-cats.ts:8-29](src/lib/mock-cats.ts#L8-L29) defines `Cat` as a manual copy of every `Dog` field except `animal`. Since `Dog.animal` already has both `"cane"` and `"gatto"` variants ([types.ts:14](src/lib/types.ts#L14)), `Cat` should not exist. It only does because the dead Cat pages exist. Goes away with §2.1.

### 3.3 `AuthState` + `AuthContextValue` split with no readers — **Low**

[AuthContext.tsx:17-27](src/react-app/contexts/AuthContext.tsx#L17-L27). `AuthState` is only used as the `useState` generic; it never escapes the module. Inline the four fields and stop pretending it's a public shape.

### 3.4 `statusHistory` mutation logic could be simpler — **Medium**

[worker/index.ts:267-282](src/worker/index.ts#L267-L282) `applyStatusChange`: derives `beforeLast` as `history[history.length - 2]?.status ?? "disponibile"`. The fallback to `"disponibile"` is a guess — if `history` has exactly one entry, beforeLast becomes a literal string the dog never had. A reversal that flips an early-life dog back to disponibile within 12h will silently *pop* a history entry that should stay. Document the invariant or rewrite.

### 3.5 `featured` in LandingPage shuffles on mount instead of being a deterministic pick — **Low**

[LandingPage.tsx:158-168](src/react-app/pages/LandingPage.tsx#L158-L168) shuffles `dogs.filter(...).sort(() => Math.random() - 0.5)` every render. `Math.random() - 0.5` is a famously biased shuffle, and the only requirement here is "4 disponibili". Use `slice(0, 4)` with stable insertion order, or a real Fisher–Yates if randomness matters.

### 3.6 `statusOrder` shadow-declared inside the render function — **Low**

[AnimaliListPage.tsx:517](src/react-app/pages/AnimaliListPage.tsx#L517) declares `statusOrder` on every render. It's referenced inside a `useMemo` but never listed as a dep — works only because it's a literal. Move it to module scope.

---

## 4. React-specific issues

### 4.1 Components that are too large — **High**

- `AdminManageDogsPage.tsx` — 692 lines, single component renders desktop table *and* mobile card list in one tree.
- `AdminStatsPage.tsx` — 741 lines, includes a custom hook, an Excel-export function with 12 arguments, and the page.
- `AdminEditDogPage.tsx` — 544 lines.
- `AdminAddDogPage.tsx` — 473 lines.
- `LandingPage.tsx` — 652 lines of inline JSX with no extracted sections.
- `InstagramGenerator.tsx` — 386 lines of inline style mega-modal with caption builder embedded.

Splitting suggestions:

- `AdminManageDogsPage` → split into `DogsTableDesktop`, `DogsListMobile`, and a `useDogs()` hook.
- `AdminStatsPage` → move `exportExcel` and `useStats` to neighbouring files; the page itself shouldn't know that xlsx exists.
- `LandingPage` → `Hero`, `StatsStrip`, `HowItWorks`, `FeaturedDogs`, `Cta`, `Map` — each currently a fenced comment, so the cuts are obvious.

### 4.2 `pillToggle` returns JSX from a per-render function — **Medium**

Both admin form pages call `pillToggle("Cane", animalType === "cane", () => setAnimalType("cane"))` for every chip. Each call allocates a new arrow function and re-creates the JSX. Promote to a real component (`<Pill active={…} onClick={…}>Cane</Pill>`) once it's extracted from §1.9.

### 4.3 Style objects built per render — **Medium**

Many pages declare `const inputStyle = {...}` and `const sectionCard = {...}` *inside the render function*, then spread them into hundreds of elements. Each render re-allocates objects, defeating React's prop-equality fast paths. Hoist to module scope (where the types allow).

### 4.4 Hover handlers re-attached on every render — **Low**

`onMouseEnter={(e) => (e.currentTarget.style.color = ...)}` patterns are everywhere ([Footer.tsx:91-92](src/react-app/components/layout/Footer.tsx#L91-L92), etc.). This is what CSS `:hover` exists for. The project already uses `Navbar.css` and `index.css`, so this is willful.

### 4.5 `useEffect` dep arrays correct but logic is repeated — **Medium**

`getAllDogs()`/`getSiteConfig()`/`getBanner()` calls inside `useEffect` are scattered. Three pages do the exact same `getSiteConfig().then(setConfig).catch(()=>{})` dance. A `useSiteConfig()` hook eliminates the noise.

### 4.6 Folder organisation: 5 top-level pages and an `admin/` subfolder — **Medium**

`pages/` mixes 7 public pages with an `admin/` subfolder. Move public pages under `pages/public/` for symmetry, or hoist Admin pages into their own feature folder. The dead Dog/Cat pages currently pollute discovery — file count drops from 16 to 12 once they're gone, which already helps.

### 4.7 `InstagramGenerator` is "for dogs" but used for cats — **Medium**

[InstagramGenerator.tsx:40-71](src/react-app/components/InstagramGenerator.tsx#L40-L71) builds captions like "Sono un cane" / "#canegrandiadozione" / `#canemascchio` (sic — typo). It receives `dog: Dog`, but admin pages pass cats through it too because cats are stored as `Dog` records with `animal: "gatto"`. The caption builder doesn't branch on `dog.animal`. Cats get dog hashtags. Also: `#canemascchio` is misspelt — it should be `#canemaschio`.

### 4.8 `AdminLayout` flashes content on mount — **Low**

[AdminLayout.tsx:18](src/react-app/components/layout/AdminLayout.tsx#L18) reads `window.innerWidth` at mount; the layout will mount mobile/desktop based on that *before* `useEffect` adjusts. SSR-unsafe. If the project never SSRs, fine — but again, that contract isn't written down.

### 4.9 `Banner` component reads `sessionStorage` during state initializer — **Low**

[Banner.tsx:9](src/react-app/components/Banner.tsx#L9) — fine for CSR; would be a runtime error in SSR. Document or convert to `useEffect`.

---

## 5. TypeScript issues

### 5.1 `any`/loose-typing audit — **Low (good)**

I searched for `: any` and `as any` — none. That's the one thing this codebase does properly.

### 5.2 Redundant type re-exports — **Low**

[kv.ts:2-3](src/lib/kv.ts#L2-L3) re-exports `Dog` and `Banner`; [api.ts:2](src/lib/api.ts#L2) re-exports `Banner`. Both are imported directly from `types.ts` everywhere else. Delete the re-exports.

### 5.3 `SiteConfig` declared twice — **High**

Once in [config/site.config.ts:24-41](config/site.config.ts#L24-L41) (worker side), once in [api.ts:9-17](src/lib/api.ts#L9-L17) (client side), with the documented justification "redefined here so the React app does not import from the worker-side config module." Fair concern but the *contents are not validated to match*. If you add a field to one, the other silently goes stale.

- **Refactor:** Move `SiteConfig` to `src/lib/types.ts`; both client and worker import from there. The `config/site.config.ts` `SiteEnv` reading logic stays worker-side, but the *shape* shouldn't be duplicated.

### 5.4 `applyStatusChange` returns the full `Dog` instead of a partial diff — **Low**

[worker/index.ts:267-282](src/worker/index.ts#L267-L282). Caller then merges via `withHistory.statusHistory`, throwing the rest away ([worker/index.ts:429](src/worker/index.ts#L429)). Either return just `statusHistory + status + updatedAt`, or have the caller use the full returned object. Right now it's a half-merge.

### 5.5 The "no-unused-vars" ESLint disable — **Low**

[worker/index.ts:420](src/worker/index.ts#L420) `const { statusHistory: _ignored, ...bodyWithoutHistory } = body` carries a per-line `// eslint-disable-next-line` directive. Configure the rule for `_`-prefixed names once in `eslint.config.js` and drop these directives.

### 5.6 Hard-coded magic strings in route handling — **Low**

[AdminStatsPage.tsx:369-371](src/react-app/pages/admin/AdminStatsPage.tsx#L369-L371) and [worker/index.ts:574-577](src/worker/index.ts#L574-L577) both maintain identical `if-else` chains: `/adotta/`, `/animali/`, `/cani/`. Two places, one constant should drive both.

---

## 6. Architecture & maintainability concerns

### 6.1 Auth client logic lives in three places — **High**

- `src/lib/api.ts` declares `TOKEN_KEY`, `getStoredToken`, `storeToken`, `clearStoredToken`, `authFetch`, `authFetchJSON`.
- `src/react-app/contexts/AuthContext.tsx` redeclares the same token storage trio under `STORAGE_KEY` and calls raw `fetch()` for `login`/`logout`/`me`.
- `AdminLoginPage` uses the context.

Two implementations of identical token storage, addressed by different names, in the same repo. The API client (`authFetchJSON`) is invisible to the auth context.

- **Refactor:** AuthContext should call `api.login()` / `api.logout()` / `api.me()`; `api.ts` should own the single token-storage trio.
- **Severity:** High.

### 6.2 Shelter info exists in two source-of-truth files — **High**

- [config/site.config.ts:64-71](config/site.config.ts#L64-L71) holds "Canile Sanitario Bari" / address / city as **worker fallbacks**.
- [src/lib/shelter.ts:9-13](src/lib/shelter.ts#L9-L13) holds the *same* "Canile Sanitario Bari" / address / city as **client-side static constants** with the explanation: "Static values live here so they don't require an API roundtrip and aren't lost if the worker is unavailable."

The values are duplicated by design — but they're not synced. If the env-config changes the shelter name, the footer/contact page still says the old name (they read from `SHELTER_INFO`, not `getSiteConfig()`). The Landing page reads both ([LandingPage.tsx:170-173](src/react-app/pages/LandingPage.tsx#L170-L173)) and falls back from one to the other inconsistently.

- **Refactor:** Pick one source. Either (a) the worker config is authoritative and the client always calls `getSiteConfig()` (accepting one async hop); or (b) the static constants are authoritative and the worker's `getSiteConfig` reads from them too. The current arrangement guarantees drift.
- **Severity:** High.

### 6.3 Worker's `index.ts` is doing too much — **High**

805 lines, includes:

- Password hashing (`generateSalt`, `hashPassword`, `verifyPassword`).
- Bootstrap (`bootstrapAuth`).
- Mock data + seeding.
- Auth middleware + admin middleware.
- 25 routes.
- Status-history domain logic (`applyStatusChange`).
- A 230-line ZIP+Excel backup endpoint with two inline helper functions (`toSlug`, `uniqueFolderNames`).

Split into `worker/auth.ts`, `worker/password.ts`, `worker/seed.ts`, `worker/routes/{dogs,banner,stats,users,backup}.ts`, `worker/services/dog-history.ts`. The router file should be ~80 lines.

### 6.4 Worker authorization is fragmented — **High**

[worker/index.ts:393](src/worker/index.ts#L393) applies `requireAuth` to `/api/admin/*`. But the protected mutation routes outside `/api/admin/` (`PATCH /api/dogs/:id`, `DELETE /api/dogs/:id`, `PUT /api/banner`, `POST /api/imagesVideo/upload`, `POST /api/dogs`) attach `requireAuth` per-route. Adding a new public mutation will probably get authorization wrong. Group writes under `/api/private/*` (or similar) and apply `requireAuth` once.

### 6.5 Token storage key & visitor ID key reinvented per file — **Medium**

`canilo_auth_token` and `canilo_visitor_id` are spelled out as string literals in `api.ts` and `AuthContext.tsx` independently. One place should own them.

### 6.6 The hard-coded `"admin"` super-user is the only authority model — **Medium**

[worker/index.ts:118](src/worker/index.ts#L118) (`requireAdmin`), [worker/index.ts:752,762,780](src/worker/index.ts#L752), [AuthContext.tsx:49,73](src/react-app/contexts/AuthContext.tsx#L49). Username string equality is the auth model. Add a `role` field to `UserRecord` before someone names their personal account "admin" by accident, or before the admin password is leaked and "delete the admin account" becomes a remediation step (which the worker explicitly forbids at line 780).

### 6.7 Catch-all redirect masks bugs — **Medium**

[worker/index.ts:803](src/worker/index.ts#L803) `app.all("*", (c) => c.redirect("/", 302))`. Anything that the worker doesn't handle becomes a 302 to root. In an SPA this is fine for HTML routes, but it also catches mis-typed API endpoints — `/api/typo` returns 302 to `/` instead of 404. Debugging frontend↔backend integration becomes guesswork.

### 6.8 Excel export logic in the worker — **Medium**

[worker/index.ts:625-701](src/worker/index.ts#L625-L701) pulls `xlsx` into the worker bundle. `xlsx` is a heavyweight library that adds ~250KB to the Worker. If the backup endpoint runs once a month, consider generating CSV server-side and converting client-side, or move the workbook construction to the React side and have the worker stream raw JSON.

---

## 7. Naming and organization

### 7.1 The duplicate Dog/Cat pages teach future maintainers a wrong layering — **High**

`AnimalDetailPage` is the live one, but its name is the *least* searchable. Anyone grep-ping `Dog` finds 90% hits in dead files. Killing the dead files (§2.1) fixes this for free.

### 7.2 `lib/` vs `react-app/` boundaries are fuzzy — **Medium**

`src/lib/` hosts: API client, KV (worker), constants, types, shelter constants, mock data. Three of those are React-only (api.ts, constants.ts, shelter.ts), one is worker-only (kv.ts), one is shared (types.ts), one is dead (mock-cats.ts). Splitting `src/lib/` into `src/shared/`, `src/lib/client/`, `src/lib/server/` would make the layering legible.

### 7.3 `STATUS_LABELS`/`SIZE_LABELS`/`SEX_LABELS` live in [constants.ts](src/lib/constants.ts), but business strings ("Maschio"/"Femmina") are also hard-coded next to them — **Low**

[AdminStatsPage.tsx:285](src/react-app/pages/admin/AdminStatsPage.tsx#L285) and [worker/index.ts:675](src/worker/index.ts#L675) inline `dog.sex === "M" ? "Maschio" : "Femmina"` instead of using `SEX_LABELS[dog.sex]`. Same labels exist; nobody used them. The point of `constants.ts` is wasted.

### 7.4 Routes live under three Italian aliases — **Low**

`/cani`, `/gatti`, `/animali`, `/adotta`. The chosen canonical is `/adotta` but the backup endpoint and stats slicing must still understand the three legacy prefixes ([worker/index.ts:574-577](src/worker/index.ts#L574-L577), [AdminStatsPage.tsx:369-371](src/react-app/pages/admin/AdminStatsPage.tsx#L369-L371)). Document a sunset date.

### 7.5 `docs/config/README.md` exists for one file — **Low**

Documents an empty section. If you keep generating per-folder READMEs auto-magically, you'll keep producing this kind of single-export noise.

---

## Executive Summary

The codebase is a 2-3 week sprint away from being half its current size and twice as maintainable. Three categories dominate the technical debt:

1. **Forked code that nobody deleted.** Four full public pages (DogsListPage, DogDetailPage, CatsListPage, CatDetailPage), one mock data file, one CSS file, and three exported API helpers add up to roughly 2,800 lines that are never imported by `App.tsx`. Every developer who searches for `formatAge` or `Dog` interface gets four extra hits to triage.
2. **Two-versions-of-everything pattern.** `SectionCard`, `Toast`, `formatAge`, `fmtDate`, `PawIcon`, `InstagramIcon`, the token storage trio, `SiteConfig`, the Excel-export workbook, mock-cats data, the shelter address — each lives in two or more files. Drift has already started in several of them (e.g. `AdminManageDogsPage`'s shorter `formatAge`, `AdminUsersPage`'s alternate `SectionCard`).
3. **A token system that no one uses inside `admin/`.** The project ships a design system in CSS variables and utility classes, then the admin half of the app ignores it and inlines `#1e3a5f` 74 times across 12 files. Either commit to the system or delete the unused half.

Underneath that: two 500+ line admin form pages that are 90% the same; one 800-line worker file mixing routing, password crypto, seeding, and Excel generation; and an auth context that bypasses the API client to call `fetch` directly. None of these are emergencies, but they compound — each new feature has to pick which existing pattern to follow and risks adding a third.

---

## Quick Wins

Each fits inside a 1-hour PR. Ordered by impact-to-effort ratio.

1. **Delete the four dead pages + `mock-cats.ts` + `App.css`.** Confirmed via `grep`. Removes ~2,800 lines. (≤15 min.)
2. **Delete dead exports from `src/lib/api.ts`:** `adminGetAllDogs`, `adminSaveDog`, `adminDeleteDog`, `storeToken`, `clearStoredToken`, and the redundant `Banner` re-export. (≤10 min.)
3. **Stop redeclaring token storage:** delete the `getStoredToken/storeToken/clearStoredToken` trio from `AuthContext.tsx`; import from `api.ts`. (≤15 min.)
4. **Move `formatAge`, `fmtDate` to `src/lib/format.ts`** and import from the four live consumers. (≤30 min.)
5. **Move `PawIcon` (and friends) to `src/react-app/components/icons.tsx`.** Replace the 7 inline copies. (≤45 min.)
6. **Delete `src/react-app/App.css` references and `assets/{react,hono,Cloudflare_Logo}.svg`.** Vite template residue. (≤10 min.)
7. **Refresh `project-structure.txt`** or delete it entirely — it's already lying. (≤5 min.)
8. **Fix the `#canemascchio` typo** in [InstagramGenerator.tsx:83](src/react-app/components/InstagramGenerator.tsx#L83). (≤2 min.)
9. **Delete the unused CSS utility classes** in `index.css:278-473` (or alternatively start using them — but right now they're pure cost). Decide and act. (≤20 min.)

---

## High-Impact Refactors

Each is a multi-hour change that pays back over months.

1. **Extract `DogForm` component.** Collapses `AdminAddDogPage` + `AdminEditDogPage` from 1,017 lines to ~250. Eliminates §1.9 drift. Move `fieldLabel`, `inputStyle`, `pillToggle`, and the six `SectionCard` JSX blocks into the new component. Effort: ~4-6h.
2. **Unify the Excel workbook generator** between worker's `/api/admin/backup` and `AdminStatsPage`'s `exportExcel`. Single module exports `buildWorkbook(opts)`. Effort: ~3h.
3. **Promote `SectionCard`/`Toast` to a `components/ui/` module** and delete the AdminUsersPage and AdminManageDogsPage local copies. Effort: ~1.5h.
4. **Consolidate `SiteConfig` and shelter info** into one source of truth. Eliminate the `SHELTER_INFO` static constants or eliminate the worker fallback defaults; the React app should read from `getSiteConfig()` once via a `useSiteConfig()` hook. Effort: ~3h.
5. **Split the worker into routes/services.** `worker/auth.ts`, `worker/seed.ts`, `worker/routes/*.ts`, `worker/services/dog-history.ts`. Effort: ~4h.
6. **Adopt the CSS token system in admin pages** (or delete the utility classes). 74 occurrences of `#1e3a5f` is a 1-2h sed-and-test job once you commit. Effort: ~2h.
7. **Replace inline JS responsive checks with CSS media queries** where possible; otherwise a `useIsWide()` hook. Effort: ~2h.
8. **Make the `InstagramGenerator` cat-aware** or rename it `DogInstagramGenerator` and add a separate cat variant. Right now cats get dog-only hashtags. Effort: ~1h.

---

## Dead Code Removal Candidates

Prioritized; each can be removed standalone after a one-line `grep` sanity check.

| # | Path | Type | LOC | Risk |
| --- | --- | --- | --- | --- |
| 1 | `src/react-app/pages/DogsListPage.tsx` | File | 662 | None — unrouted. |
| 2 | `src/react-app/pages/DogDetailPage.tsx` | File | 644 | None. |
| 3 | `src/react-app/pages/CatsListPage.tsx` | File | 655 | None. |
| 4 | `src/react-app/pages/CatDetailPage.tsx` | File | 632 | None. |
| 5 | `src/lib/mock-cats.ts` | File | 147 | None after (1)–(4) removed. |
| 6 | `src/react-app/App.css` | File | 45 | None — unimported. |
| 7 | `src/react-app/assets/{Cloudflare_Logo,hono,react}.svg` | Files | — | None. |
| 8 | `src/lib/api.ts` — `adminGetAllDogs`, `adminSaveDog`, `adminDeleteDog` | Exports | ~25 | None — no callers. |
| 9 | `src/lib/api.ts` — `storeToken`, `clearStoredToken`, exported `getStoredToken` | Exports | ~15 | None — duplicates of AuthContext. |
| 10 | Unused CSS classes in `src/react-app/index.css:278-473` | CSS | ~195 | Verify no className references. |
| 11 | `project-structure.txt` | File | 134 | Stale; either delete or regenerate. |
| 12 | `prompts.txt` (25KB) at repo root | File | — | Looks like AI prompt scratch; verify before deleting. |

**Total safe removable:** ~2,800 lines of TS + ~195 lines of CSS + binary assets.

---

## Duplication Report (Ranked)

| Rank | Pattern | Locations | Lines duplicated | Severity |
| --- | --- | --- | --- | --- |
| 1 | `AdminAddDogPage` ↔ `AdminEditDogPage` form scaffolding (state, handlers, JSX, styles) | 2 files | ~700 | Critical |
| 2 | `AnimaliListPage` ↔ `DogsListPage` ↔ `CatsListPage` (dead) | 3 files | ~1,500 | Critical (dead) |
| 3 | `AnimalDetailPage` ↔ `DogDetailPage` ↔ `CatDetailPage` (dead) | 3 files | ~1,500 | Critical (dead) |
| 4 | Excel workbook construction in worker backup vs `AdminStatsPage.exportExcel` | 2 files | ~150 | Critical |
| 5 | Mock cats data in `worker/index.ts` vs `src/lib/mock-cats.ts` | 2 files | ~75 | High (dead half) |
| 6 | `formatAge` helper | 8 files | ~32 | High |
| 7 | Inline `PawIcon` SVG | 7 files | ~110 | Medium |
| 8 | Hardcoded `#1e3a5f` and friends | 12 files (74 occurrences) | n/a | High |
| 9 | `SectionCard` | 2 files | ~30 | High |
| 10 | `Toast` | 2 files | ~40 | High |
| 11 | `fmtDate` (`dd-mm-yyyy`) | 3 files | ~12 | High |
| 12 | `window.innerWidth >= 768` responsive hook | 8 files | ~120 | Medium |
| 13 | Status pill color logic | 3 files | ~30 | Medium |
| 14 | Animal-type pill (cane/gatto) styling | 4+ files | ~40 | Medium |
| 15 | `InstagramIcon` / `FacebookIcon` | 2 files | ~20 | Medium |
| 16 | Token storage (`getStoredToken`/`storeToken`/`clearStoredToken`) | 2 files | ~20 | High |
| 17 | `SiteConfig` interface | 2 files | ~10 | High |
| 18 | `CreateDogPayload` ≈ `UpdateDogPayload` ≈ worker's inline JSON type | 3 sites | ~50 | Medium |
| 19 | `"piccolo" \| "medio" \| "grande"` and friends | 8 sites | ~24 | High |

---

## Architecture Debt Report

The five problems most likely to bite, ordered by impact.

1. **Two implementations of auth-state and token storage** ([api.ts](src/lib/api.ts) vs [AuthContext.tsx](src/react-app/contexts/AuthContext.tsx)). Pick one. The current arrangement leaves an unused `authFetch` exported from the API client and an `AuthContext` that does raw `fetch()`.
2. **Worker is a monolith.** [worker/index.ts](src/worker/index.ts) at 805 lines holds routing, crypto, seeding, status-history domain logic, and a 230-line ZIP/Excel generator. Splitting along route boundaries pays compounding dividends — currently any change to admin requires reading the whole file.
3. **Backend↔frontend type sync is by copy-paste.** `SiteConfig`, `CreateDogPayload`, `UpdateDogPayload`, the size/sex/category unions, and the worker's inline JSON body type all duplicate the canonical `Dog` shape. There is no protection against divergence.
4. **Shelter data has two sources of truth** that *will* drift ([config/site.config.ts](config/site.config.ts) defaults vs [src/lib/shelter.ts](src/lib/shelter.ts) static constants). The Footer reads the static one; the Landing page sometimes reads the runtime one. Already inconsistent.
5. **Catch-all worker route hides API typos** ([worker/index.ts:803](src/worker/index.ts#L803)). `/api/typos` redirects to `/`, masking 404s. Tighten the catch-all to non-`/api/*` paths.

Minor but persistent:

- Admin pages ignore the design tokens.
- Inline `style={}` everywhere defeats CSS caching and code-splitting.
- The Vite template residue (`App.css`, Cloudflare/Hono SVGs) is still in the repo a year later.

---

## Maintainability Score

**4 / 10**

Justification:

- **+2** TypeScript is strict in practice; no `any`/`as any` slip-ups; types are mostly accurate. Domain types (`Dog`, `Banner`) are clear.
- **+1** The token-based design system in `index.css` is well-built — *if* it were used.
- **+1** Auto-generated README + docstring-check script reflect engineering discipline that the rest of the code does not honour.
- **−2** ~2,800 lines of confirmed dead, divergent UI ship in every build. New contributors will assume it's wired up.
- **−1** Two 500+ line form pages that are 90% copies of each other.
- **−1** Two parallel implementations of the same Excel workbook (worker + client).
- **−1** Design tokens exist but admin code uses raw hex everywhere; CSS utility classes exist but are never used.
- **−1** Auth token storage and `SiteConfig` shape duplicated across worker/client.
- **−1** Worker monolith mixes routing, crypto, domain logic, and a heavyweight Excel generator.

A determined day of cleanup (kill the dead pages, extract `DogForm`, unify Excel, consolidate auth) would lift the score to **7**. None of the problems are architecturally irrecoverable — they're symptoms of "ship first, refactor never". The bones of the project are reasonable.
