# scripts/

Developer tooling scripts for documentation generation and enforcement. Run via `npm run docs`.

---

## `check-docstrings.ts`

**Purpose:** CI gate — scans every exported function and React component in `src/` and reports any that are missing a JSDoc comment.

**Inputs:** None. Reads all `src/**/*.ts` and `src/**/*.tsx` files automatically.

**Outputs:**
- One line per violation: `[MISSING DOCSTRING] src/path/to/file.tsx → ExportName`
- Summary count on failure.

**Exit codes:**
- `0` — all exported functions and components have JSDoc. Prints `All exported functions and components have JSDoc comments. ✅`
- `1` — one or more violations found.

**How to run:**
```bash
npx tsx scripts/check-docstrings.ts
# or
npm run docs:check
```

**What it checks:** `FunctionDeclaration` exports and arrow/function-expression exports stored in `const`. Skips interfaces, types, plain constants, and enums.

---

## `generate-readme.ts`

**Purpose:** Auto-generates or updates the `## Exports` section in the `README.md` for every folder inside `src/`. Uses the TypeScript compiler API (ts-morph) to extract exported names, kinds, and JSDoc summaries.

**Inputs:** None. Reads all `src/**/*.ts` and `src/**/*.tsx` files and the `README.md` in each containing folder (if present).

**Outputs:** Creates or updates one `README.md` per folder in `src/`. Prints a line per file: `created` or `updated`.

**Marker:** `<!-- auto-generated: do not edit below this line -->`

- Everything **above** the marker is treated as manually written content and is never modified.
- Everything **below** the marker is replaced on every run.
- If no marker exists in an existing README, the generated section is appended at the end.
- If no README exists, a minimal one is created with a `# folder-name` heading.

**Exit codes:** Always `0` (failures are printed but do not abort).

**How to run:**
```bash
npx tsx scripts/generate-readme.ts
# or
npm run docs:generate
```

**Example output:**
```
  updated  src/lib/README.md
  created  src/react-app/README.md
  updated  src/react-app/components/README.md
  updated  src/react-app/components/layout/README.md
  updated  src/react-app/pages/README.md
  updated  src/react-app/pages/admin/README.md
  created  src/react-app/assets/README.md
  updated  src/worker/README.md

Done: 2 created, 6 updated.
```

---

## Running both together

```bash
npm run docs
```

Runs `docs:generate` first (so README files are up to date), then `docs:check` (to verify all exports have docstrings). If `docs:check` exits with code 1, the overall `docs` command fails — useful for CI.
