import { NavLink, Outlet } from "react-router-dom";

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
  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <aside style={{ width: "220px", borderRight: "1px solid #e5e7eb", padding: "1.5rem 1rem", flexShrink: 0 }}>
        <p style={{ fontWeight: 700, fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: "0.05em", color: "#6b7280", margin: "0 0 1rem" }}>
          Admin
        </p>
        <nav>
          <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: "0.25rem" }}>
            <li><NavLink to="/admin" end style={navLinkStyle}>Dashboard</NavLink></li>
            <li><NavLink to="/admin/aggiungi" style={navLinkStyle}>Aggiungi cane</NavLink></li>
            <li><NavLink to="/admin/gestisci" style={navLinkStyle}>Gestisci cani</NavLink></li>
            <li><NavLink to="/admin/statistiche" style={navLinkStyle}>Statistiche</NavLink></li>
          </ul>
        </nav>
      </aside>
      <div style={{ flex: 1, padding: "2rem" }}>
        <Outlet />
      </div>
    </div>
  );
}
