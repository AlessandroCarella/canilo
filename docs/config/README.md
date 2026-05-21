# Site Configuration

All runtime configuration is managed through Cloudflare Workers environment variables (`[vars]` in `wrangler.json`) and infrastructure bindings (KV, R2).

---

## Environment Variables (`[vars]`)

These are plain string values injected into the Workers runtime. Set them in `wrangler.json` for production, or in a `.dev.vars` file for local development (this file is gitignored by default).

### `SHELTER_NAME`

| Property | Value |
|---|---|
| Type | `string` |
| Default | `"Nome del Rifugio"` |
| Purpose | Display name of the shelter, shown in the page `<title>`, the site header, and any branded copy. |
| Consumed by | `config/site.config.ts` → `SiteConfig.shelterName` |

### `SHELTER_ADDRESS`

| Property | Value |
|---|---|
| Type | `string` |
| Default | `"Indirizzo del Rifugio"` |
| Purpose | Street address of the shelter, displayed in the footer and the contact/location section. |
| Consumed by | `config/site.config.ts` → `SiteConfig.shelterAddress` |

### `SHELTER_CITY`

| Property | Value |
|---|---|
| Type | `string` |
| Default | `"Bari"` |
| Purpose | City name rendered alongside the address. Kept separate to allow independent formatting. |
| Consumed by | `config/site.config.ts` → `SiteConfig.shelterCity` |

### `WHATSAPP_NUMBER`

| Property | Value |
|---|---|
| Type | `string` — international format, **no** leading `+` (e.g. `"393331234567"`) |
| Default | `"39XXXXXXXXXX"` |
| Purpose | Used to build `https://wa.me/<number>` deep-links that open a WhatsApp chat with the shelter. |
| Consumed by | `config/site.config.ts` → `SiteConfig.whatsappNumber` |

### `WHATSAPP_DEFAULT_MESSAGE`

| Property | Value |
|---|---|
| Type | `string` |
| Default | `"Ciao! Sono interessato/a ad adottare un cane dal vostro rifugio."` |
| Purpose | Pre-filled text shown in the WhatsApp composer when a visitor taps the adoption CTA. Appended to the deep-link as a URL-encoded `text` query parameter. |
| Consumed by | `config/site.config.ts` → `SiteConfig.whatsappDefaultMessage` |

---

## Infrastructure Bindings

### `KV` — KV Namespace

| Property | Value |
|---|---|
| Wrangler binding | `KV` |
| Type | `KVNamespace` |
| Purpose | Key-value store for lightweight structured data (e.g. dog profiles, availability flags, cached API responses). |
| Consumed by | `src/worker/index.ts` via `c.env.KV` |

**Provisioning:**

```bash
# Create the namespace in your Cloudflare account
npx wrangler kv namespace create shelter_kv

# The command prints the namespace ID. Copy it and replace the placeholder in wrangler.json:
# "kv_namespaces": [{ "binding": "KV", "id": "REPLACE_WITH_KV_NAMESPACE_ID" }]
```

For local development, Wrangler uses a local SQLite-backed KV simulation automatically — no extra setup needed.

---

### `MEDIA` — R2 Bucket

| Property | Value |
|---|---|
| Wrangler binding | `MEDIA` |
| Bucket name | `shelter-media` |
| Type | `R2Bucket` |
| Purpose | Object storage for dog photos and videos uploaded by shelter staff. Objects are served directly or via a signed URL from the worker. |
| Consumed by | `src/worker/index.ts` via `c.env.MEDIA` |

**Provisioning:**

```bash
# Create the R2 bucket in your Cloudflare account
npx wrangler r2 bucket create shelter-media
```

For local development, Wrangler simulates R2 with a local directory — no extra setup needed.

---

## Local Development

Create a `.dev.vars` file at the project root (never commit this file) to override any `[vars]` during `npm run dev`:

```ini
SHELTER_NAME="Il Mio Rifugio (Dev)"
SHELTER_ADDRESS="Via Roma 1"
SHELTER_CITY="Bari"
WHATSAPP_NUMBER="393331234567"
WHATSAPP_DEFAULT_MESSAGE="Ciao! Messaggio di test."
```

---

## Applying Changes

After modifying `wrangler.json` bindings, regenerate the TypeScript types so the `Env` interface stays in sync:

```bash
npm run cf-typegen
# equivalent to: npx wrangler types
```

This updates `worker-configuration.d.ts` at the project root.
