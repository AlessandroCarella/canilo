import { useEffect } from "react";
import type { Animal } from "../../../shared/types";
import { STATUS_LABELS, STATUS_COLORS } from "../../../shared/constants";

export function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div
      style={{
        background: "#fff",
        borderRadius: "0.75rem",
        padding: "1.5rem",
        boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
        marginBottom: "1.5rem",
      }}
    >
      <h2 style={{ color: "var(--color-admin)", fontWeight: 700, fontSize: "1.1rem", margin: "0 0 1rem" }}>
        {title}
      </h2>
      {children}
    </div>
  );
}

export function Toast({
  toast,
  onDismiss,
}: {
  toast: { type: "success" | "error"; message: string } | null;
  onDismiss: () => void;
}) {
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(onDismiss, 3000);
    return () => clearTimeout(t);
  }, [toast, onDismiss]);

  if (!toast) return null;

  return (
    <div
      style={{
        position: "fixed" as const,
        bottom: "1.5rem",
        right: "1.5rem",
        zIndex: 200,
        background: "#fff",
        borderRadius: "0.75rem",
        padding: "1rem 1.25rem",
        boxShadow: "0 4px 16px rgba(0,0,0,0.14)",
        borderLeft: `4px solid ${toast.type === "success" ? "var(--color-success)" : "var(--color-danger)"}`,
        maxWidth: "340px",
        fontSize: "0.9rem",
        color: "var(--color-admin)",
        fontWeight: 500,
      }}
    >
      {toast.message}
    </div>
  );
}

/** Pill badge showing an animal's adoption status with canonical color coding. */
export function StatusBadge({
  status,
  style: extraStyle,
}: {
  status: Animal["status"];
  style?: React.CSSProperties;
}) {
  const { bg, color } = STATUS_COLORS[status];
  return (
    <span
      style={{
        background: bg,
        color,
        borderRadius: "9999px",
        padding: "0.2rem 0.65rem",
        fontSize: "0.75rem",
        fontWeight: 600,
        whiteSpace: "nowrap" as const,
        ...extraStyle,
      }}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}

/** Pill badge showing whether an animal is a cane or gatto. */
export function AnimalTypeBadge({
  animal,
  style: extraStyle,
}: {
  animal: Animal["animal"];
  style?: React.CSSProperties;
}) {
  const isGatto = animal === "gatto";
  return (
    <span
      style={{
        background: isGatto ? "#f0f4ff" : "#fff7ed",
        color: isGatto ? "#3b5bdb" : "#c2410c",
        fontSize: "0.75rem",
        fontWeight: 700,
        padding: "0.2rem 0.65rem",
        borderRadius: "9999px",
        fontFamily: "var(--font-sans)",
        letterSpacing: "0.01em",
        ...extraStyle,
      }}
    >
      {isGatto ? "Gatto" : "Cane"}
    </span>
  );
}
