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

/**
 * Site footer — deep warm brown background, cream text, terracotta top border.
 */
export default function Footer() {
  const FOOTER_BG = "#2E241C";
  const TEXT_PRIMARY = "#FDF7ED";
  const TEXT_SECONDARY = "rgba(253, 247, 237, 0.70)";
  const ACCENT = "#D4A84B";
  const BORDER_TOP = "#C4704A";

  return (
    <footer
      style={{
        background: FOOTER_BG,
        borderTop: `3px solid ${BORDER_TOP}`,
        padding: "2.5rem 0 2rem",
        marginTop: "auto",
      }}
    >
      {/* Wave separator at the top — draws the preceding section into the footer */}
      <div
        style={{
          width: "100%",
          maxWidth: "var(--container-max)",
          margin: "0 auto",
          padding: "0 var(--container-px)",
          display: "grid",
          gridTemplateColumns: "minmax(0, 2fr) minmax(0, 1fr)",
          gap: "2rem",
        }}
        className="footer-grid"
      >
        {/* Brand + address + social */}
        <div>
          <p
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "var(--text-lg)",
              fontWeight: 700,
              color: TEXT_PRIMARY,
              margin: 0,
            }}
          >
            {SHELTER_INFO.name}
          </p>

          <a
            href={SHELTER_LINKS.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.5rem",
              color: TEXT_SECONDARY,
              fontSize: "var(--text-sm)",
              marginTop: "0.5rem",
              transition: "color var(--duration-base) ease-out",
              fontFamily: "var(--font-sans)",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.color = ACCENT)}
            onMouseLeave={(e) => (e.currentTarget.style.color = TEXT_SECONDARY)}
            aria-label="Apri indirizzo del rifugio in Google Maps"
          >
            <MapPinIcon />
            {SHELTER_INFO.address}, {SHELTER_INFO.city}
          </a>

          <div
            style={{ display: "flex", gap: "0.75rem", marginTop: "1rem" }}
            aria-label="Profili social del rifugio"
          >
            <a
              href={SHELTER_LINKS.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                width: "40px",
                height: "40px",
                borderRadius: "var(--radius-full)",
                background: "rgba(253, 247, 237, 0.08)",
                color: TEXT_SECONDARY,
                border: "1px solid rgba(253, 247, 237, 0.15)",
                cursor: "pointer",
                transition: "all var(--duration-base) ease-out",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = ACCENT;
                e.currentTarget.style.borderColor = ACCENT;
                e.currentTarget.style.background = "rgba(212, 168, 75, 0.12)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = TEXT_SECONDARY;
                e.currentTarget.style.borderColor = "rgba(253, 247, 237, 0.15)";
                e.currentTarget.style.background = "rgba(253, 247, 237, 0.08)";
              }}
              aria-label="Instagram del Canile Sanitario di Bari"
            >
              <InstagramIcon />
            </a>
            <a
              href={SHELTER_LINKS.facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                width: "40px",
                height: "40px",
                borderRadius: "var(--radius-full)",
                background: "rgba(253, 247, 237, 0.08)",
                color: TEXT_SECONDARY,
                border: "1px solid rgba(253, 247, 237, 0.15)",
                cursor: "pointer",
                transition: "all var(--duration-base) ease-out",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = ACCENT;
                e.currentTarget.style.borderColor = ACCENT;
                e.currentTarget.style.background = "rgba(212, 168, 75, 0.12)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = TEXT_SECONDARY;
                e.currentTarget.style.borderColor = "rgba(253, 247, 237, 0.15)";
                e.currentTarget.style.background = "rgba(253, 247, 237, 0.08)";
              }}
              aria-label="Facebook del Canile Sanitario di Bari"
            >
              <FacebookIcon />
            </a>
          </div>
        </div>

        {/* Legal links */}
        <nav aria-label="Link legali">
          <p
            style={{
              fontFamily: "var(--font-sans)",
              fontWeight: 600,
              fontSize: "var(--text-sm)",
              color: TEXT_PRIMARY,
              margin: "0 0 0.75rem",
              textTransform: "uppercase",
              letterSpacing: "0.06em",
            }}
          >
            Legale
          </p>
          <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <li>
              <Link
                to="/privacy"
                style={{
                  color: TEXT_SECONDARY,
                  fontSize: "var(--text-sm)",
                  fontFamily: "var(--font-sans)",
                  transition: "color var(--duration-base) ease-out",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.color = ACCENT)}
                onMouseLeave={(e) => (e.currentTarget.style.color = TEXT_SECONDARY)}
              >
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link
                to="/cookie"
                style={{
                  color: TEXT_SECONDARY,
                  fontSize: "var(--text-sm)",
                  fontFamily: "var(--font-sans)",
                  transition: "color var(--duration-base) ease-out",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.color = ACCENT)}
                onMouseLeave={(e) => (e.currentTarget.style.color = TEXT_SECONDARY)}
              >
                Cookie Policy
              </Link>
            </li>
          </ul>
        </nav>
      </div>

      <p
        style={{
          maxWidth: "var(--container-max)",
          margin: "1.5rem auto 0",
          padding: "1rem var(--container-px) 0",
          borderTop: "1px solid rgba(253, 247, 237, 0.10)",
          color: TEXT_SECONDARY,
          fontSize: "var(--text-xs)",
          textAlign: "center",
          fontFamily: "var(--font-sans)",
        }}
      >
        © {new Date().getFullYear()} {SHELTER_INFO.name}. Tutti i diritti riservati.
      </p>
    </footer>
  );
}
