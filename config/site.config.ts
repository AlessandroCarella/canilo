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
}

/**
 * Typed configuration object used throughout the application.
 * All fields are guaranteed to be non-null strings — either from the
 * environment or from the built-in fallback defaults.
 */
export interface SiteConfig {
  /** Display name of the shelter shown in the header and page title. */
  shelterName: string;
  /** Street address displayed in the footer and contact section. */
  shelterAddress: string;
  /** City name displayed alongside the address. */
  shelterCity: string;
  /**
   * WhatsApp contact number in international format without the leading `+`
   * (e.g. `"393331234567"`). Used to construct `wa.me` deep-links.
   */
  whatsappNumber: string;
  /**
   * URL-encoded default message pre-filled in the WhatsApp chat window
   * when a visitor taps the adoption CTA button.
   */
  whatsappDefaultMessage: string;
}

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
    shelterName: env.SHELTER_NAME ?? "Canile Sanitario Bari",
    shelterAddress: env.SHELTER_ADDRESS ?? "Via dei Fiordalisi 24 Zona industriale",
    shelterCity: env.SHELTER_CITY ?? "Bari",
    whatsappNumber: env.WHATSAPP_NUMBER ?? "393518053605",
    whatsappDefaultMessage:
      env.WHATSAPP_DEFAULT_MESSAGE ??
      "Ciao! Sono interessato/a ad adottare un cane dal vostro rifugio.",
  };
}
