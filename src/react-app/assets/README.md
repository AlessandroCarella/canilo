# assets/

Static SVG logo files imported at build time by Vite. These are used as visual branding elements in the application (e.g., framework logos in placeholder or about sections).

---

## Files

| File | Description |
| --- | --- |
| `Cloudflare_Logo.svg` | Cloudflare wordmark logo |
| `hono.svg` | Hono framework logo |
| `react.svg` | React logo |

---

## Usage

Import as a URL string using Vite's static asset handling:

```ts
import cloudflareLogo from "./assets/Cloudflare_Logo.svg";
// cloudflareLogo is a string URL resolved by Vite at build time

<img src={cloudflareLogo} alt="Cloudflare" />
```

No exports — these are binary assets, not TypeScript modules.
