import { useState, useRef } from "react";
import type { MediaItem } from "./DogFormComponents";

/** Drag-and-drop + click-to-upload media area with per-file progress cards and reorder controls. */
export function MediaUploader({
  items,
  onFilesSelected,
  onRemove,
  onMoveUp,
  onMoveDown,
}: {
  items: MediaItem[];
  onFilesSelected: (files: FileList) => void;
  onRemove: (localId: string) => void;
  onMoveUp: (localId: string) => void;
  onMoveDown: (localId: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const maxReached = items.length >= 10;

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files.length > 0) onFilesSelected(e.dataTransfer.files);
  }

  return (
    <div>
      <div
        onClick={() => !maxReached && inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); if (!maxReached) setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        style={{
          border: `2px dashed ${dragging ? "var(--color-admin)" : "var(--color-border-strong)"}`,
          borderRadius: "0.75rem",
          padding: "2rem",
          textAlign: "center" as const,
          cursor: maxReached ? "not-allowed" : "pointer",
          background: dragging ? "#f0f4ff" : "#fafafa",
          transition: "border-color 0.15s, background 0.15s",
        }}
      >
        <div style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>📁</div>
        <p style={{ color: "var(--color-text-muted)", margin: 0, fontSize: "0.9rem" }}>
          {maxReached ? "Massimo 10 file raggiunto" : "Trascina foto/video qui o clicca per selezionare"}
        </p>
        <p style={{ color: "var(--color-text-muted)", margin: "0.25rem 0 0", fontSize: "0.8rem" }}>
          Immagini e video · max 10 file
        </p>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept="image/*,video/*"
          disabled={maxReached}
          style={{ display: "none" }}
          onChange={(e) => e.target.files && onFilesSelected(e.target.files)}
        />
      </div>

      {items.length > 0 && (
        <div style={{ marginTop: "1rem", display: "flex", flexDirection: "column" as const, gap: "0.5rem" }}>
          {items.map((item, i) => {
            const isImage = item.file.type.startsWith("image/");
            const previewUrl = isImage ? URL.createObjectURL(item.file) : null;
            return (
              <div
                key={item.localId}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.75rem",
                  background: "var(--color-bg-surface)",
                  borderRadius: "0.5rem",
                  padding: "0.6rem 0.75rem",
                  border: "1px solid #e5e7eb",
                }}
              >
                {previewUrl ? (
                  <img src={previewUrl} alt={item.file.name}
                    style={{ width: "48px", height: "48px", objectFit: "cover", borderRadius: "0.375rem", flexShrink: 0 }}
                  />
                ) : (
                  <div style={{ width: "48px", height: "48px", background: "var(--color-border)", borderRadius: "0.375rem",
                    display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.5rem", flexShrink: 0 }}>
                    📹
                  </div>
                )}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: "0.85rem", color: "var(--color-admin)", fontWeight: 500,
                    overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" as const }}>
                    {i === 0 && (
                      <span style={{ background: "var(--color-accent)", color: "#fff", fontSize: "0.7rem",
                        fontWeight: 700, borderRadius: "9999px", padding: "0.1rem 0.45rem", marginRight: "0.4rem" }}>
                        Principale
                      </span>
                    )}
                    {item.file.name}
                  </div>
                  <div style={{ fontSize: "0.78rem", color: "var(--color-text-muted)", marginTop: "0.15rem" }}>
                    {item.status === "uploading" && "⏳ Caricamento…"}
                    {item.status === "done" && "✅ Caricato"}
                    {item.status === "error" && `❌ Errore: ${item.errorMsg}`}
                  </div>
                </div>
                <div style={{ display: "flex", gap: "0.25rem", flexShrink: 0 }}>
                  <button onClick={() => onMoveUp(item.localId)} disabled={i === 0} title="Sposta su"
                    style={{ padding: "0.25rem 0.5rem", background: "none", border: "1px solid #d1d5db",
                      borderRadius: "0.375rem", cursor: i === 0 ? "not-allowed" : "pointer",
                      color: i === 0 ? "var(--color-border-strong)" : "var(--color-text-primary)", fontSize: "0.8rem" }}>↑</button>
                  <button onClick={() => onMoveDown(item.localId)} disabled={i === items.length - 1} title="Sposta giù"
                    style={{ padding: "0.25rem 0.5rem", background: "none", border: "1px solid #d1d5db",
                      borderRadius: "0.375rem", cursor: i === items.length - 1 ? "not-allowed" : "pointer",
                      color: i === items.length - 1 ? "var(--color-border-strong)" : "var(--color-text-primary)", fontSize: "0.8rem" }}>↓</button>
                  <button onClick={() => onRemove(item.localId)} title="Rimuovi"
                    style={{ padding: "0.25rem 0.5rem", background: "none", border: "1px solid #fca5a5",
                      borderRadius: "0.375rem", cursor: "pointer", color: "var(--color-danger)", fontSize: "0.8rem", fontWeight: 700 }}>×</button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
