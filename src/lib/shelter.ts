/**
 * Static shelter info used by frontend components.
 *
 * Static display values (name, address, social/maps URLs) live here so they
 * don't require an API roundtrip and aren't lost if the worker is unavailable.
 * Runtime-configurable values (WhatsApp number + default message) come from
 * `config/site.config.ts` via `getSiteConfig()`.
 */
export const SHELTER_INFO = {
	name: "Canile Sanitario Bari",
	address: "Via dei Fiordalisi 24 Zona industriale",
	city: "Bari",
} as const;

export const SHELTER_LINKS = {
	mapsUrl: "https://maps.app.goo.gl/3bEaXS31mE9THVg89",
	instagramUrl: "https://www.instagram.com/canile_sanitario_di_bari/",
	facebookUrl:
		"https://www.facebook.com/people/Canile-Sanitario-di-BARI-Nati-per-Amarti-OdV/100064362834829/",
} as const;

/**
 * Builds the WhatsApp deep-link URL from a runtime `SiteConfig`.
 * Returns `"#"` if config has not loaded yet.
 */
export function buildWhatsAppUrl(
	number: string | undefined,
	message: string | undefined,
): string {
	if (!number) return "#";
	const text = message ? `?text=${encodeURIComponent(message)}` : "";
	return `https://wa.me/${number}${text}`;
}
