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

/** Admin-page shell: fixed 220px sidebar with NavLinks + flex-grow Outlet for content. */
export default function AdminLayout() {
  const { isLoggedIn, isLoading, username, isAdmin, logout } = useAuth();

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

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <aside
        style={{
          width: "220px",
          borderRight: "1px solid #e5e7eb",
          padding: "1.5rem 1rem",
          flexShrink: 0,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <div>
          <p style={{ fontWeight: 700, fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: "0.05em", color: "#6b7280", margin: "0 0 1rem" }}>
            Admin
          </p>
          <nav>
            <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: "0.25rem" }}>
              <li><NavLink to="/admin" end style={navLinkStyle}>Gestisci cani</NavLink></li>
              <li><NavLink to="/admin/aggiungi" style={navLinkStyle}>Aggiungi cane</NavLink></li>
              <li><NavLink to="/admin/statistiche" style={navLinkStyle}>Statistiche</NavLink></li>
              {isAdmin && (
                <li><NavLink to="/admin/utenti" style={navLinkStyle}>Utenti</NavLink></li>
              )}
            </ul>
          </nav>
        </div>

        <div style={{ borderTop: "1px solid #e5e7eb", paddingTop: "1rem" }}>
          <p style={{ fontSize: "0.75rem", color: "#6b7280", margin: "0 0 0.5rem", fontFamily: "var(--font-sans)" }}>
            {username}
          </p>
          <button
            onClick={() => logout()}
            style={{
              width: "100%",
              background: "transparent",
              border: "1px solid #e5e7eb",
              borderRadius: "0.375rem",
              padding: "0.4rem 0.75rem",
              fontSize: "0.8125rem",
              color: "#374151",
              cursor: "pointer",
              textAlign: "left" as const,
              fontFamily: "var(--font-sans)",
            }}
          >
            Esci
          </button>
        </div>
      </aside>
      <div style={{ flex: 1, padding: "2rem" }}>
        <Outlet />
      </div>
    </div>
  );
}
