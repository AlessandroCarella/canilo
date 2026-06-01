# Canilo Maintainability Audit

I've read every source file under [src/](src/) plus the configuration and scripts. What follows is a clear-eyed report — assume every claim has a file path behind it.

---

## Implementation Decisions

The following clarifications were recorded before executing the fixes:

| Question | Decision |
|---|---|
| Hero broken copy | Replace with: "Il nostro rifugio accoglie cani e gatti in cerca di una casa amorevole." |
| `waUrl` prop in Hero | Add a WhatsApp CTA button (third button in the hero CTAs) |
| Backup `.xlsx` vs `.json` | Implement xlsx output in `backup.ts` (replace `statistiche.json` with `statistiche.xlsx`) |
| Large refactors | All four selected: A (useDogForm), B (Dog→Animal rename), C (decompose pages), F (AuthContext discriminated union) |

---

## 1. Code Repetition and Duplication

### 1.1 `DogThumbnail` and `ConfirmDialog` copy-pasted verbatim — **High**

[src/react-app/pages/admin/manage/DogsListMobile.tsx:29-53](src/react-app/pages/admin/manage/DogsListMobile.tsx#L29-L53) and [src/react-app/pages/admin/manage/DogsTableDesktop.tsx:30-54](src/react-app/pages/admin/manage/DogsTableDesktop.tsx#L30-L54) contain two **byte-for-byte identical** components (`DogThumbnail` differs only in a hard-coded `size` literal — 64 vs 48 — which should be a prop). Both files also share identical `selectStyle` and `actionBtn` `CSSProperties` objects at the top. Roughly **50 lines of duplication per file**, **100 lines total**.

- **Why it's a problem:** Two truths for one behaviour. Whoever edits the delete-confirmation copy or the thumbnail fallback will fix one and forget the other.
- **Cost:** Every UI tweak now requires touching two files. Compound interest grows with every change.
- **Refactor:** Extract `DogThumbnail`, `ConfirmDialog`, `selectStyle`, `actionBtn` into a sibling `manage/_shared.tsx` (or just inline the bodies in a single `DogsList` component that switches `<table>` vs `<div>` based on `isWide`).
- **Severity:** High.

### 1.2 Identical DELETE handler registered twice — **High**

[src/worker/routes/dogs.ts:48-56](src/worker/routes/dogs.ts#L48-L56) and [src/worker/routes/dogs.ts:147-155](src/worker/routes/dogs.ts#L147-L155) both register a DELETE for `/api/dogs/:id` and `/api/admin/dogs/:id` whose bodies are line-for-line identical (fetch, delete R2 media, delete dog). The duplication is gratuitous — they're both in `registerPrivateDogRoutes`, both behind `requireAuth`.

- **Refactor:** Pick one canonical path (`DELETE /api/admin/dogs/:id`), keep the other as a temporary redirect or remove it.
- **Severity:** High.

### 1.3 Privacy + Cookie policy pages share style objects and a magic string — **Medium**

[src/react-app/pages/public/PrivacyPolicyPage.tsx:1-30](src/react-app/pages/public/PrivacyPolicyPage.tsx#L1-L30) and [src/react-app/pages/public/CookiePolicyPage.tsx:1-42](src/react-app/pages/public/CookiePolicyPage.tsx#L1-L42) both declare `LAST_UPDATED = "22 maggio 2026"` as a top-level constant and define identical `sectionStyle`, `h2Style`, `pStyle` objects with hard-coded hex colours instead of using the design tokens used everywhere else (`var(--color-primary)` etc.).

- **Refactor:** Share a `LegalPageShell` component or at minimum a `legal-page.css`. The `LAST_UPDATED` string should live in one place.
- **Severity:** Medium.

### 1.4 Hard-coded Google Maps embed duplicated — **Medium**

[src/react-app/pages/public/landing/Map.tsx:7](src/react-app/pages/public/landing/Map.tsx#L7) and [src/react-app/pages/public/ContactPage.tsx:251](src/react-app/pages/public/ContactPage.tsx#L251) both embed `https://www.google.com/maps?q=41.1129183,16.7602744&output=embed` directly. The coordinates aren't tied to `SHELTER_INFO` or `SiteConfig`, so changing the shelter address means hunting them down.

- **Refactor:** A `<ShelterMap />` component reading coordinates from `SiteConfig` (or at minimum from `SHELTER_INFO`).
- **Severity:** Medium.

### 1.5 Three near-identical "pill button" style helpers — **Medium**

`Pill` and `chipStyle` in [src/react-app/components/admin/DogFormComponents.tsx:125-144](src/react-app/components/admin/DogFormComponents.tsx#L125-L144) and [src/react-app/components/admin/DogFormComponents.tsx:391-403](src/react-app/components/admin/DogFormComponents.tsx#L391-L403), `pillStyle` in [src/react-app/pages/public/AnimaliListPage.tsx:189-203](src/react-app/pages/public/AnimaliListPage.tsx#L189-L203), and `pillStyle` in [src/react-app/pages/admin/AdminManageDogsPage.tsx:49-52](src/react-app/pages/admin/AdminManageDogsPage.tsx#L49-L52) all produce visually similar selectable pills with hand-rolled "is-active" branching.

- **Refactor:** A single `<Pill active={…}>` component.
- **Severity:** Medium.

### 1.6 R2-key-to-thumbnail+paw-fallback pattern repeated 5× — **Medium**

The `primaryMediaKey ? <img …/> : <div style={{height: 200, background: var(--color-bg-muted)}}><PawIcon/></div>` pattern appears in [AnimaliListPage.tsx:65-90](src/react-app/pages/public/AnimaliListPage.tsx#L65-L90), [FeaturedDogs.tsx:26-51](src/react-app/pages/public/landing/FeaturedDogs.tsx#L26-L51), [AnimalDetailPage.tsx:18-37](src/react-app/pages/public/AnimalDetailPage.tsx#L18-L37), and two `DogThumbnail`s in `manage/`.

- **Refactor:** `<DogImage dog={…} variant="card"|"hero"|"thumb" />`.
- **Severity:** Medium.

### 1.7 Inline heart SVG instead of `HeartIcon` — **Low**

[src/react-app/pages/public/AnimaliListPage.tsx:168-170](src/react-app/pages/public/AnimaliListPage.tsx#L168-L170) inlines the same heart-path SVG that already exists as `HeartIcon` in [src/react-app/components/icons/index.tsx:13-19](src/react-app/components/icons/index.tsx#L13-L19). Just import the icon.

### 1.8 17 separate `useState` calls per form field — **High**

[src/react-app/components/admin/DogFormComponents.tsx:56-92](src/react-app/components/admin/DogFormComponents.tsx#L56-L92) is `useDogForm`, which calls `useState` **17 times** and returns 34 properties (one value + one setter each). Every `useEffect` consumer that pre-populates the form must list **all 16 setters as dependencies** ([AdminEditDogPage.tsx:65-70](src/react-app/pages/admin/AdminEditDogPage.tsx#L65-L70)). This is the single worst piece of code smell in the project.

- **Refactor:** One `useState<DogFormState>` plus `setField<K extends keyof DogFormState>(k, v)`. Collapses ~40 lines and removes the noise dependency array.
- **Severity:** High.

### 1.9 Two-step KV writes are duplicated between `saveDog` and `deleteDog` — **Low**

[src/lib/server/kv.ts:69-97](src/lib/server/kv.ts#L69-L97) both fetch the aggregated list, mutate it, and re-write. The aggregated list pattern is needed because Workers KV has no transactions, but the list↔individual sync is hand-rolled in both functions and could fall out of sync if either is changed.

### 1.10 Three repeated all-time-KV-scan loops in `backup.ts` — **Medium**

[src/worker/routes/backup.ts:51-93](src/worker/routes/backup.ts#L51-L93) has three nearly identical `while(true) { list({prefix, cursor}); for each name: get; if list_complete break; cursor = result.cursor; }` blocks for `stats:views:`, `stats:uniq:`, `stats:contacts:`.

- **Refactor:** `async function* kvScan(kv, prefix)` generator or `async function collectByPrefix(kv, prefix, parser)`.
- **Severity:** Medium.

### 1.11 Two endpoints incrementing the same contact counter — **Medium**

`POST /api/dogs/:id/contact` ([src/worker/routes/dogs.ts:24-32](src/worker/routes/dogs.ts#L24-L32)) and `POST /api/stats/contact` with `{dog_id}` ([src/worker/routes/stats.ts:35-39](src/worker/routes/stats.ts#L35-L39)) both call `incrementContact(kv, dogId)`. The first also flips `isContacted`; the second is used only by the generic contact-page CTA with `dog_id: "general"`. The split is not documented in either route and produces ghost data in `stats:contacts:general` that nobody queries — except that the admin stats endpoint then explicitly includes `"general"` ([stats.ts:56-58](src/worker/routes/stats.ts#L56-L58)), creating a fake "dog" called `general` in the contact aggregations.

- **Refactor:** Either fold both endpoints together or move the "general" counter to a separate KV key not under `stats:contacts:`.

---

## 2. Dead Code

### 2.1 `waUrl` prop received but never used — **Medium**

[src/react-app/pages/public/landing/Hero.tsx:4](src/react-app/pages/public/landing/Hero.tsx#L4) — the signature `{ mapsUrl }: { waUrl: string; mapsUrl: string }` declares a `waUrl` parameter that is never referenced inside the component. `LandingPage` builds a WhatsApp URL ([LandingPage.tsx:34](src/react-app/pages/public/LandingPage.tsx#L34)) and passes it in for nothing.

- **Action:** Either wire `waUrl` into a Hero CTA (and stop linking only to `/adotta`) or drop the prop.

### 2.2 Dead ternary branches in `captionBuilder` — **Low (but embarrassing)**

[src/react-app/components/instagram/captionBuilder.ts:64-66](src/react-app/components/instagram/captionBuilder.ts#L64-L66):
```ts
const vaccinatoLabel    = isCat ? "✅ Vaccinato"    : "✅ Vaccinato";
const sterilizzatoLabel = isCat ? "✅ Sterilizzato" : "✅ Sterilizzato";
const microchipLabel    = isCat ? "✅ Microchippato": "✅ Microchippato";
```
Both branches of the ternary are identical strings. The variables exist solely to be pushed into `healthLines` immediately after. **Delete the variables, push the literals directly.**

### 2.3 `tipoLabel` computed only to be re-checked — **Low**

[src/react-app/pages/public/AnimalDetailPage.tsx:302](src/react-app/pages/public/AnimalDetailPage.tsx#L302) computes `const tipoLabel = animal.animal === "gatto" ? "gatto" : "cane";` and the only use is `tipoLabel === "gatto" ? …` on [line 352](src/react-app/pages/public/AnimalDetailPage.tsx#L352) — equivalent to checking `animal.animal === "gatto"` directly. Pure ceremony.

### 2.4 `DOG_PAGE_PREFIXES` export is unused — **Low**

[src/shared/pageRoutes.ts:10-14](src/shared/pageRoutes.ts#L10-L14) exports `DOG_PAGE_PREFIXES`. Only `dogIdFromPageKey` is imported anywhere ([AdminStatsPage.tsx:19](src/react-app/pages/admin/AdminStatsPage.tsx#L19)). The exported constant is no longer needed externally. The docstring claims it's used in both the worker and the admin page — false; the worker never imports it.

- **Action:** Demote `DOG_PAGE_PREFIXES` to a private `const` inside the module.

### 2.5 Hero's broken placeholder string — **High (it's user-facing copy)**

[src/react-app/pages/public/landing/Hero.tsx:61-62](src/react-app/pages/public/landing/Hero.tsx#L61-L62):
> "Il nostro rifugio accoglie 5 di una casa amorevole."

A bare numeral `5` mid-sentence. This reads like a template `${count}` that was replaced badly. Not technically dead, but it's broken copy in the landing hero — the first thing visitors see.

### 2.6 Featured-dog links go to a redirect that loses the ID — **High (real bug)**

[src/react-app/pages/public/landing/FeaturedDogs.tsx:10](src/react-app/pages/public/landing/FeaturedDogs.tsx#L10) links to `/animali/${dog.id}`. [src/react-app/App.tsx:61](src/react-app/App.tsx#L61) maps `/animali/:id` to `<Navigate to="/adotta" replace />` — **without preserving the id**. So clicking a featured dog from the homepage sends the visitor to the list page, not the dog they clicked. The intent is clearly the redirect should be `to={\`/adotta/\${params.id}\`}` (which `<Navigate>` doesn't do natively — needs a wrapper). Simpler fix: link to `/adotta/${dog.id}` directly. Same issue for `HowItWorks.tsx:114` (`href="/animali"` → `/adotta`, harmless redirect but unnecessary).

### 2.7 `bootstrapAuth` runs on every login — **Medium (cost) / Low (correctness)**

[src/worker/index.ts:28](src/worker/index.ts#L28) calls `await bootstrapAuth(c.env.KV)` on **every** `POST /api/auth/login`. `bootstrapAuth` lists usernames from KV every time. Once the admin user exists this is wasted I/O on every login attempt — and a write race on first boot.

- **Refactor:** Guard with a module-level `let bootstrapped = false` (per-isolate cache) or run from a deployment script.

### 2.8 The CSR-only `typeof sessionStorage !== "undefined"` guard — **Low**

[src/react-app/components/Banner.tsx:11-13](src/react-app/components/Banner.tsx#L11-L13) checks `typeof sessionStorage !== "undefined"` even though the comment directly above admits "This app is Vite CSR-only, so this is intentional." If it's CSR-only, the guard is dead. Pick one — either drop the guard, or stop apologising for it.

### 2.9 README claims pages are "Stub — not yet implemented" — **Low (docs rot)**

[src/react-app/pages/README.md:123,131](src/react-app/pages/README.md) describes `AdminAddDogPage` and `AdminManageDogsPage` as "Stub — not yet implemented" despite both being fully wired. Auto-generated docs are clearly stale; either the generator doesn't cover these or somebody hand-wrote that paragraph long ago.

---

## 3. Data Structure and State Management Issues

### 3.1 AuthContext stores derivable state — **Medium**

[src/react-app/contexts/AuthContext.tsx:23-28](src/react-app/contexts/AuthContext.tsx#L23-L28) holds `{isLoggedIn, username, isAdmin, isLoading}` as four fields. Three of them are derivable from a `user | null` value:
```
isLoggedIn = user !== null
username   = user?.username ?? null
isAdmin    = user?.role === "admin"
```
The same `setState({...all four...})` call appears five times in this file. Also: the literal type assertions `false as boolean` / `null as string | null` on lines 23-27 are noise — these are already the right types.

### 3.2 `LandingPage` stores derived state — **Medium**

[src/react-app/pages/public/LandingPage.tsx:17-32](src/react-app/pages/public/LandingPage.tsx#L17-L32) keeps `dogs` and `featured` in separate `useState`s, where `featured = dogs.filter(...).slice(0, 4)`. If `dogs` updates (it won't, currently), `featured` is computed once and frozen. Should be a `useMemo` derivation.

### 3.3 `useDogs` mixes UI state (toast, deleteConfirm) with data — **Medium**

[src/react-app/pages/admin/manage/useDogs.ts:7-63](src/react-app/pages/admin/manage/useDogs.ts) returns nine properties including `toast/setToast/deleteConfirm/setDeleteConfirm`. The page then passes those back into mobile/desktop children. A data hook shouldn't own UI ephemeral state.

- **Refactor:** Hook returns `{dogs, loading, updateStatus, remove}`; page owns toast and confirmation locally.

### 3.4 6 separate filter `useState`s in `AnimaliListPage` — **Low**

[src/react-app/pages/public/AnimaliListPage.tsx:424-432](src/react-app/pages/public/AnimaliListPage.tsx#L424-L432). A single `useReducer` or `useState<FiltersState>` collapses six setters into one and lets the `FilterBarProps` interface shrink dramatically.

### 3.5 Inconsistent memoization in `AdminStatsPage` — **Low**

[src/react-app/pages/admin/AdminStatsPage.tsx:212-260](src/react-app/pages/admin/AdminStatsPage.tsx#L212-L260) wraps some derivations in `useMemo` (`dogViewTotals`, `top5Viewed`, `dateRange`, `dailyViews`) but not others (`disponibili`, `riservati`, `adottati`, `totalContacts`, `dogContacts`, `top5Contacted`). Inconsistent; no clear performance threshold. Either commit to memoizing all or none.

### 3.6 `Dog` interface lies about its identity field — **High (correctness)**

[src/shared/types.ts:34-35](src/shared/types.ts#L34-L35) says `id: string; /** UUID v4 assigned at creation. */`. The worker actually generates slug-based IDs ([src/worker/routes/dogs.ts:90-99](src/worker/routes/dogs.ts#L90-L99)). The contract is wrong. Any consumer relying on the docstring will be wrong about URL safety, length, charset, and uniqueness rules.

- **Refactor:** Update the docstring or change `id` semantics. Slug-based IDs collide with edit history (rename a dog and you get a new id; old URL is broken).

### 3.7 `Dog` covers cats — **High (modeling)**

The type is named `Dog`, contains an `animal: AnimalType` discriminator that can be `"cane" | "gatto"`. All accessors are named `getAllDogs`, `getDogById`, `saveDog`, `deleteDog`, `KV_KEYS.DOG`, `useDogs`, `DogsListMobile`, `DogsTableDesktop`, `useDogForm`, `DogFormBody`. Cats are second-class citizens in the type system. This is misleading and creates friction every time anyone reads the code. Better:
- Rename `Dog` → `Animal` (and the function/type names accordingly), or
- Split `Dog` and `Cat` if they ever truly diverge.

### 3.8 `animal: AnimalType` migration sprinkled with `?? "cane"` — **Medium**

The fallback for legacy KV records appears in **at least six** places: [kv.ts:36](src/lib/server/kv.ts#L36), [kv.ts:54](src/lib/server/kv.ts#L54), [dogs.ts:102](src/worker/routes/dogs.ts#L102), [dogs.ts:139](src/worker/routes/dogs.ts#L139), [AdminEditDogPage.tsx:46](src/react-app/pages/admin/AdminEditDogPage.tsx#L46). The "migration" is a permanent feature flag.

- **Refactor:** One-shot migration during a deploy (load list, write back with `animal: d.animal ?? "cane"`), then make the field non-optional.

---

## 4. React-Specific Issues

### 4.1 Mega-pages — **High**

| File | Lines | Inline sub-components |
|---|---|---|
| [src/react-app/pages/public/AnimaliListPage.tsx](src/react-app/pages/public/AnimaliListPage.tsx) | 582 | SkeletonCard, AnimalCard, FilterGroups, FilterBar |
| [src/react-app/components/admin/DogFormComponents.tsx](src/react-app/components/admin/DogFormComponents.tsx) | 593 | useDogForm + Pill + DogFormBody + Toggle + TagChipPicker + MediaUploader |
| [src/react-app/pages/admin/AdminStatsPage.tsx](src/react-app/pages/admin/AdminStatsPage.tsx) | 566 | KpiCard, EmptyChart, CloudflareCard + 5 inline chart sections |
| [src/react-app/pages/public/AnimalDetailPage.tsx](src/react-app/pages/public/AnimalDetailPage.tsx) | 552 | PhotoGallery, HealthBadge, InfoPanel, WhatsAppCTA |
| [src/react-app/pages/public/ContactPage.tsx](src/react-app/pages/public/ContactPage.tsx) | 429 | WhatsAppSection, ShelterInfoSection, SocialSection, MapSection, FaqAccordion |

Every file is a grab bag. Each inline subcomponent is a candidate for its own file. The presence of `pages/admin/manage/` and `pages/admin/stats/` subfolders shows you already know how — apply the pattern consistently.

### 4.2 `DogFormBody` takes 30+ named props — **High**

[src/react-app/components/admin/DogFormComponents.tsx:149-173](src/react-app/components/admin/DogFormComponents.tsx#L149-L173). The signature is `DogFormState & DogFormSetters & {errors, namePlaceholder?, breedPlaceholder?}` — ~35 distinct properties. Forwarding all 17 form fields plus 16 setters by name is what the spread `...form` masks at the call site. The fact that you wrote a hand-typed `DogFormSetters` interface that mirrors `useState` return values is the smell: collapse the form into one state object and pass it as one prop.

### 4.3 Components doing too many things

- [AdminLayout.tsx](src/react-app/components/layout/AdminLayout.tsx) — auth gate + responsive layout + nav rendering, with the mobile/desktop branches **duplicating the nav JSX twice** ([AdminLayout.tsx:108-141](src/react-app/components/layout/AdminLayout.tsx#L108-L141) and [AdminLayout.tsx:146-165](src/react-app/components/layout/AdminLayout.tsx#L146-L165)).
- [InstagramGenerator.tsx](src/react-app/components/InstagramGenerator.tsx) — modal + caption builder consumer + carousel + clipboard + downloader, in one 289-line file.

### 4.4 Memory-leak risk: orphaned `setTimeout` after navigation — **Medium**

[AdminAddDogPage.tsx:57](src/react-app/pages/admin/AdminAddDogPage.tsx#L57) and [AdminEditDogPage.tsx:116](src/react-app/pages/admin/AdminEditDogPage.tsx#L116) both schedule `setTimeout(() => navigate(...), 1500)` and store the handle in a ref but never clear it on unmount. If the user navigates away manually within 1.5s of save, you call `navigate()` on an unmounted component. The ref is only cleared when the user opens the Instagram modal. Add a `useEffect(() => () => navTimerRef.current && clearTimeout(navTimerRef.current), [])`.

### 4.5 `useEffect` dependency-list bloat — **Medium**

[AdminEditDogPage.tsx:65-70](src/react-app/pages/admin/AdminEditDogPage.tsx#L65-L70): the load effect declares 17 setters as dependencies. This only "works" because `useState` setters are stable; if the dep list ever rots you'll get an infinite refetch loop. This is a direct consequence of issue 1.8 / 3.x — fix the hook, the deps shrink.

### 4.6 `usePageView` always runs on a constant string at the call site — **Low**

`usePageView("/")`, `usePageView("/adotta")`, etc. Fine — but `AnimalDetailPage` does `usePageView(id ? \`/adotta/\${id}\` : "/adotta")` ([AnimalDetailPage.tsx:389](src/react-app/pages/public/AnimalDetailPage.tsx#L389)), which records `/adotta` once on initial render before `id` is bound (it isn't — it comes from useParams synchronously, so this is fine in practice), but the fallback path will silently double-count `/adotta` pageviews if `useParams` ever returns `undefined` transiently.

### 4.7 `useIsWide` causes double-negation everywhere — **Low**

Half the call sites do `const isMobile = !useIsWide();` ([AdminLayout.tsx:21](src/react-app/components/layout/AdminLayout.tsx#L21), [AdminStatsPage.tsx:200](src/react-app/pages/admin/AdminStatsPage.tsx#L200)). The hook should either expose both (`{isWide, isMobile}`) or be renamed. The current API forces every consumer to remember which side of the breakpoint is positive.

### 4.8 `ConsentContext` swallows missing-provider — **Low**

[src/react-app/contexts/consentCtx.ts:9-12](src/react-app/contexts/consentCtx.ts#L9-L12) silently provides a no-op default if no `ConsentProvider` is mounted. Compare with `useAuth` ([AuthContext.tsx:75](src/react-app/contexts/AuthContext.tsx#L75)) which throws. Inconsistent: pick one approach.

### 4.9 `Banner.tsx` calls `setBanner` then triggers a re-render via a `dismissed` dep — **Low**

[src/react-app/components/Banner.tsx:15-20](src/react-app/components/Banner.tsx#L15-L20) re-runs the fetch effect when `dismissed` toggles. Since the only `dismissed` write is from inside the component (which then returns null), this is fine but reads as if there might be an external reason. Comment or use a stable dep.

---

## 5. TypeScript Issues

### 5.1 Inline union types instead of using `shared/types.ts` aliases — **High**

[src/react-app/components/admin/DogFormComponents.tsx:16-52](src/react-app/components/admin/DogFormComponents.tsx#L16-L52) re-spells `"cane" | "gatto"`, `"M" | "F"`, `"piccolo" | "medio" | "grande"`, `"cucciolo" | "adulto" | "anziano"` directly inside `DogFormState` and `DogFormSetters`. The aliases `AnimalType`, `Sex`, `Size`, `AgeCategory` already exist in [src/shared/types.ts:18-22](src/shared/types.ts#L18-L22) and are exported. If you ever add a fourth size, you've got to find every inline union — including the duplicated `setSize: (v: "piccolo" | "medio" | "grande") => void` form. Use the aliases.

### 5.2 Worker `POST /api/dogs` body redeclares `CreateDogPayload` inline — **High**

[src/worker/routes/dogs.ts:73-89](src/worker/routes/dogs.ts#L73-L89) defines the entire body shape as an inline type literal. [src/lib/client/api.ts:137-140](src/lib/client/api.ts#L137-L140) defines the same shape as `CreateDogPayload = Omit<Dog, ...>`. Two truths. They can drift.

- **Refactor:** Move `CreateDogPayload`/`UpdateDogPayload` to `shared/types.ts` and import on both sides.

### 5.3 `Partial<Dog>` for `PUT /api/admin/dogs/:id` is too permissive — **Medium**

[src/worker/routes/dogs.ts:126](src/worker/routes/dogs.ts#L126): `c.req.json<Partial<Dog>>()`. The client always sends a full payload (`UpdateDogPayload`); `Partial<Dog>` accepts any subset (including `{id: "..."}`, `{createdAt: "..."}`). The handler then does `{...withHistory, ...bodyWithoutHistory, id, ...}` which would let a malicious client pass `createdAt` or `updatedAt` overrides that get silently merged. Use the same `UpdateDogPayload` you already have.

### 5.4 `as const` and `as const` literals in `Variables` — **Low**

[src/worker/middleware.ts:4](src/worker/middleware.ts#L4): `Variables = { username: string; role: "admin" | "user" }` repeats the role union also defined in `SessionRecord` ([kv.ts:284-288](src/lib/server/kv.ts#L284-L288)) and `UserRecord` ([kv.ts:277-282](src/lib/server/kv.ts#L277-L282)) and the response of `apiLogin` ([api.ts:349](src/lib/client/api.ts#L349)). The string-literal `"admin" | "user"` appears five times across the codebase. Centralize as `type Role = "admin" | "user"` in `shared/types.ts`.

### 5.5 `KVNamespaceListResult<unknown, string>` annotation only in two of three loops — **Low**

[backup.ts:54, 68, 83](src/worker/routes/backup.ts#L54-L93): the first KV scan omits the explicit `KVNamespaceListResult` type; the other two have it. Inconsistent; pick one form.

### 5.6 `false as boolean` and `null as string | null` literals — **Low**

[AuthContext.tsx:23-27](src/react-app/contexts/AuthContext.tsx#L23-L27): the assertions are unnecessary. `false` is already `boolean`, `null` already typechecks against `string | null`. These exist because somebody fought TypeScript's narrow inference and won by being noisy. Replace with an explicit `useState<AuthState>(...)` generic.

### 5.7 `interface PublicStatsResponse` declared after its first use — **Low**

[src/lib/client/api.ts:230-235](src/lib/client/api.ts#L230-L235) declares `PublicStatsResponse` *after* the function `getPublicStats` at line 238 references it. The function signature works because `interface` is hoisted, but the placement is confusing. Move the interface up.

### 5.8 `interface AuthContextValue` weakly typed — **Low**

[AuthContext.tsx:11-18](src/react-app/contexts/AuthContext.tsx#L11-L18): `username: string | null` and `isAdmin: boolean` model a discriminated union (logged-in user vs no user) but use parallel flat fields. A real discriminated union (`{state: "loggedOut"} | {state: "loggedIn"; username; role}`) would prevent the perennial `if (isLoggedIn) { username!.toUpperCase() }` non-null assertions you'll inevitably write.

### 5.9 `as` casts on filter state — **Low**

[src/react-app/pages/admin/AdminManageDogsPage.tsx:74-75](src/react-app/pages/admin/AdminManageDogsPage.tsx#L74-L75) uses `([["", "Tutti"], ["cane", "Cani"], ["gatto", "Gatti"]] as const)`. Fine. But the same module also writes `(["", "disponibile", "riservato", "adottato"] as const).map((s) =>` ([line 78](src/react-app/pages/admin/AdminManageDogsPage.tsx#L78)) which means `s` is typed `"" | Dog["status"]` and then `STATUS_LABELS[s]` would not typecheck for `s === ""` — except this is the `s === "" ? "Tutti" : STATUS_LABELS[s]` branch. Brittle; one wrong refactor and it explodes.

---

## 6. Architecture and Maintainability Concerns

### 6.1 Backup endpoint contradicts its own UI — **High (correctness)**

[src/worker/routes/backup.ts:118-120](src/worker/routes/backup.ts#L118-L120) writes `zipEntries["statistiche.json"]` and the docstring on [line 34](src/worker/routes/backup.ts#L34) says "raw all-time stats" as JSON. The user-facing description in [AdminBackupPage.tsx:59](src/react-app/pages/admin/AdminBackupPage.tsx#L59) reads:
> `statistiche.xlsx` — statistiche complete (dall'inizio ad oggi)

The most recent commit message (5fa1f75) says "update backup function to export the excel file generated in the stats page instead of the csv file that was generated previously" — yet the code writes JSON, not XLSX. Either the commit is misleading, or the implementation is incomplete. Either way the UI lies to the user.

### 6.2 `DogFormComponents.tsx` is a barrel and a kitchen sink — **High**

Exports from one 593-line file: `SectionCard` (re-export), `Toast` (re-export), `MediaItem`, `DogFormState`, `DogFormSetters`, `useDogForm`, `DogFormBody`, `Toggle`, `TagChipPicker`, `MediaUploader`. Hooks, types, and three independent UI components in one place. Split into `useDogForm.ts`, `DogFormBody.tsx`, `MediaUploader.tsx`, `TagChipPicker.tsx`, `Toggle.tsx`.

### 6.3 Loose top-level files vs scoped folders — **Medium**

[src/react-app/components/](src/react-app/components/) contains:
- Loose: `Banner.tsx`, `CookieBanner.tsx`, `InstagramGenerator.tsx`, `ScrollToTop.tsx`
- Folders: `admin/`, `instagram/`, `icons/`, `layout/`, `ui/`

`InstagramGenerator.tsx` sits next to `instagram/captionBuilder.ts` rather than inside the folder. `Banner.tsx` (homepage banner) and `CookieBanner.tsx` (cookie consent) have similar names but unrelated concerns; one of them should be renamed (e.g. `HomepageModal` and `CookieConsentBar`).

### 6.4 `useMediaUpload` lives under `components/admin/` not `hooks/` — **Medium**

[src/react-app/components/admin/useMediaUpload.ts](src/react-app/components/admin/useMediaUpload.ts) is a pure hook but co-located with components. Either move to [src/react-app/hooks/](src/react-app/hooks/) or accept that "by-feature" is the rule and move `useSiteConfig.ts` and `usePageView.ts` out of `hooks/`. Currently the rule is "wherever felt convenient that day".

### 6.5 URL path mapping logic scattered across three places — **Medium**

- [App.tsx:60-65](src/react-app/App.tsx#L60-L65) — runtime redirects from legacy paths
- [pageRoutes.ts](src/shared/pageRoutes.ts) — page-key → dog-ID extraction for stats normalization
- Scattered link constants in [HowItWorks.tsx:114](src/react-app/pages/public/landing/HowItWorks.tsx#L114), [FeaturedDogs.tsx:10](src/react-app/pages/public/landing/FeaturedDogs.tsx#L10) — some still use legacy `/animali/`

A `route-paths.ts` module (`PATHS.dogList`, `PATHS.dogDetail(id)`, `LEGACY_REDIRECTS`) would centralize this.

### 6.6 Sessions cache role at creation — **Low (security model)**

Per [middleware.ts:7-22](src/worker/middleware.ts#L7-L22), authorization decisions trust `c.get("role")` set from the session record. Sessions live 24h ([index.ts:35](src/worker/index.ts#L35)). If you demote a user from admin to user, their old session keeps acting as admin for up to 24h. No documentation acknowledges this. Either look up role from the user record on every request (one extra KV read) or document the staleness window.

### 6.7 Inconsistent Italian/English mix in URLs/types — **Low (style)**

URLs in Italian: `/adotta`, `/contatti`, `/admin/aggiungi`, `/admin/utenti`. Types and APIs in English: `Dog`, `getAllDogs`, `useDogs`. Inside the admin form `animalType: "cane" | "gatto"` mixes English property names with Italian values. Pick a convention and stick to it.

### 6.8 Tight coupling: `DogFormBody` requires the full hook output — **Medium**

[DogFormComponents.tsx:149-173](src/react-app/components/admin/DogFormComponents.tsx#L149-L173) accepts `DogFormState & DogFormSetters`. The component is permanently shackled to whatever `useDogForm` returns. Solve with a single `value`/`onChange` reducer pattern.

### 6.9 `vite.config.ts` proxies to a hard-coded production URL — **Medium (DX)**

[vite.config.ts:5-13](vite.config.ts#L5-L13): `target: "https://canilo.alessandro-carella-lavoro.workers.dev"`. Local dev hits prod KV and prod R2. There is no way for a contributor to develop against a local worker without editing this file. This is a footgun: a careless `DELETE /api/dogs/:id` from a `vite dev` session permanently deletes a live dog.

- **Refactor:** `target: process.env.VITE_API_URL ?? "http://localhost:8787"`, with an `.env.example` documenting both modes.

---

## 7. Naming and Organization

### 7.1 `Dog` covers cats — see 3.7. **High.**

### 7.2 `useDogForm` / `DogsListMobile` / `DogsTableDesktop` covering cats — **Medium**

Same problem as above: the form, the manage page, and the table component are named after dogs but support both species. Rename in line with whatever the `Dog → Animal` decision is.

### 7.3 `apiLogin / apiCheckAuth / apiLogout` redundant prefix — **Low**

The functions already live in `lib/client/api.ts`. The `api` prefix on these three exports — but not on `getAllDogs`, `createDog`, `recordContact`, etc. — is arbitrary.

### 7.4 `recordContact` vs `trackGeneralContact` — **Low**

[api.ts:105, 275](src/lib/client/api.ts#L105). Different verbs for what's almost the same action. Pick `recordContact(dogId?: string)` and unify, or at least use `recordGeneralContact` for parallelism.

### 7.5 `getPublicStats` vs `adminGetStats` vs `adminUpdateDog` — **Low**

`getPublicStats` puts the qualifier last (`Public`); `adminGetStats` puts it first (`admin`); `adminUpdateDog` ditto. Inconsistent.

### 7.6 `--color-admin`, `--color-admin-light`, `--color-admin-active`, `--color-admin-subtle` plus `--color-primary`, `--color-text-muted`, `--color-bg-surface` — **Low**

Two different naming systems for CSS variables: role-based and semantic. Pick one.

### 7.7 `DogsTableDesktop` vs `DogsListMobile` — naming implies more difference than reality — **Low**

The "table" wraps the same data in a `<table>`, the "list" wraps it in `<div>`s. Same actions, same row contents. A single `<DogsList variant="table"|"cards" />` would be more honest.

### 7.8 `selectStyle` and `actionBtn` magic-named twice — **Low**

These names exist twice (in `DogsListMobile` and `DogsTableDesktop`) with identical content — see 1.1.

---

# Executive Summary

The codebase is a small, single-developer SPA + Cloudflare Worker that is internally consistent in its mediocrity. It works, it's documented, but it's accumulating tech debt at a rate that will hurt within six months.

Top problems, ranked:

1. **`useDogForm` and `DogFormComponents.tsx` are the single biggest maintainability hazard.** 17 useStates, 30+ prop interface, 593-line file mixing hook + types + 5 components. Every form change touches three sites.
2. **`Dog` type covers cats** — the domain model is named after one of its two cases. Everything downstream (functions, files, components) inherits the misnaming.
3. **`AnimaliListPage`, `AnimalDetailPage`, `AdminStatsPage`, `ContactPage`, `AdminLayout`** all blow past 400-600 lines with multiple inline subcomponents. The pattern is already broken into folders in `manage/` and `stats/` — just keep doing that.
4. **Real bugs hidden in the slop:** Featured dogs on the homepage link to a redirect that drops the dog id (you land on the list page, not the dog). The Hero has the literal text "accoglie 5 di una casa amorevole". The backup UI promises an `.xlsx` file that the worker never writes.
5. **Two truths everywhere:** `selectStyle`/`actionBtn`/`DogThumbnail`/`ConfirmDialog` duplicated across mobile/desktop, identical DELETE handlers registered twice, `CreateDogPayload` redeclared in the worker, `LAST_UPDATED` strings duplicated across two policy pages.
6. **Vite dev proxies to production.** Local development can permanently destroy live data with one keystroke.
7. **Inconsistent state hygiene:** AuthContext stores derivable fields; LandingPage stores derived state; useMemo is applied half the time in `AdminStatsPage`; `useDogs` mixes UI state with data.
8. **The migration `?? "cane"` is permanent.** It appears 6+ times because nobody did a one-shot KV migration and made the field non-optional.

This is not a hopeless codebase. It is a codebase where someone moved fast, knew the abstractions they wanted (`pages/admin/manage/`, `lib/server/kv.ts`, `shared/types.ts`), but stopped enforcing them halfway. Most fixes are mechanical.

---

# Quick Wins (≤ 1 hour each)

| # | Fix | File(s) | Why now |
|---|---|---|---|
| 1 | Replace `to="/animali/${dog.id}"` with `to="/adotta/${dog.id}"` in `FeaturedDogs` | [FeaturedDogs.tsx:10](src/react-app/pages/public/landing/FeaturedDogs.tsx#L10) | Fixes a real navigation bug on the homepage. |
| 2 | Replace `href="/animali"` with `href="/adotta"` in `HowItWorks` | [HowItWorks.tsx:114](src/react-app/pages/public/landing/HowItWorks.tsx#L114) | Removes a redirect hop on a public CTA. |
| 3 | Fix the broken Hero copy `"accoglie 5 di una casa amorevole"` | [Hero.tsx:61](src/react-app/pages/public/landing/Hero.tsx#L61) | User-facing typo on the landing page. |
| 4 | Drop the unused `waUrl` prop from `Hero` (or wire it up) | [Hero.tsx:4](src/react-app/pages/public/landing/Hero.tsx#L4) | Dead interface. |
| 5 | Replace `isCat ? "✅ Vaccinato" : "✅ Vaccinato"` with literals | [captionBuilder.ts:64-69](src/react-app/components/instagram/captionBuilder.ts#L64-L69) | Dead ternaries. |
| 6 | Delete `tipoLabel`, inline `animal.animal === "gatto"` | [AnimalDetailPage.tsx:302,352](src/react-app/pages/public/AnimalDetailPage.tsx#L302) | Dead variable. |
| 7 | Use `AnimalType`, `Sex`, `Size`, `AgeCategory` in `DogFormState`/`DogFormSetters` | [DogFormComponents.tsx:16-52](src/react-app/components/admin/DogFormComponents.tsx#L16-L52) | Removes duplicated unions. |
| 8 | Inline `HeartIcon` instead of the raw SVG | [AnimaliListPage.tsx:168-170](src/react-app/pages/public/AnimaliListPage.tsx#L168-L170) | Use the icon you already have. |
| 9 | Add cleanup for `navTimerRef` `setTimeout` on unmount | [AdminAddDogPage.tsx:25,57](src/react-app/pages/admin/AdminAddDogPage.tsx#L25), [AdminEditDogPage.tsx:38,116](src/react-app/pages/admin/AdminEditDogPage.tsx#L38) | Real memory-leak / set-state-after-unmount. |
| 10 | Demote `DOG_PAGE_PREFIXES` to a private `const`; fix the lying docstring | [pageRoutes.ts:10](src/shared/pageRoutes.ts#L10) | Dead export. |
| 11 | Drop the dead `typeof sessionStorage !== "undefined"` guard | [Banner.tsx:11](src/react-app/components/Banner.tsx#L11) | CSR-only, your own comment says so. |
| 12 | Centralize `LAST_UPDATED` and the legal-page styles | [PrivacyPolicyPage.tsx](src/react-app/pages/public/PrivacyPolicyPage.tsx), [CookiePolicyPage.tsx](src/react-app/pages/public/CookiePolicyPage.tsx) | Eliminates 60 duplicated lines. |
| 13 | Move `selectStyle`, `actionBtn`, `DogThumbnail`, `ConfirmDialog` into `manage/_shared.tsx` | [DogsListMobile.tsx](src/react-app/pages/admin/manage/DogsListMobile.tsx), [DogsTableDesktop.tsx](src/react-app/pages/admin/manage/DogsTableDesktop.tsx) | ~100 lines of pure duplication removed. |
| 14 | Delete duplicate `DELETE /api/dogs/:id` handler | [dogs.ts:48-56](src/worker/routes/dogs.ts#L48-L56) | Pick one canonical path. |
| 15 | Add `bootstrapped` guard around `bootstrapAuth` | [index.ts:28](src/worker/index.ts#L28) | Stop running KV list on every login. |
| 16 | Fix the backup UI lie (`.xlsx` vs `.json`) | [AdminBackupPage.tsx:59](src/react-app/pages/admin/AdminBackupPage.tsx#L59) | Either implement xlsx or update the bullet. |
| 17 | Add `VITE_API_URL` to vite config + `.env.example` | [vite.config.ts](vite.config.ts) | Protect prod data from local dev. |

---

# High-Impact Refactors

### A. Collapse `useDogForm` into one state object + setField — **2–3 hours**

17 `useState`s → 1. Drops the entire `DogFormSetters` type, shrinks `DogFormBody`'s prop list from 30+ to ~5, eliminates the giant useEffect dependency list in `AdminEditDogPage`. Touch points: [DogFormComponents.tsx](src/react-app/components/admin/DogFormComponents.tsx), [AdminAddDogPage.tsx](src/react-app/pages/admin/AdminAddDogPage.tsx), [AdminEditDogPage.tsx](src/react-app/pages/admin/AdminEditDogPage.tsx).

### B. Rename `Dog` → `Animal` (or accept the lie and document it) — **3–5 hours**

If you genuinely want cats as a first-class citizen, rename the type, the KV keys, the API functions, the manage components. If you don't, document the synonymy at the top of `types.ts` and stop apologising. Either is better than the current dishonest state.

### C. Decompose the four 500+ line page components — **half a day each**

`AnimaliListPage`, `AnimalDetailPage`, `AdminStatsPage`, `ContactPage`. Follow the pattern already established in `pages/admin/manage/` and `pages/admin/stats/`. One subfolder per page; one file per inline subcomponent. Apply the same to `DogFormComponents.tsx`.

### D. Centralize the `CreateDogPayload`/`UpdateDogPayload`/`Role` types in `shared/types.ts` — **30 min**

And use them on both sides of the wire. Drop the inline body type in `worker/routes/dogs.ts` and the `Partial<Dog>` accept.

### E. Move the `?? "cane"` migration to a one-shot script — **1 hour**

Write a small script (`scripts/migrate-animal.ts`) that loads `DOGS_LIST`, writes back with `animal: "cane"` where missing, then make the field non-optional in `Dog`. Removes 6+ branches scattered through the codebase.

### F. Replace the AuthContext flat fields with a discriminated union — **1 hour**

`type AuthState = {state: "loading"} | {state: "anonymous"} | {state: "authenticated"; username; role}`. Removes the parallel `isLoggedIn`/`username`/`isAdmin`/`isLoading` and the noisy `false as boolean` literals.

### G. Build a real shared `<DogImage />` and `<Pill />` — **1 hour each**

Both patterns are duplicated 3-5 times. The shared component pays for itself instantly.

### H. Local-dev environment escape hatch — **30 min**

Per quick-win 17 — but it's also a high-impact change because right now you cannot safely onboard another contributor.

---

# Dead Code Removal Candidates

Ranked from "obviously safe" to "needs a glance first":

1. **`Hero.tsx` `waUrl` prop type** — never used in the component. Safe.
2. **`captionBuilder.ts` `vaccinatoLabel/sterilizzatoLabel/microchipLabel` variables** — both ternary branches identical, push literals. Safe.
3. **`AnimalDetailPage.tsx` `tipoLabel`** — inline the only check. Safe.
4. **`DOG_PAGE_PREFIXES` public export** — demote to module-private. Safe.
5. **`Banner.tsx`'s `typeof sessionStorage !== "undefined"` guard** — CSR-only. Safe.
6. **`AuthContext.tsx` literal type assertions (`false as boolean`, `null as string | null`)** — noise. Safe.
7. **Duplicate `DELETE /api/dogs/:id` registration in [dogs.ts:48-56](src/worker/routes/dogs.ts#L48-L56)** — pick one; choose the `admin/` path for symmetry with PUT.
8. **`AdminAddDogPage.tsx:25` `useRef` for `navTimerRef`** — actually USED, but the surrounding pattern needs proper cleanup. Don't delete the ref, add the cleanup.
9. **Inline heart SVG in `AnimaliListPage.tsx:168-170`** — replace with `<HeartIcon size={12}/>`. Safe.
10. **Duplicated style objects (`sectionStyle`, `h2Style`, `pStyle`) in policy pages** — collapse to one file. Safe.
11. **Identical mobile/desktop `DogThumbnail`+`ConfirmDialog`+`selectStyle`+`actionBtn`** — extract to `_shared.tsx`. Safe (mechanical).
12. **The bottom three sections of [DogFormComponents.tsx](src/react-app/components/admin/DogFormComponents.tsx) (`Toggle`, `TagChipPicker`, `MediaUploader`)** — move to their own files; the current barrel re-exports them anyway.
13. **`SectionCard`+`Toast` re-exports in [DogFormComponents.tsx:4](src/react-app/components/admin/DogFormComponents.tsx#L4)** — consumers should import from `components/ui` directly.

---

# Duplication Report (Ranked)

| Rank | What's duplicated | Locations | Approx. lines |
|---|---|---|---|
| 1 | `DogThumbnail`, `ConfirmDialog`, `selectStyle`, `actionBtn` | [DogsListMobile.tsx](src/react-app/pages/admin/manage/DogsListMobile.tsx), [DogsTableDesktop.tsx](src/react-app/pages/admin/manage/DogsTableDesktop.tsx) | ~90 |
| 2 | 17 `useState` declarations | [DogFormComponents.tsx:57-72](src/react-app/components/admin/DogFormComponents.tsx#L57-L72) | (form-internal — see refactor A) |
| 3 | Legal-page style objects + `LAST_UPDATED` constant | [PrivacyPolicyPage.tsx](src/react-app/pages/public/PrivacyPolicyPage.tsx), [CookiePolicyPage.tsx](src/react-app/pages/public/CookiePolicyPage.tsx) | ~30 |
| 4 | Pill button style helper | DogForm × 2, AnimaliListPage, AdminManageDogsPage | ~50 |
| 5 | DELETE handler body | [dogs.ts:48-56, 147-155](src/worker/routes/dogs.ts) | ~10 |
| 6 | "Image-with-paw-fallback" cards | 5 files | ~80 across files |
| 7 | KV all-time scan loop | [backup.ts × 3](src/worker/routes/backup.ts#L51-L93) | ~45 |
| 8 | Hard-coded Google Maps iframe | [Map.tsx](src/react-app/pages/public/landing/Map.tsx), [ContactPage.tsx](src/react-app/pages/public/ContactPage.tsx) | ~25 |
| 9 | `CreateDogPayload` inline type | [worker dogs.ts:73-89](src/worker/routes/dogs.ts#L73-L89) vs [api.ts:137-140](src/lib/client/api.ts#L137-L140) | ~17 |
| 10 | `"admin" \| "user"` role union | middleware.ts, kv.ts × 2, api.ts × 3 | (one line × 6) |
| 11 | `?? "cane"` animal migration | kv.ts × 2, worker dogs.ts × 2, AdminEditDogPage.tsx, captionBuilder.ts | 6 sites |

---

# Architecture Debt Report

1. **`Dog` as universal animal type.** Mislabels half the data model. Either rename or accept and document. Touches >25 files. **High.**
2. **Vite dev proxies to live production.** The single most dangerous thing in this repo. **High.**
3. **`DogFormComponents.tsx` as the central form module.** A 593-line file that mixes hooks, types, 5 components, and re-exports. Splitting it is mechanical but unblocks every form change. **High.**
4. **Page-level files exceeding 400 lines** with inline subcomponents. Already there's a precedent (`manage/`, `stats/`); just continue the pattern. **High.**
5. **URL/route handling spread across `App.tsx`, `pageRoutes.ts`, scattered link constants.** A `route-paths.ts` would unify. **Medium.**
6. **Backup endpoint format vs UI mismatch.** A documentation/implementation bug visible to admins. Either ship the xlsx or update the bullet. **Medium.**
7. **`?? "cane"` migration as permanent state.** Six branches that all do the same one-time fix. Run a migration. **Medium.**
8. **`bootstrapAuth` on every login.** Wasted KV reads and a race on first boot. **Medium.**
9. **Inconsistent hooks placement** (`useMediaUpload` under `components/admin/`, others under `hooks/`). **Low.**
10. **`useDogs` mixing UI state with data.** Indicates the hook/component contract was never properly drawn. **Low.**

---

# Maintainability Score: **5 / 10**

The good — there's a sensible folder structure, a real worker/client split, lazy-loaded routes, a docstring CI gate, JSDoc on most exports, consistent use of CSS variables for theming, and the worker handlers are pleasantly small.

The bad — every page file over 400 lines reads like a draft, the `useDogForm` hook is the kind of thing reviewers point at as a counterexample, the type system mislabels half the data model, real navigation bugs hide in `<Navigate>` shortcuts, and live production data is one keystroke away during local development.

**5/10 means:** A solo developer or a small team can still ship features in this codebase without misery, but every new contributor will spend their first day rediscovering the unwritten conventions. Six months of accretion at this rate gets you to 3/10. Two weekends of the Quick Wins + High-Impact Refactors A, C, F, and H gets you to 7/10. The wins are concentrated, mechanical, and unblock the next round of features. Do them now, while the project is still small enough that they take days rather than weeks.
