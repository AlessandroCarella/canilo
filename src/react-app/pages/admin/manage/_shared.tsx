import type { CSSProperties } from "react";
import { PawIcon } from "../../../components/icons";

export interface DeleteConfirm { id: string; name: string; }

export const selectStyle: CSSProperties = {
  border: "1px solid #d1d5db",
  borderRadius: "0.4rem",
  padding: "0.25rem 0.5rem",
  fontSize: "0.8rem",
  color: "var(--color-admin)",
  cursor: "pointer",
  background: "#fff",
};

export const actionBtn: CSSProperties = {
  border: "none",
  borderRadius: "0.4rem",
  padding: "0.3rem 0.65rem",
  cursor: "pointer",
  fontSize: "0.78rem",
  fontWeight: 500,
};

export function DogThumbnail({ mediaKey, name, size = 64 }: { mediaKey: string; name: string; size?: number }) {
  if (!mediaKey) {
    return (
      <div style={{ width: size, height: size, background: "var(--color-warning-bg)", borderRadius: "0.4rem", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        <PawIcon size={Math.round(size * 0.6)} color="var(--color-warning)" />
      </div>
    );
  }
  return <img src={`/r2/${mediaKey}`} alt={name} style={{ width: size, height: size, borderRadius: "0.4rem", objectFit: "cover", flexShrink: 0 }} />;
}

export function ConfirmDialog({ dogName, onConfirm, onCancel }: { dogName: string; onConfirm: () => void; onCancel: () => void }) {
  return (
    <div style={{ background: "#fff", borderLeft: "4px solid #dc2626", borderRadius: "0.5rem", padding: "0.85rem 1rem", marginTop: "0.5rem", boxShadow: "0 1px 4px rgba(0,0,0,0.1)" }}>
      <p style={{ margin: "0 0 0.75rem", color: "var(--color-admin)", fontSize: "0.875rem" }}>
        Sei sicuro di voler rimuovere <strong>{dogName}</strong>? Questa azione è irreversibile.
      </p>
      <div style={{ display: "flex", gap: "0.5rem" }}>
        <button onClick={onCancel} style={{ background: "none", border: "1px solid #d1d5db", borderRadius: "0.5rem", padding: "0.35rem 0.75rem", cursor: "pointer", color: "var(--color-text-muted)", fontSize: "0.8rem" }}>Annulla</button>
        <button onClick={onConfirm} style={{ background: "var(--color-danger)", border: "none", borderRadius: "0.5rem", padding: "0.35rem 0.75rem", cursor: "pointer", color: "#fff", fontSize: "0.8rem", fontWeight: 600 }}>Elimina</button>
      </div>
    </div>
  );
}
