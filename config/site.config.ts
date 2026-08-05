/**
 * Subset of the Cloudflare Workers `Env` bindings consumed by site configuration.
 * Kept self-contained so this module does not depend on the auto-generated
 * `worker-configuration.d.ts` having been run yet.
 */
export interface SiteEnv {
  /** Display name of the shelter, sourced from `[vars].SHELTER_NAME`. */
  SHELTER_NAME?: string;
  /** Street address of the shelter, sourced from `[vars].SHELTER_ADDRESS`. */
  SHELTER_ADDRESS?: string;
  /** City where the shelter is located, sourced from `[vars].SHELTER_CITY`. */
  SHELTER_CITY?: string;
  /** WhatsApp contact number (international format, no `+`), sourced from `[vars].WHATSAPP_NUMBER`. */
  WHATSAPP_NUMBER?: string;
  /** Pre-filled message sent when a visitor taps the WhatsApp CTA, sourced from `[vars].WHATSAPP_DEFAULT_MESSAGE`. */
  WHATSAPP_DEFAULT_MESSAGE?: string;
  /** Google reCAPTCHA v2 public site key, sourced from `[vars].RECAPTCHA_SITE_KEY`. */
  RECAPTCHA_SITE_KEY?: string;
}

import type { SiteConfig } from "../src/shared/types";
export type { SiteConfig } from "../src/shared/types";
import { SHELTER_INFO } from "../src/shared/shelter";

/**
 * Builds a fully-typed {@link SiteConfig} from the Cloudflare Workers environment
 * bindings, falling back to safe defaults for any missing values.
 *
 * @param env - The `Env` bindings object (or any partial subset) provided by
 *   the Workers runtime. In the Hono handler use `c.env` directly.
 * @returns A {@link SiteConfig} object with all fields populated.
 *
 * @example
 * ```ts
 * // Inside a Hono route handler
 * import { getSiteConfig } from "../../config/site.config";
 *
 * app.get("/api/config", (c) => {
 *   const config = getSiteConfig(c.env);
 *   return c.json(config);
 * });
 * ```
 */
export function getSiteConfig(env: SiteEnv): SiteConfig {
  return {
    shelterName: env.SHELTER_NAME ?? SHELTER_INFO.name,
    shelterAddress: env.SHELTER_ADDRESS ?? SHELTER_INFO.address,
    shelterCity: env.SHELTER_CITY ?? SHELTER_INFO.city,
    whatsappNumber: env.WHATSAPP_NUMBER ?? "393518053605",
    whatsappDefaultMessage:
      env.WHATSAPP_DEFAULT_MESSAGE ??
      "Ciao! Sono interessato/a ad adottare un cane dal vostro rifugio.",
    recaptchaSiteKey: env.RECAPTCHA_SITE_KEY ?? "",
  };
}
