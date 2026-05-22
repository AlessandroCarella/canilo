import { Link } from "react-router-dom";
import { SHELTER_INFO, SHELTER_LINKS } from "../../../lib/shelter";

function InstagramIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

function MapPinIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}

const footerStyles = {
  footer: {
    borderTop: "1px solid var(--color-border)",
    background: "var(--color-surface-2)",
    padding: "2.5rem 0 2rem",
    marginTop: "auto",
  } as React.CSSProperties,
  inner: {
    width: "100%",
    maxWidth: "var(--container-max)",
    margin: "0 auto",
    padding: "0 var(--container-px)",
    display: "grid",
    gridTemplateColumns: "1fr",
    gap: "2rem",
  } as React.CSSProperties,
  brand: {
    fontFamily: "var(--font-display)",
    fontSize: "var(--text-lg)",
    fontWeight: 700,
    color: "var(--color-anchor-800)",
    margin: 0,
  } as React.CSSProperties,
  addressLink: {
    display: "inline-flex",
    alignItems: "center",
    gap: "0.5rem",
    color: "var(--color-text-muted)",
    fontSize: "var(--text-sm)",
    marginTop: "0.5rem",
    transition: "color var(--duration-base) var(--ease)",
  } as React.CSSProperties,
  socialRow: {
    display: "flex",
    gap: "0.75rem",
    marginTop: "1rem",
  } as React.CSSProperties,
  socialBtn: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    width: "40px",
    height: "40px",
    borderRadius: "var(--radius-full)",
    background: "var(--color-surface)",
    color: "var(--color-anchor-700)",
    border: "1px solid var(--color-border)",
    transition:
      "background-color var(--duration-base) var(--ease), color var(--duration-base) var(--ease), border-color var(--duration-base) var(--ease)",
  } as React.CSSProperties,
  legal: {
    display: "flex",
    flexDirection: "column",
    gap: "0.5rem",
  } as React.CSSProperties,
  legalLink: {
    color: "var(--color-text-muted)",
    fontSize: "var(--text-sm)",
  } as React.CSSProperties,
  bottom: {
    maxWidth: "var(--container-max)",
    margin: "1.5rem auto 0",
    padding: "1rem var(--container-px) 0",
    borderTop: "1px solid var(--color-border)",
    color: "var(--color-text-subtle)",
    fontSize: "var(--text-xs)",
    textAlign: "center" as const,
  } as React.CSSProperties,
};

/**
 * Site footer with shelter name, address (linked to Google Maps), social
 * media buttons (Instagram + Facebook), and legal links (/privacy, /cookie).
 * No email contact — visitors reach the shelter via WhatsApp from /contatti.
 */
export default function Footer() {
  return (
    <footer style={footerStyles.footer}>
      <div
        style={{
          ...footerStyles.inner,
          gridTemplateColumns: "minmax(0, 2fr) minmax(0, 1fr)",
        }}
        className="footer-grid"
      >
        <div>
          <p style={footerStyles.brand}>{SHELTER_INFO.name}</p>
          <a
            href={SHELTER_LINKS.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={footerStyles.addressLink}
            aria-label="Apri indirizzo del rifugio in Google Maps"
          >
            <MapPinIcon />
            {SHELTER_INFO.address}, {SHELTER_INFO.city}
          </a>

          <div style={footerStyles.socialRow} aria-label="Profili social del rifugio">
            <a
              href={SHELTER_LINKS.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={footerStyles.socialBtn}
              aria-label="Instagram del Canile Sanitario di Bari"
            >
              <InstagramIcon />
            </a>
            <a
              href={SHELTER_LINKS.facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={footerStyles.socialBtn}
              aria-label="Facebook del Canile Sanitario di Bari"
            >
              <FacebookIcon />
            </a>
          </div>
        </div>

        <nav aria-label="Link legali">
          <ul style={{ listStyle: "none", margin: 0, padding: 0, ...footerStyles.legal }}>
            <li>
              <Link to="/privacy" style={footerStyles.legalLink}>
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link to="/cookie" style={footerStyles.legalLink}>
                Cookie Policy
              </Link>
            </li>
          </ul>
        </nav>
      </div>

      <p style={footerStyles.bottom}>
        © {new Date().getFullYear()} {SHELTER_INFO.name}. Tutti i diritti riservati.
      </p>
    </footer>
  );
}
