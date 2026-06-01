/** Animated on/off toggle switch with a label. */
export function Toggle({
  value,
  onChange,
  label,
}: {
  value: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "0.75rem",
        cursor: "pointer",
        userSelect: "none",
      }}
      onClick={() => onChange(!value)}
    >
      <div
        style={{
          width: "44px",
          height: "24px",
          borderRadius: "9999px",
          background: value ? "var(--color-success)" : "var(--color-border-strong)",
          position: "relative",
          transition: "background 0.2s",
          flexShrink: 0,
        }}
      >
        <div
          style={{
            width: "18px",
            height: "18px",
            borderRadius: "50%",
            background: "#fff",
            position: "absolute",
            top: "3px",
            left: value ? "23px" : "3px",
            transition: "left 0.2s",
            boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
          }}
        />
      </div>
      <span style={{ fontSize: "0.95rem", color: "var(--color-admin)" }}>{label}</span>
    </div>
  );
}
