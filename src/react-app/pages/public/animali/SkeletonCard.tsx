export function SkeletonCard() {
  return (
    <div
      style={{
        background: "var(--color-bg-surface)",
        borderRadius: "var(--radius-lg)",
        overflow: "hidden",
        boxShadow: "var(--shadow-sm)",
        border: "1px solid var(--color-border)",
      }}
    >
      <div style={{ height: "200px", background: "var(--color-bg-muted)" }} />
      <div style={{ padding: "1.25rem" }}>
        <div style={{ height: "16px", background: "var(--color-bg-muted)", borderRadius: "var(--radius-sm)", width: "60%", marginBottom: "0.625rem" }} />
        <div style={{ height: "12px", background: "var(--color-bg-muted)", borderRadius: "var(--radius-sm)", width: "80%", marginBottom: "0.5rem" }} />
        <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.75rem" }}>
          <div style={{ height: "22px", width: "60px", background: "var(--color-bg-muted)", borderRadius: "var(--radius-full)" }} />
          <div style={{ height: "22px", width: "40px", background: "var(--color-bg-muted)", borderRadius: "var(--radius-full)" }} />
        </div>
      </div>
    </div>
  );
}
