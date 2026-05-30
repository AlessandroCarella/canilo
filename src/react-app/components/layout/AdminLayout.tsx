import { useState, useEffect } from "react";
import { NavLink, Outlet, Navigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

const navLinkStyle = ({ isActive }: { isActive: boolean }): React.CSSProperties => ({
  display: "block",
  padding: "0.5rem 0.75rem",
  borderRadius: "0.375rem",
  textDecoration: "none",
  color: isActive ? "#fff" : "inherit",
  background: isActive ? "#2563eb" : "transparent",
  fontWeight: isActive ? 600 : 400,
});

/** Admin-page shell: fixed 220px sidebar on desktop, hamburger drawer on mobile. */
export default function AdminLayout() {
  const { isLoggedIn, isLoading, username, isAdmin, logout } = useAuth();
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handler = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (!mobile) setMenuOpen(false);
    };
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler);
  }, []);

  if (isLoading) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <p style={{ color: "#6b7280", fontFamily: "var(--font-sans)", fontSize: "0.9rem" }}>Caricamento…</p>
      </div>
    );
  }

  if (!isLoggedIn) {
    return <Navigate to="/admin/login" replace />;
  }

  function closeMenu() {
    setMenuOpen(false);
  }

  const navLinks = (
    <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: "0.25rem" }}>
      <li><NavLink to="/admin" end style={navLinkStyle} onClick={closeMenu}>Gestisci animali</NavLink></li>
      <li><NavLink to="/admin/aggiungi" style={navLinkStyle} onClick={closeMenu}>Aggiungi animale</NavLink></li>
      <li><NavLink to="/admin/statistiche" style={navLinkStyle} onClick={closeMenu}>Statistiche</NavLink></li>
      <li><NavLink to="/admin/backup" style={navLinkStyle} onClick={closeMenu}>Backup</NavLink></li>
      <li><NavLink to="/admin/banner" style={navLinkStyle} onClick={closeMenu}>Banner</NavLink></li>
      {isAdmin && (
        <li><NavLink to="/admin/utenti" style={navLinkStyle} onClick={closeMenu}>Utenti</NavLink></li>
      )}
      <li style={{ marginTop: "0.25rem", borderTop: "1px solid #e5e7eb", paddingTop: "0.5rem" }}>
        <button
          onClick={() => { logout(); closeMenu(); }}
          style={{
            display: "block",
            width: "100%",
            padding: "0.5rem 0.75rem",
            borderRadius: "0.375rem",
            background: "transparent",
            border: "none",
            cursor: "pointer",
            textAlign: "left" as const,
            fontSize: "inherit",
            color: "#6b7280",
            fontFamily: "inherit",
            fontWeight: 400,
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = "#f3f4f6"; e.currentTarget.style.color = "#374151"; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "#6b7280"; }}
        >
          Esci ({username})
        </button>
      </li>
    </ul>
  );

  if (isMobile) {
    return (
      <div style={{ minHeight: "100vh" }}>
        {/* Mobile top bar */}
        <div
          style={{
            position: "sticky",
            top: 0,
            zIndex: 100,
            background: "#fff",
            borderBottom: "1px solid #e5e7eb",
            padding: "0.75rem 1rem",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <span style={{ fontWeight: 700, fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: "0.05em", color: "#6b7280" }}>
            Admin
          </span>
          <button
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={menuOpen ? "Chiudi menu" : "Apri menu"}
            style={{ background: "none", border: "none", cursor: "pointer", padding: "0.25rem", color: "#374151", lineHeight: 1 }}
          >
            {menuOpen ? (
              <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <line x1="5" y1="5" x2="17" y2="17" />
                <line x1="17" y1="5" x2="5" y2="17" />
              </svg>
            ) : (
              <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <line x1="3" y1="6" x2="19" y2="6" />
                <line x1="3" y1="11" x2="19" y2="11" />
                <line x1="3" y1="16" x2="19" y2="16" />
              </svg>
            )}
          </button>
        </div>

        {/* Drawer overlay + sidebar */}
        {menuOpen && (
          <>
            <div
              onClick={closeMenu}
              style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.3)", zIndex: 150 }}
            />
            <aside
              style={{
                position: "fixed",
                top: 0,
                left: 0,
                bottom: 0,
                width: "240px",
                background: "#fff",
                zIndex: 200,
                padding: "1.5rem 1rem",
                boxShadow: "2px 0 12px rgba(0,0,0,0.15)",
                overflowY: "auto",
              }}
            >
              <p style={{ fontWeight: 700, fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: "0.05em", color: "#6b7280", margin: "0 0 1rem" }}>
                Admin
              </p>
              <nav>{navLinks}</nav>
            </aside>
          </>
        )}

        {/* Page content */}
        <div style={{ padding: "1rem" }}>
          <Outlet />
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", height: "100vh", overflow: "hidden" }}>
      <aside
        style={{
          width: "220px",
          borderRight: "1px solid #e5e7eb",
          padding: "1.5rem 1rem",
          flexShrink: 0,
          height: "100vh",
          overflowY: "auto",
        }}
      >
        <p style={{ fontWeight: 700, fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: "0.05em", color: "#6b7280", margin: "0 0 1rem" }}>
          Admin
        </p>
        <nav>{navLinks}</nav>
      </aside>
      <div style={{ flex: 1, padding: "2rem", overflowY: "auto" }}>
        <Outlet />
      </div>
    </div>
  );
}
