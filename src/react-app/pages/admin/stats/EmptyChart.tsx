import type { CSSProperties } from "react";

export function EmptyChart() {
  const style: CSSProperties = { minHeight: "220px", background: "var(--color-bg-surface)", borderRadius: "0.5rem", display: "flex", alignItems: "center", justifyContent: "center", color: "#9ca3af", fontSize: "0.9375rem" };
  return <div style={style}>Nessun dato disponibile ancora</div>;
}
