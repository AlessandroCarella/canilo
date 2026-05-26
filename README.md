# Canilo

Dog shelter adoption website. Italian-language platform for shelter staff and public visitors — staff can manage dog profiles, upload photos, track adoption status, and generate Instagram posts; visitors can browse available dogs and contact the shelter.

Runs entirely on Cloudflare's free tier: Workers (backend), KV (data), R2 (media).

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19 + Vite 6 + TypeScript |
| Routing | react-router-dom v7 |
| Backend | Hono v4 on Cloudflare Workers |
| Data store | Cloudflare KV (dog profiles, view/contact counters) |
| Media store | Cloudflare R2 (photos, videos) |
| Charts | recharts |
| Deployment | Wrangler v4 |

---

## Cloudflare Setup

**1. Create a KV namespace:**

```bash
npx wrangler kv namespace create KV
```

Copy the output `id` into `wrangler.json` under `kv_namespaces[0].id`.

**2. Create an R2 bucket:**

```bash
npx wrangler r2 bucket create shelter-media
```

The bucket name `shelter-media` is already configured in `wrangler.json`.

**3. Configure environment variables:**

Edit the `vars` block in `wrangler.json`:

| Variable | Description | Example |
| --- | --- | --- |
| `SHELTER_NAME` | Shelter display name | `"Rifugio Amici a 4 Zampe"` |
| `SHELTER_ADDRESS` | Street address | `"Via Roma 1"` |
| `SHELTER_CITY` | City | `"Bari"` |
| `WHATSAPP_NUMBER` | International format, no `+` | `"393331234567"` |
| `WHATSAPP_DEFAULT_MESSAGE` | Pre-filled WhatsApp message | `"Ciao! Vorrei adottare..."` |

**4. Deploy:**

```bash
npm run deploy
```

---

## Development

```bash
npm install
npm run dev       # Vite dev server at http://localhost:5173
```

---

## npm Scripts

| Script | Description |
| --- | --- |
| `dev` | Start Vite dev server with HMR |
| `build` | TypeScript check + Vite production build |
| `preview` | Build and serve locally |
| `deploy` | Deploy to Cloudflare Workers |
| `check` | Full pre-deploy check: `tsc` + `vite build` + `wrangler deploy --dry-run` |
| `lint` | Run ESLint across the project |
| `cf-typegen` | Regenerate `worker-configuration.d.ts` from `wrangler.json` bindings |
| `docs` | Generate READMEs then check docstrings (runs `docs:generate` + `docs:check`) |
| `docs:generate` | Update the auto-generated Exports section in every `src/` folder README |
| `docs:check` | Report any exported function/component missing a JSDoc comment; exits 1 if any |

---

## Folder Structure

```text
canilo/
├── config/                  # Shelter site config (shelterName, whatsappNumber, etc.)
├── public/                  # Static assets served as-is by Vite
├── scripts/                 # Developer tooling (docstring check, README generator)
│   ├── check-docstrings.ts
│   ├── generate-readme.ts
│   └── README.md
├── src/
│   ├── lib/                 # Shared types, KV helpers, API client, constants
│   │   ├── api.ts           # Frontend API functions (fetch wrappers)
│   │   ├── constants.ts     # Label maps, personality tag list
│   │   └── kv.ts            # Dog type, KV read/write helpers
│   ├── react-app/           # React frontend
│   │   ├── assets/          # SVG logos
│   │   ├── components/      # Shared UI components
│   │   │   └── layout/      # Navbar, Footer, Layout, AdminLayout
│   │   ├── pages/           # Public route pages
│   │   │   └── admin/       # Admin route pages
│   │   ├── App.tsx          # Route tree
│   │   └── main.tsx         # Vite entry point
│   └── worker/              # Hono backend
│       └── index.ts         # All API routes + R2 media serving
├── package.json
├── wrangler.json            # Cloudflare Workers config (bindings, vars)
└── vite.config.ts
```

---

## Downloader Scripts

Utility scripts in `downloader/` for seeding dog profiles from Instagram data.

**Upload dogs** (reads `downloader/ig_downloads/canile_sanitario_di_bari/posts.csv`):

```bash
python downloader/upload_dogs.py
```

**Remove all dogs** (deletes every dog profile and its R2 media):

```bash
python downloader/remove_all_dogs.py
```

Optional environment variables for both scripts:

| Variable | Default |
| --- | --- |
| `API_BASE_URL` | `https://canilo.alessandro-carella-lavoro.workers.dev` |
| `CANILO_USERNAME` | `admin` |
| `CANILO_PASSWORD` | `admin` |

---

## Documentation

Each folder in `src/` has a `README.md` with purpose, file list, and export contracts. Run `npm run docs:generate` to keep the Exports tables in sync with the code.
