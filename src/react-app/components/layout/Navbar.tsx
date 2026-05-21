import { useState } from "react";
import { Link } from "react-router-dom";

/** Top navigation bar rendered on every public page. Manages a hamburger mobile menu via internal state. */
export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav style={{ borderBottom: "1px solid #e5e7eb", padding: "0 1rem" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: "56px", maxWidth: "1200px", margin: "0 auto" }}>
        <Link to="/" style={{ fontWeight: 700, fontSize: "1.125rem", textDecoration: "none", color: "inherit" }}>
          Canilo
        </Link>

        {/* Desktop links */}
        <ul style={{ display: "flex", gap: "1.5rem", listStyle: "none", margin: 0, padding: 0, "@media (max-width: 640px)": { display: "none" } } as React.CSSProperties}>
          <li><Link to="/" style={{ textDecoration: "none", color: "inherit" }}>Home</Link></li>
          <li><Link to="/cani" style={{ textDecoration: "none", color: "inherit" }}>Cani in cerca di casa</Link></li>
          <li><Link to="/contatti" style={{ textDecoration: "none", color: "inherit" }}>Contatti</Link></li>
        </ul>

        {/* Hamburger */}
        <button
          onClick={() => setMenuOpen((open) => !open)}
          aria-label="Apri menu"
          style={{ background: "none", border: "none", cursor: "pointer", fontSize: "1.5rem", lineHeight: 1 }}
        >
          {menuOpen ? "✕" : "☰"}
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <ul
          style={{
            listStyle: "none",
            margin: 0,
            padding: "0.5rem 0 1rem",
            display: "flex",
            flexDirection: "column",
            gap: "0.75rem",
            maxWidth: "1200px",
            marginInline: "auto",
          }}
        >
          <li><Link to="/" onClick={() => setMenuOpen(false)} style={{ textDecoration: "none", color: "inherit" }}>Home</Link></li>
          <li><Link to="/cani" onClick={() => setMenuOpen(false)} style={{ textDecoration: "none", color: "inherit" }}>Cani in cerca di casa</Link></li>
          <li><Link to="/contatti" onClick={() => setMenuOpen(false)} style={{ textDecoration: "none", color: "inherit" }}>Contatti</Link></li>
        </ul>
      )}
    </nav>
  );
}
