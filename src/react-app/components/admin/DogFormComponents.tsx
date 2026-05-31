import { useState, useRef } from "react";
import { PERSONALITY_TAGS } from "../../../shared/constants";
import { SectionCard, Toast } from "../ui";
export { SectionCard, Toast };

// ── Types ──────────────────────────────────────────────────────────────────

export interface MediaItem {
  localId: string;
  file: File;
  key: string | null;
  status: "uploading" | "done" | "error";
  errorMsg: string;
}

export interface DogFormState {
  animalType: "cane" | "gatto";
  name: string;
  breed: string;
  ageYears: number;
  ageMonths: number;
  sex: "M" | "F";
  size: "piccolo" | "medio" | "grande";
  ageCategory: "cucciolo" | "adulto" | "anziano";
  isVaccinated: boolean;
  isSterilized: boolean;
  isMicrochipped: boolean;
  selectedTags: string[];
  customTags: string[];
  customTag: string;
  description: string;
  arrivalDate: string;
}

export type DogFormSetters = {
  setAnimalType: (v: "cane" | "gatto") => void;
  setName: (v: string) => void;
  setBreed: (v: string) => void;
  setAgeYears: (v: number) => void;
  setAgeMonths: (v: number) => void;
  setSex: (v: "M" | "F") => void;
  setSize: (v: "piccolo" | "medio" | "grande") => void;
  setAgeCategory: (v: "cucciolo" | "adulto" | "anziano") => void;
  setIsVaccinated: (v: boolean) => void;
  setIsSterilized: (v: boolean) => void;
  setIsMicrochipped: (v: boolean) => void;
  setSelectedTags: React.Dispatch<React.SetStateAction<string[]>>;
  setCustomTags: React.Dispatch<React.SetStateAction<string[]>>;
  setCustomTag: (v: string) => void;
  setDescription: (v: string) => void;
  setArrivalDate: (v: string) => void;
};

// ── useDogForm hook ────────────────────────────────────────────────────────

export function useDogForm(): DogFormState & DogFormSetters {
  const [animalType, setAnimalType] = useState<"cane" | "gatto">("cane");
  const [name, setName] = useState("");
  const [breed, setBreed] = useState("");
  const [ageYears, setAgeYears] = useState(0);
  const [ageMonths, setAgeMonths] = useState(0);
  const [sex, setSex] = useState<"M" | "F">("M");
  const [size, setSize] = useState<"piccolo" | "medio" | "grande">("medio");
  const [ageCategory, setAgeCategory] = useState<"cucciolo" | "adulto" | "anziano">("adulto");
  const [isVaccinated, setIsVaccinated] = useState(false);
  const [isSterilized, setIsSterilized] = useState(false);
  const [isMicrochipped, setIsMicrochipped] = useState(false);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [customTags, setCustomTags] = useState<string[]>([]);
  const [customTag, setCustomTag] = useState("");
  const [description, setDescription] = useState("");
  const [arrivalDate, setArrivalDate] = useState(new Date().toISOString().slice(0, 10));

  return {
    animalType, setAnimalType,
    name, setName,
    breed, setBreed,
    ageYears, setAgeYears,
    ageMonths, setAgeMonths,
    sex, setSex,
    size, setSize,
    ageCategory, setAgeCategory,
    isVaccinated, setIsVaccinated,
    isSterilized, setIsSterilized,
    isMicrochipped, setIsMicrochipped,
    selectedTags, setSelectedTags,
    customTags, setCustomTags,
    customTag, setCustomTag,
    description, setDescription,
    arrivalDate, setArrivalDate,
  };
}

// ── Internal form-layout helpers ───────────────────────────────────────────

function fieldLabel(text: string, required?: boolean): React.ReactNode {
  return (
    <p
      style={{
        fontSize: "0.8rem",
        fontWeight: 600,
        color: "var(--color-text-muted)",
        textTransform: "uppercase" as const,
        letterSpacing: "0.04em",
        margin: "0 0 0.4rem",
      }}
    >
      {text}
      {required && <span style={{ color: "var(--color-danger)", marginLeft: "0.2rem" }}>*</span>}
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
  color: "var(--color-admin)",
};

function Pill({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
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
        background: active ? "var(--color-admin)" : "#fff",
        color: active ? "#fff" : "var(--color-admin)",
        whiteSpace: "normal" as const,
      }}
    >
      {children}
    </button>
  );
}

// ── DogFormBody ────────────────────────────────────────────────────────────

/** Renders the shared form sections: tipo, info base, salute, personalità, descrizione, data arrivo. */
export function DogFormBody({
  animalType, setAnimalType,
  name, setName,
  breed, setBreed,
  ageYears, setAgeYears,
  ageMonths, setAgeMonths,
  sex, setSex,
  size, setSize,
  ageCategory, setAgeCategory,
  isVaccinated, setIsVaccinated,
  isSterilized, setIsSterilized,
  isMicrochipped, setIsMicrochipped,
  selectedTags, setSelectedTags,
  customTags, setCustomTags,
  customTag, setCustomTag,
  description, setDescription,
  arrivalDate, setArrivalDate,
  errors,
  namePlaceholder = "Es. Fido",
  breedPlaceholder = "Es. Labrador",
}: DogFormState & DogFormSetters & {
  errors: Record<string, string>;
  namePlaceholder?: string;
  breedPlaceholder?: string;
}) {
  function handleToggleTag(tag: string) {
    setSelectedTags((prev) => prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]);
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

  return (
    <>
      <SectionCard title="Tipo di animale">
        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
          <Pill active={animalType === "cane"} onClick={() => setAnimalType("cane")}>Cane</Pill>
          <Pill active={animalType === "gatto"} onClick={() => setAnimalType("gatto")}>Gatto</Pill>
        </div>
      </SectionCard>

      <SectionCard title="Informazioni base">
        <div style={{ marginBottom: "1rem" }}>
          {fieldLabel("Nome", true)}
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={namePlaceholder}
            style={{ ...inputStyle, borderColor: errors.name ? "var(--color-danger)" : "var(--color-border-strong)" }}
          />
          {errors.name && (
            <p style={{ color: "var(--color-danger)", fontSize: "0.8rem", margin: "0.25rem 0 0" }}>{errors.name}</p>
          )}
        </div>

        <div style={{ marginBottom: "1rem" }}>
          {fieldLabel("Razza")}
          <input
            type="text"
            value={breed}
            onChange={(e) => setBreed(e.target.value)}
            placeholder={breedPlaceholder}
            style={inputStyle}
          />
        </div>

        <div style={{ display: "flex", gap: "1rem", marginBottom: "1rem" }}>
          <div style={{ flex: 1 }}>
            {fieldLabel("Anni")}
            <input
              type="number"
              min={0}
              max={30}
              value={ageYears}
              onChange={(e) => setAgeYears(Number(e.target.value))}
              style={inputStyle}
            />
          </div>
          <div style={{ flex: 1 }}>
            {fieldLabel("Mesi")}
            <input
              type="number"
              min={0}
              max={11}
              value={ageMonths}
              onChange={(e) => setAgeMonths(Number(e.target.value))}
              style={inputStyle}
            />
          </div>
        </div>

        <div style={{ marginBottom: "1rem" }}>
          {fieldLabel("Sesso")}
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
            <Pill active={sex === "M"} onClick={() => setSex("M")}>♂ Maschio</Pill>
            <Pill active={sex === "F"} onClick={() => setSex("F")}>♀ Femmina</Pill>
          </div>
        </div>

        <div style={{ marginBottom: "1rem" }}>
          {fieldLabel("Taglia")}
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
            <Pill active={size === "piccolo"} onClick={() => setSize("piccolo")}>Piccolo</Pill>
            <Pill active={size === "medio"} onClick={() => setSize("medio")}>Medio</Pill>
            <Pill active={size === "grande"} onClick={() => setSize("grande")}>Grande</Pill>
          </div>
        </div>

        <div>
          {fieldLabel("Fascia d'età")}
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
            <Pill active={ageCategory === "cucciolo"} onClick={() => setAgeCategory("cucciolo")}>Cucciolo</Pill>
            <Pill active={ageCategory === "adulto"} onClick={() => setAgeCategory("adulto")}>Adulto</Pill>
            <Pill active={ageCategory === "anziano"} onClick={() => setAgeCategory("anziano")}>Anziano</Pill>
          </div>
        </div>
      </SectionCard>

      <SectionCard title="Salute">
        <div style={{ display: "flex", flexDirection: "column" as const, gap: "0.85rem" }}>
          <Toggle value={isVaccinated} onChange={setIsVaccinated} label="Vaccinato" />
          <Toggle value={isSterilized} onChange={setIsSterilized} label="Sterilizzato" />
          <Toggle value={isMicrochipped} onChange={setIsMicrochipped} label="Microchippato" />
        </div>
      </SectionCard>

      <SectionCard title="Personalità">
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

      <SectionCard title="Descrizione">
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Descrivi il carattere, la storia e le esigenze del cane…"
          rows={5}
          style={{ ...inputStyle, resize: "vertical" as const, fontFamily: "inherit", lineHeight: 1.6 }}
        />
      </SectionCard>

      <SectionCard title="Data arrivo">
        <input
          type="date"
          value={arrivalDate}
          onChange={(e) => setArrivalDate(e.target.value)}
          style={{ ...inputStyle, maxWidth: "220px" }}
        />
      </SectionCard>
    </>
  );
}

// ── Toggle ─────────────────────────────────────────────────────────────────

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

// ── TagChipPicker ──────────────────────────────────────────────────────────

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
      background: active ? "var(--color-admin)" : "#fff",
      color: active ? "#fff" : "var(--color-admin)",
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
            color: "var(--color-admin)",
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

// ── MediaUploader ──────────────────────────────────────────────────────────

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
