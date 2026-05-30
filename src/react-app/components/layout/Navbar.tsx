import { useState } from "react";
import { Link } from "react-router-dom";
import "./Navbar.css";
import { MenuIcon, XIcon } from "../icons";

const NAV_LINKS = [
  { to: "/", label: "Home" },
  { to: "/adotta", label: "Adotta" },
  { to: "/contatti", label: "Contatti" },
];

/**
 * Top navigation bar rendered on every public page.
 * Desktop (≥ 768 px) shows the link list; mobile shows the hamburger toggle
 * which expands a stacked menu. Visibility is driven by CSS media queries in
 * `Navbar.css`, not JS — so there is no flash on resize.
 */
export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav className="navbar" aria-label="Navigazione principale">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand" aria-label="Canile Sanitario di Bari — Home">
          Canile sanitario di Bari
        </Link>

        <ul className="navbar-links">
          {NAV_LINKS.map((link) => (
            <li key={link.to}>
              <Link to={link.to}>{link.label}</Link>
            </li>
          ))}
        </ul>

        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label={menuOpen ? "Chiudi menu" : "Apri menu"}
          aria-expanded={menuOpen}
          aria-controls="navbar-mobile-menu"
          className="navbar-toggle"
        >
          {menuOpen ? <XIcon size={24} /> : <MenuIcon />}
        </button>
      </div>

      {menuOpen && (
        <div id="navbar-mobile-menu" className="navbar-mobile">
          <ul>
            {NAV_LINKS.map((link) => (
              <li key={link.to}>
                <Link to={link.to} onClick={() => setMenuOpen(false)}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </nav>
  );
}
