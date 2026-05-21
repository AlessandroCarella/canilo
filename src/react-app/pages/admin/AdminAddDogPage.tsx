import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import type { Dog } from "../../../lib/kv";
import { uploadMedia, createDog } from "../../../lib/api";
import { PERSONALITY_TAGS } from "../../../lib/constants";
import { InstagramGenerator } from "../../components/InstagramGenerator";

interface MediaItem {
  localId: string;
  file: File;
  key: string | null;
  status: "uploading" | "done" | "error";
  errorMsg: string;
}

/** Consistent white card wrapper for each form section. */
function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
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
      <h2
        style={{
          color: "#1e3a5f",
          fontWeight: 700,
          fontSize: "1.1rem",
          margin: "0 0 1rem",
        }}
      >
        {title}
      </h2>
      {children}
    </div>
  );
}

/** Animated on/off toggle switch with a label. */
function Toggle({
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
function TagChipPicker({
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
            style={{
              ...chipStyle(true),
              display: "inline-flex",
              alignItems: "center",
              gap: "0.35rem",
            }}
          >
            {tag}
            <span
              onClick={(e) => {
                e.stopPropagation();
                onRemoveCustom(tag);
              }}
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
function MediaUploader({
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
        onDragOver={(e) => {
          e.preventDefault();
          if (!maxReached) setDragging(true);
        }}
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
          {maxReached
            ? "Massimo 10 file raggiunto"
            : "Trascina foto/video qui o clicca per selezionare"}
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
        <div
          style={{
            marginTop: "1rem",
            display: "flex",
            flexDirection: "column" as const,
            gap: "0.5rem",
          }}
        >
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
                  <img
                    src={previewUrl}
                    alt={item.file.name}
                    style={{
                      width: "48px",
                      height: "48px",
                      objectFit: "cover",
                      borderRadius: "0.375rem",
                      flexShrink: 0,
                    }}
                  />
                ) : (
                  <div
                    style={{
                      width: "48px",
                      height: "48px",
                      background: "#e5e7eb",
                      borderRadius: "0.375rem",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "1.5rem",
                      flexShrink: 0,
                    }}
                  >
                    📹
                  </div>
                )}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      fontSize: "0.85rem",
                      color: "#1e3a5f",
                      fontWeight: 500,
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap" as const,
                    }}
                  >
                    {i === 0 && (
                      <span
                        style={{
                          background: "#f59e0b",
                          color: "#fff",
                          fontSize: "0.7rem",
                          fontWeight: 700,
                          borderRadius: "9999px",
                          padding: "0.1rem 0.45rem",
                          marginRight: "0.4rem",
                        }}
                      >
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
                  <button
                    onClick={() => onMoveUp(item.localId)}
                    disabled={i === 0}
                    title="Sposta su"
                    style={{
                      padding: "0.25rem 0.5rem",
                      background: "none",
                      border: "1px solid #d1d5db",
                      borderRadius: "0.375rem",
                      cursor: i === 0 ? "not-allowed" : "pointer",
                      color: i === 0 ? "#d1d5db" : "#374151",
                      fontSize: "0.8rem",
                    }}
                  >
                    ↑
                  </button>
                  <button
                    onClick={() => onMoveDown(item.localId)}
                    disabled={i === items.length - 1}
                    title="Sposta giù"
                    style={{
                      padding: "0.25rem 0.5rem",
                      background: "none",
                      border: "1px solid #d1d5db",
                      borderRadius: "0.375rem",
                      cursor: i === items.length - 1 ? "not-allowed" : "pointer",
                      color: i === items.length - 1 ? "#d1d5db" : "#374151",
                      fontSize: "0.8rem",
                    }}
                  >
                    ↓
                  </button>
                  <button
                    onClick={() => onRemove(item.localId)}
                    title="Rimuovi"
                    style={{
                      padding: "0.25rem 0.5rem",
                      background: "none",
                      border: "1px solid #fca5a5",
                      borderRadius: "0.375rem",
                      cursor: "pointer",
                      color: "#dc2626",
                      fontSize: "0.8rem",
                      fontWeight: 700,
                    }}
                  >
                    ×
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/** Fixed bottom-right toast notification that auto-dismisses after 3 seconds. */
function Toast({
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

/**
 * Admin form for adding a new shelter dog.
 * Uploads media files individually, then submits all dog data as JSON.
 * Shows per-field validation errors and a toast on success or failure.
 */
export default function AdminAddDogPage() {
  const navigate = useNavigate();

  const [mediaItems, setMediaItems] = useState<MediaItem[]>([]);
  const [name, setName] = useState("");
  const [breed, setBreed] = useState("");
  const [ageYears, setAgeYears] = useState(0);
  const [ageMonths, setAgeMonths] = useState(0);
  const [sex, setSex] = useState<"M" | "F">("M");
  const [size, setSize] = useState<"piccolo" | "medio" | "grande">("medio");
  const [isVaccinated, setIsVaccinated] = useState(false);
  const [isSterilized, setIsSterilized] = useState(false);
  const [isMicrochipped, setIsMicrochipped] = useState(false);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [customTags, setCustomTags] = useState<string[]>([]);
  const [customTag, setCustomTag] = useState("");
  const [description, setDescription] = useState("");
  const [arrivalDate, setArrivalDate] = useState(new Date().toISOString().slice(0, 10));
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [createdDog, setCreatedDog] = useState<Dog | null>(null);
  const [instagramModalOpen, setInstagramModalOpen] = useState(false);
  const navTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function handleFilesSelected(files: FileList) {
    const newFiles = Array.from(files).slice(0, 10 - mediaItems.length);
    if (newFiles.length === 0) return;

    const newItems: MediaItem[] = newFiles.map((file) => ({
      localId: crypto.randomUUID(),
      file,
      key: null,
      status: "uploading",
      errorMsg: "",
    }));

    setMediaItems((prev) => [...prev, ...newItems]);

    newItems.forEach((item) => {
      uploadMedia(item.file)
        .then(({ key }) => {
          setMediaItems((prev) =>
            prev.map((m) => (m.localId === item.localId ? { ...m, key, status: "done" } : m))
          );
        })
        .catch((err: unknown) => {
          const msg = err instanceof Error ? err.message : "Errore sconosciuto";
          setMediaItems((prev) =>
            prev.map((m) =>
              m.localId === item.localId ? { ...m, status: "error", errorMsg: msg } : m
            )
          );
        });
    });
  }

  function handleRemoveMedia(localId: string) {
    setMediaItems((prev) => prev.filter((m) => m.localId !== localId));
  }

  function handleMoveUp(localId: string) {
    setMediaItems((prev) => {
      const idx = prev.findIndex((m) => m.localId === localId);
      if (idx <= 0) return prev;
      const next = [...prev];
      [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
      return next;
    });
  }

  function handleMoveDown(localId: string) {
    setMediaItems((prev) => {
      const idx = prev.findIndex((m) => m.localId === localId);
      if (idx === -1 || idx >= prev.length - 1) return prev;
      const next = [...prev];
      [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
      return next;
    });
  }

  function handleToggleTag(tag: string) {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  }

  function handleAddCustomTag() {
    const trimmed = customTag.trim();
    if (!trimmed || customTags.includes(trimmed) || selectedTags.includes(trimmed)) return;
    setCustomTags((prev) => [...prev, trimmed]);
    setCustomTag("");
  }

  function handleRemoveCustomTag(tag: string) {
    setCustomTags((prev) => prev.filter((t) => t !== tag));
  }

  async function handleSubmit() {
    const newErrors: Record<string, string> = {};

    if (!name.trim()) {
      newErrors.name = "Il nome è obbligatorio";
    }

    const uploading = mediaItems.some((m) => m.status === "uploading");
    const done = mediaItems.filter((m) => m.status === "done" && m.key);

    if (uploading) {
      newErrors.media = "Attendi il completamento del caricamento";
    } else if (done.length === 0) {
      newErrors.media = "Aggiungi almeno una foto";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      const mediaKeys = done.map((m) => m.key!);
      const dog = await createDog({
        name: name.trim(),
        breed: breed.trim(),
        ageYears,
        ageMonths,
        sex,
        size,
        description: description.trim(),
        isVaccinated,
        isSterilized,
        isMicrochipped,
        personalityTags: [...selectedTags, ...customTags],
        arrivalDate,
        mediaKeys,
      });
      setCreatedDog(dog);
      setToast({ type: "success", message: "Cane aggiunto con successo!" });
      navTimerRef.current = setTimeout(() => navigate("/admin/gestisci"), 1500);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Errore durante il salvataggio";
      setToast({ type: "error", message: msg });
    } finally {
      setSubmitting(false);
    }
  }

  function fieldLabel(text: string, required?: boolean): React.ReactNode {
    return (
      <p
        style={{
          fontSize: "0.8rem",
          fontWeight: 600,
          color: "#6b7280",
          textTransform: "uppercase" as const,
          letterSpacing: "0.04em",
          margin: "0 0 0.4rem",
        }}
      >
        {text}
        {required && <span style={{ color: "#dc2626", marginLeft: "0.2rem" }}>*</span>}
      </p>
    );
  }

  const inputStyle: React.CSSProperties = {
    width: "100%",
    padding: "0.55rem 0.75rem",
    borderRadius: "0.5rem",
    border: "1px solid #d1d5db",
    fontSize: "0.9rem",
    boxSizing: "border-box" as const,
    outline: "none",
    color: "#1e3a5f",
  };

  function pillToggle(
    label: string,
    active: boolean,
    onClick: () => void
  ): React.ReactNode {
    return (
      <button
        onClick={onClick}
        style={{
          borderRadius: "9999px",
          padding: "0.4rem 1.1rem",
          fontSize: "0.875rem",
          fontWeight: 500,
          cursor: "pointer",
          border: active ? "1px solid #1e3a5f" : "1px solid #d1d5db",
          background: active ? "#1e3a5f" : "#fff",
          color: active ? "#fff" : "#1e3a5f",
        }}
      >
        {label}
      </button>
    );
  }

  return (
    <main style={{ background: "#f5f0eb", minHeight: "100vh" }}>
      <div style={{ background: "#1e3a5f", padding: "2rem 1.5rem" }}>
        <div style={{ maxWidth: "800px", margin: "0 auto" }}>
          <Link
            to="/admin"
            style={{ color: "#cbd5e1", fontSize: "0.875rem", textDecoration: "none" }}
          >
            ← Admin
          </Link>
          <h1
            style={{
              color: "#fff",
              fontWeight: 800,
              fontSize: "1.75rem",
              margin: "0.5rem 0 0",
            }}
          >
            Aggiungi un nuovo cane
          </h1>
        </div>
      </div>

      <div style={{ maxWidth: "800px", margin: "0 auto", padding: "2rem 1.5rem" }}>
        <SectionCard title="📷 Foto e video">
          <MediaUploader
            items={mediaItems}
            onFilesSelected={handleFilesSelected}
            onRemove={handleRemoveMedia}
            onMoveUp={handleMoveUp}
            onMoveDown={handleMoveDown}
          />
          {errors.media && (
            <p style={{ color: "#dc2626", fontSize: "0.875rem", margin: "0.5rem 0 0" }}>
              {errors.media}
            </p>
          )}
        </SectionCard>

        <SectionCard title="📋 Informazioni base">
          <div style={{ marginBottom: "1rem" }}>
            {fieldLabel("Nome", true)}
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Es. Fido"
              style={{ ...inputStyle, borderColor: errors.name ? "#dc2626" : "#d1d5db" }}
            />
            {errors.name && (
              <p style={{ color: "#dc2626", fontSize: "0.8rem", margin: "0.25rem 0 0" }}>
                {errors.name}
              </p>
            )}
          </div>

          <div style={{ marginBottom: "1rem" }}>
            {fieldLabel("Razza")}
            <input
              type="text"
              value={breed}
              onChange={(e) => setBreed(e.target.value)}
              placeholder="Es. Labrador"
              style={inputStyle}
            />
          </div>

          <div style={{ marginBottom: "1rem" }}>
            {fieldLabel("Età")}
            <div style={{ display: "flex", gap: "0.75rem" }}>
              <div style={{ flex: 1 }}>
                <input
                  type="number"
                  min={0}
                  max={30}
                  value={ageYears}
                  onChange={(e) => setAgeYears(Math.max(0, parseInt(e.target.value) || 0))}
                  style={inputStyle}
                />
                <p style={{ fontSize: "0.78rem", color: "#9ca3af", margin: "0.2rem 0 0" }}>
                  Anni
                </p>
              </div>
              <div style={{ flex: 1 }}>
                <input
                  type="number"
                  min={0}
                  max={11}
                  value={ageMonths}
                  onChange={(e) =>
                    setAgeMonths(Math.max(0, Math.min(11, parseInt(e.target.value) || 0)))
                  }
                  style={inputStyle}
                />
                <p style={{ fontSize: "0.78rem", color: "#9ca3af", margin: "0.2rem 0 0" }}>
                  Mesi
                </p>
              </div>
            </div>
          </div>

          <div style={{ marginBottom: "1rem" }}>
            {fieldLabel("Sesso")}
            <div style={{ display: "flex", gap: "0.5rem" }}>
              {pillToggle("♂ Maschio", sex === "M", () => setSex("M"))}
              {pillToggle("♀ Femmina", sex === "F", () => setSex("F"))}
            </div>
          </div>

          <div>
            {fieldLabel("Taglia")}
            <div style={{ display: "flex", gap: "0.5rem" }}>
              {pillToggle("Piccolo", size === "piccolo", () => setSize("piccolo"))}
              {pillToggle("Medio", size === "medio", () => setSize("medio"))}
              {pillToggle("Grande", size === "grande", () => setSize("grande"))}
            </div>
          </div>
        </SectionCard>

        <SectionCard title="🏥 Salute">
          <div style={{ display: "flex", flexDirection: "column" as const, gap: "0.85rem" }}>
            <Toggle value={isVaccinated} onChange={setIsVaccinated} label="Vaccinato" />
            <Toggle value={isSterilized} onChange={setIsSterilized} label="Sterilizzato" />
            <Toggle value={isMicrochipped} onChange={setIsMicrochipped} label="Microchippato" />
          </div>
        </SectionCard>

        <SectionCard title="🐾 Personalità">
          <TagChipPicker
            selected={selectedTags}
            onToggle={handleToggleTag}
            customTag={customTag}
            onCustomTagChange={setCustomTag}
            onAddCustom={handleAddCustomTag}
            onRemoveCustom={handleRemoveCustomTag}
            customTags={customTags}
          />
        </SectionCard>

        <SectionCard title="📝 Descrizione">
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Descrivi il carattere, la storia e le esigenze del cane…"
            rows={5}
            style={{
              ...inputStyle,
              resize: "vertical" as const,
              fontFamily: "inherit",
              lineHeight: 1.6,
            }}
          />
        </SectionCard>

        <SectionCard title="📅 Data arrivo">
          <input
            type="date"
            value={arrivalDate}
            onChange={(e) => setArrivalDate(e.target.value)}
            style={{ ...inputStyle, maxWidth: "220px" }}
          />
        </SectionCard>

        <button
          onClick={handleSubmit}
          disabled={submitting}
          style={{
            background: submitting ? "#6b7280" : "#1e3a5f",
            color: "#fff",
            fontWeight: 700,
            fontSize: "1rem",
            padding: "0.875rem 2.5rem",
            borderRadius: "0.75rem",
            border: "none",
            cursor: submitting ? "not-allowed" : "pointer",
            width: "100%",
            marginBottom: "1.5rem",
          }}
        >
          {submitting ? "Salvataggio…" : "Salva cane"}
        </button>

        {createdDog && (
          <div
            style={{
              background: "#fff",
              borderRadius: "0.75rem",
              padding: "1.25rem",
              boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
              textAlign: "center" as const,
            }}
          >
            <p
              style={{
                fontWeight: 700,
                color: "#1e3a5f",
                fontSize: "1rem",
                margin: "0 0 0.5rem",
              }}
            >
              ✅ Cane aggiunto! Vuoi generare il post Instagram?
            </p>
            <button
              onClick={() => {
                if (navTimerRef.current) clearTimeout(navTimerRef.current);
                setInstagramModalOpen(true);
              }}
              style={{
                border: "2px solid #1e3a5f",
                color: "#1e3a5f",
                background: "#fff",
                borderRadius: "0.5rem",
                padding: "0.5rem 1.25rem",
                fontWeight: 600,
                cursor: "pointer",
                fontSize: "0.9rem",
              }}
            >
              📸 Genera post Instagram
            </button>
          </div>
        )}
      </div>

      <Toast toast={toast} onDismiss={() => setToast(null)} />

      {instagramModalOpen && createdDog && (
        <InstagramGenerator dog={createdDog} onClose={() => setInstagramModalOpen(false)} />
      )}
    </main>
  );
}
