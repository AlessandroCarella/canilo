# Canilo

Adoption website for a dog shelter. Visitors browse the dogs and contact the shelter on WhatsApp; staff manage dog profiles, photos, adoption status and visit statistics from an admin area.

## Overview

Built in 2026 as volunteer work for the Canile Sanitario Bari, a dog shelter in Bari, Italy. The interface is in Italian. The app is a React single-page app served by a Hono backend on Cloudflare Workers, with dog profiles and counters in Workers KV and photos and videos in R2, so it fits in Cloudflare's free tier.

Status: parked. The site never went live: the shelter does not use it, and the deployment used during development is offline.

## Features

Public site:

- Home page with an optional banner, live counts of available and adopted dogs, how adoption works, featured dogs and a map.
- Adoption list with filters for size, sex and age group, plus search by name or breed.
- Dog detail page with photo gallery, health and personality information, and a WhatsApp button that opens a pre-filled message and records the contact.
- Contact page with WhatsApp link, shelter address, map, social links and an FAQ.
- Privacy and cookie policy pages. Page views are counted only after the visitor accepts the cookie banner.
- Per-IP page-load rate limit; a visitor over the limit gets a reCAPTCHA v2 challenge.

Admin area (`/admin`, login required):

- Add, edit and delete dogs, with drag-and-drop photo and video upload to R2 and reordering (the first file is the main photo).
- Dog list with status filter (available / adopted), name search and inline status change. Status history is kept; a change reversed within 12 hours is cancelled out.
- Instagram post generator: builds an Italian caption and hashtag block from a dog's profile, with copy buttons and a post preview.
- Statistics for a chosen date range: top viewed and top contacted dogs, daily unique visitors and daily page views (Recharts), with export to Excel.
- Backup: a ZIP with all dog profiles as JSON, their media files, and an all-time statistics workbook.
- Home page banner editor (image, title, text, link).
- Two roles: `admin` creates and deletes `user` accounts; every user can change their own password. Login attempts are rate limited per IP.

## Tech Stack

React 19, TypeScript, Vite 6, React Router 7, Recharts, Hono 4 on Cloudflare Workers, Workers KV, R2, SheetJS (`xlsx`) and `fflate` for exports, Wrangler 4.

## Getting Started

### Requirements

- Node.js 20 or later and npm.
- A Cloudflare account, only to deploy.

### Installation

```bash
npm install
```

### Running locally

Build the app, then serve it with Wrangler. Wrangler simulates KV and R2 locally, so no Cloudflare account is needed:

```bash
npm run build
npx wrangler dev
```

The site is at `http://localhost:8787`.

For hot reload, keep `wrangler dev` running and start the Vite dev server in a second terminal with `VITE_API_URL` pointing at it:

```bash
VITE_API_URL=http://localhost:8787 npm run dev
```

The Vite dev server proxies `/api` and `/r2` to `VITE_API_URL`. When the variable is not set, it proxies to the deployed worker URL in `vite.config.ts` (`DEPLOYED_URL`), which is offline. Against a real deployment, edits and deletes made in development change live data.

### First login

When no users exist, the worker creates a default `admin` account on the first login request at `/admin/login`. Change its password immediately on the Users page (`/admin/utenti`), then create the other staff accounts there.

### Deploying to Cloudflare

1. Log in to Cloudflare:

   ```bash
   npx wrangler login
   ```

2. Create a KV namespace and copy the `id` from the output into `wrangler.json` under `kv_namespaces[0].id`:

   ```bash
   npx wrangler kv namespace create KV
   ```

3. Create the R2 bucket. The name `shelter-media` is already set in `wrangler.json`:

   ```bash
   npx wrangler r2 bucket create shelter-media
   ```

4. Edit the `vars` block in `wrangler.json`:

   | Variable | Description |
   | --- | --- |
   | `SHELTER_NAME` | Shelter display name |
   | `SHELTER_ADDRESS` | Street address |
   | `SHELTER_CITY` | City |
   | `WHATSAPP_NUMBER` | WhatsApp number in international format, without `+` |
   | `WHATSAPP_DEFAULT_MESSAGE` | Pre-filled WhatsApp message |
   | `RECAPTCHA_SITE_KEY` | Google reCAPTCHA v2 site key |

   Store the matching reCAPTCHA secret as a Worker secret. Without it, the captcha cannot be verified:

   ```bash
   npx wrangler secret put RECAPTCHA_SECRET
   ```

5. Build and deploy:

   ```bash
   npm run build
   npm run deploy
   ```

### npm scripts

| Script | Description |
| --- | --- |
| `dev` | Vite dev server with hot reload |
| `build` | TypeScript check and Vite production build |
| `preview` | Build, then serve the build with `vite preview` (same `/api` proxy as `dev`) |
| `deploy` | `wrangler deploy` of the last build |
| `check` | `tsc`, `vite build` and `wrangler deploy --dry-run` |
| `lint` | ESLint over the project |
| `cf-typegen` | Regenerate `worker-configuration.d.ts` from the `wrangler.json` bindings |

## Project Structure

```text
canilo/
├── config/site.config.ts      # Builds the shelter config served at /api/config from wrangler.json vars
├── public/                    # Static files copied as-is
├── src/
│   ├── lib/
│   │   ├── client/api.ts      # Frontend fetch wrappers for the API
│   │   └── server/kv.ts       # KV keys, read/write helpers, rate limiting
│   ├── shared/                # Types, labels, formatting, Excel report columns (used by both sides)
│   ├── react-app/
│   │   ├── App.tsx            # Route tree
│   │   ├── main.tsx           # Vite entry point
│   │   ├── components/        # layout/, admin/ form parts, instagram/, ui/, icons/
│   │   ├── contexts/          # Auth, cookie consent, captcha
│   │   ├── hooks/
│   │   └── pages/
│   │       ├── public/        # Public pages and their sections
│   │       └── admin/         # Admin pages, manage/ and stats/ helpers
│   └── worker/
│       ├── index.ts           # Hono app: auth, route registration, R2 media serving
│       ├── middleware.ts      # requireAuth, requireAdmin
│       ├── password.ts        # PBKDF2 hashing, default account bootstrap
│       ├── routes/            # dogs, banner, stats, users, backup
│       └── services/          # Dog status history
├── wrangler.json              # Worker config: bindings and vars
└── vite.config.ts             # Vite plugins and dev proxy
```

### Pages

| Path | Page |
| --- | --- |
| `/` | Home |
| `/adotta` | Adoption list |
| `/adotta/:id` | Dog detail |
| `/contatti` | Contact |
| `/privacy`, `/cookie` | Privacy and cookie policies |
| `/admin/login` | Staff login |
| `/admin`, `/admin/gestisci` | Manage dogs |
| `/admin/aggiungi` | Add a dog |
| `/admin/modifica/:id` | Edit a dog |
| `/admin/statistiche` | Statistics |
| `/admin/banner` | Banner editor |
| `/admin/backup` | Backup download |
| `/admin/utenti` | Users and password change |

### API

The worker uses two bindings: `KV` (Workers KV: dog profiles, users, sessions, counters) and `MEDIA` (R2: photos and videos). Routes marked "login" need a session token from `/api/auth/login`; "admin" also needs the `admin` role.

| Method | Path | Access | Description |
| --- | --- | --- | --- |
| GET | `/api/config` | public | Shelter name, address, WhatsApp settings and reCAPTCHA site key |
| POST | `/api/auth/login`, `/api/auth/logout` | public | Start or end a session |
| GET | `/api/auth/me` | login | Current user and role |
| GET | `/api/dogs`, `/api/dogs/:id` | public | List dogs or get one |
| POST | `/api/dogs/:id/contact` | public | Record a WhatsApp contact for a dog |
| GET | `/api/stats` | public | Counts of available and adopted dogs |
| POST | `/api/stats/pageview` | public | Record a page view (rate limited per IP) |
| POST | `/api/stats/contact` | public | Record a general WhatsApp contact |
| POST | `/api/captcha/verify` | public | Verify a reCAPTCHA token and reset the page-load limit |
| GET | `/api/banner` | public | Current home page banner |
| GET | `/r2/:key` | public | Serve a media file from R2 |
| POST | `/api/dogs` | login | Create a dog |
| PATCH | `/api/dogs/:id` | login | Change a dog's status |
| GET | `/api/admin/dogs` | login | List dogs for the admin area |
| PUT, DELETE | `/api/admin/dogs/:id` | login | Update a dog, or delete it with its media |
| POST | `/api/imagesVideo/upload` | login | Upload one file (`multipart/form-data`, field `file`) to R2 |
| PUT | `/api/banner` | login | Update the banner |
| GET | `/api/admin/stats?from=YYYY-MM-DD&to=YYYY-MM-DD` | login | Daily views and per-dog contacts (default: last 30 days) |
| GET | `/api/admin/backup` | login | Download the backup ZIP |
| PUT | `/api/admin/users/:username/password` | login | Change a password (own, or any for admins) |
| GET, POST | `/api/admin/users` | admin | List or create users |
| DELETE | `/api/admin/users/:username` | admin | Delete a non-admin user |

## License

Licensed under the GNU General Public License v3.0. See [LICENSE](LICENSE).
