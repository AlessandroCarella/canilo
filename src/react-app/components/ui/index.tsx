import { useEffect } from "react";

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
      <h2 style={{ color: "#1e3a5f", fontWeight: 700, fontSize: "1.1rem", margin: "0 0 1rem" }}>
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
        borderLeft: `4px solid ${toast.type === "success" ? "#16a34a" : "#dc2626"}`,
        maxWidth: "340px",
        fontSize: "0.9rem",
        color: "#1e3a5f",
        fontWeight: 500,
      }}
    >
      {toast.message}
    </div>
  );
}
