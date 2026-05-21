import { Link } from "react-router-dom";

/** Site footer with shelter name, address, WhatsApp link, and links to /privacy and /cookie. */
export default function Footer() {
  return (
    <footer style={{ borderTop: "1px solid #e5e7eb", padding: "2rem 1rem", marginTop: "auto" }}>
      <div style={{ maxWidth: "1200px", margin: "0 auto", display: "flex", flexWrap: "wrap", gap: "1rem", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <p style={{ margin: "0 0 0.25rem", fontWeight: 600 }}>Nome del Rifugio</p>
          <p style={{ margin: "0 0 0.25rem", color: "#6b7280" }}>Indirizzo del Rifugio, Bari</p>
          <a
            href="https://wa.me/39XXXXXXXXXX"
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: "#16a34a", textDecoration: "none" }}
          >
            Contattaci su WhatsApp
          </a>
        </div>
        <nav aria-label="Link legali">
          <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", gap: "1rem" }}>
            <li><Link to="/privacy" style={{ color: "#6b7280", textDecoration: "none", fontSize: "0.875rem" }}>Privacy Policy</Link></li>
            <li><Link to="/cookie" style={{ color: "#6b7280", textDecoration: "none", fontSize: "0.875rem" }}>Cookie Policy</Link></li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}
