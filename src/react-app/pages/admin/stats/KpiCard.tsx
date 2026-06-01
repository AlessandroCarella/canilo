import type { CSSProperties } from "react";

export function KpiCard({ label, value, sub }: { label: string; value: number; sub?: string }) {
  const cardStyle: CSSProperties = { background: "#fff", borderRadius: "12px", padding: "1.25rem 1rem", boxShadow: "0 1px 4px rgba(0,0,0,0.08)", display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: "0.25rem" };
  return (
    <div style={cardStyle}>
      <span style={{ fontSize: "2rem", fontWeight: 800, color: "var(--color-admin)", lineHeight: 1 }}>{value}</span>
      <span style={{ fontSize: "0.75rem", color: "var(--color-text-muted)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>{label}</span>
      {sub && <span style={{ fontSize: "0.75rem", color: "#9ca3af", marginTop: "0.1rem" }}>{sub}</span>}
    </div>
  );
}
