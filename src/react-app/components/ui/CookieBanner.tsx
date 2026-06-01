import { Link } from "react-router-dom";
import { useConsentContext } from "../../hooks/useConsentContext";

/**
 * Cookie consent banner fixed at the bottom of the viewport. Appears on every
 * page until the user clicks "Accetto", at which point consent is stored in
 * localStorage (`cookie_consent = "true"`) and the banner is hidden permanently.
 * Renders nothing if the user has already consented.
 */
export default function CookieBanner() {
  const { hasConsent, grantConsent } = useConsentContext();

  if (hasConsent) return null;

  return (
    <div
      style={{
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 9999,
        background: "rgba(30,58,95,0.97)",
        color: "#fff",
        padding: "1rem 1.5rem",
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        gap: "1rem",
        boxShadow: "0 -2px 12px rgba(0,0,0,0.18)",
      }}
    >
      <p style={{ margin: 0, flex: 1, fontSize: "0.9rem", lineHeight: 1.5, minWidth: "200px" }}>
        Questo sito utilizza solo cookie tecnici necessari al funzionamento. Non utilizziamo
        cookie di profilazione o tracciamento di terze parti.
      </p>
      <div style={{ display: "flex", gap: "0.75rem", flexShrink: 0 }}>
        <Link
          to="/cookie"
          style={{
            color: "#93c5fd",
            fontSize: "0.875rem",
            textDecoration: "underline",
            whiteSpace: "nowrap",
          }}
        >
          Scopri di più
        </Link>
        <button
          onClick={grantConsent}
          style={{
            background: "#16a34a",
            color: "#fff",
            border: "none",
            borderRadius: "0.5rem",
            padding: "0.5rem 1.25rem",
            fontWeight: 700,
            fontSize: "0.9rem",
            cursor: "pointer",
            whiteSpace: "nowrap",
          }}
        >
          Accetto
        </button>
      </div>
    </div>
  );
}
