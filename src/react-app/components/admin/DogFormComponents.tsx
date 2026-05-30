import { useRef, useState } from "react";
import { PERSONALITY_TAGS } from "../../../lib/constants";
export { SectionCard, Toast } from "../ui";

/**
 * Represents a single media file being uploaded or already uploaded in the
 * dog form. `key` is null while the upload is in progress.
 */
export interface MediaItem {
  localId: string;
  file: File;
  key: string | null;
  status: "uploading" | "done" | "error";
  errorMsg: string;
}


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
          background: value ? "#16a34a" : "#d1d5db",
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
      <span style={{ fontSize: "0.95rem", color: "#1e3a5f" }}>{label}</span>
    </div>
  );
}

/** Multi-select chip picker for personality tags plus a custom tag input. */
export function TagChipPicker({
  selected,
  onToggle,
  customTag,
  onCustomTagChange,
  onAddCustom,
  onRemoveCustom,
  customTags,
}: {
  selected: string[];
  onToggle: (tag: string) => void;
  customTag: string;
  onCustomTagChange: (v: string) => void;
  onAddCustom: () => void;
  onRemoveCustom: (tag: string) => void;
  customTags: string[];
}) {
  function chipStyle(active: boolean): React.CSSProperties {
    return {
      borderRadius: "9999px",
      padding: "0.3rem 0.85rem",
      fontSize: "0.85rem",
      fontWeight: 500,
      cursor: "pointer",
      border: active ? "1px solid #1e3a5f" : "1px solid #d1d5db",
      background: active ? "#1e3a5f" : "#fff",
      color: active ? "#fff" : "#1e3a5f",
      whiteSpace: "normal",
    };
  }

  return (
    <div>
      <div style={{ display: "flex", flexWrap: "wrap" as const, gap: "0.5rem" }}>
        {PERSONALITY_TAGS.map((tag) => (
          <button key={tag} style={chipStyle(selected.includes(tag))} onClick={() => onToggle(tag)}>
            {tag}
          </button>
        ))}
        {customTags.map((tag) => (
          <span
            key={tag}
            style={{ ...chipStyle(true), display: "inline-flex", alignItems: "center", gap: "0.35rem" }}
          >
            {tag}
            <span
              onClick={(e) => { e.stopPropagation(); onRemoveCustom(tag); }}
              style={{ cursor: "pointer", fontWeight: 700, fontSize: "1rem", lineHeight: 1 }}
            >
              ×
            </span>
          </span>
        ))}
      </div>
      <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.75rem" }}>
        <input
          type="text"
          value={customTag}
          onChange={(e) => onCustomTagChange(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && onAddCustom()}
          placeholder="Aggiungi tag personalizzato…"
          style={{
            flex: 1,
            minWidth: 0,
            padding: "0.45rem 0.75rem",
            borderRadius: "0.5rem",
            border: "1px solid #d1d5db",
            fontSize: "0.875rem",
            outline: "none",
          }}
        />
        <button
          onClick={onAddCustom}
          style={{
            flexShrink: 0,
            padding: "0.45rem 1rem",
            borderRadius: "0.5rem",
            background: "#f3f4f6",
            color: "#1e3a5f",
            fontWeight: 600,
            border: "1px solid #d1d5db",
            cursor: "pointer",
            fontSize: "0.875rem",
          }}
        >
          Aggiungi
        </button>
      </div>
    </div>
  );
}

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
          border: `2px dashed ${dragging ? "#1e3a5f" : "#d1d5db"}`,
          borderRadius: "0.75rem",
          padding: "2rem",
          textAlign: "center" as const,
          cursor: maxReached ? "not-allowed" : "pointer",
          background: dragging ? "#f0f4ff" : "#fafafa",
          transition: "border-color 0.15s, background 0.15s",
        }}
      >
        <div style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>📁</div>
        <p style={{ color: "#6b7280", margin: 0, fontSize: "0.9rem" }}>
          {maxReached ? "Massimo 10 file raggiunto" : "Trascina foto/video qui o clicca per selezionare"}
        </p>
        <p style={{ color: "#9ca3af", margin: "0.25rem 0 0", fontSize: "0.8rem" }}>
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
                  background: "#f9fafb",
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
                  <div style={{ width: "48px", height: "48px", background: "#e5e7eb", borderRadius: "0.375rem",
                    display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.5rem", flexShrink: 0 }}>
                    📹
                  </div>
                )}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: "0.85rem", color: "#1e3a5f", fontWeight: 500,
                    overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" as const }}>
                    {i === 0 && (
                      <span style={{ background: "#f59e0b", color: "#fff", fontSize: "0.7rem",
                        fontWeight: 700, borderRadius: "9999px", padding: "0.1rem 0.45rem", marginRight: "0.4rem" }}>
                        Principale
                      </span>
                    )}
                    {item.file.name}
                  </div>
                  <div style={{ fontSize: "0.78rem", color: "#6b7280", marginTop: "0.15rem" }}>
                    {item.status === "uploading" && "⏳ Caricamento…"}
                    {item.status === "done" && "✅ Caricato"}
                    {item.status === "error" && `❌ Errore: ${item.errorMsg}`}
                  </div>
                </div>
                <div style={{ display: "flex", gap: "0.25rem", flexShrink: 0 }}>
                  <button onClick={() => onMoveUp(item.localId)} disabled={i === 0} title="Sposta su"
                    style={{ padding: "0.25rem 0.5rem", background: "none", border: "1px solid #d1d5db",
                      borderRadius: "0.375rem", cursor: i === 0 ? "not-allowed" : "pointer",
                      color: i === 0 ? "#d1d5db" : "#374151", fontSize: "0.8rem" }}>↑</button>
                  <button onClick={() => onMoveDown(item.localId)} disabled={i === items.length - 1} title="Sposta giù"
                    style={{ padding: "0.25rem 0.5rem", background: "none", border: "1px solid #d1d5db",
                      borderRadius: "0.375rem", cursor: i === items.length - 1 ? "not-allowed" : "pointer",
                      color: i === items.length - 1 ? "#d1d5db" : "#374151", fontSize: "0.8rem" }}>↓</button>
                  <button onClick={() => onRemove(item.localId)} title="Rimuovi"
                    style={{ padding: "0.25rem 0.5rem", background: "none", border: "1px solid #fca5a5",
                      borderRadius: "0.375rem", cursor: "pointer", color: "#dc2626", fontSize: "0.8rem", fontWeight: 700 }}>×</button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

