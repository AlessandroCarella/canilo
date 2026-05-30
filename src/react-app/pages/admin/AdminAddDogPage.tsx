import { useState, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import type { Dog } from "../../../lib/types";
import { uploadMedia, createDog } from "../../../lib/api";
import { InstagramGenerator } from "../../components/InstagramGenerator";
import {
  type MediaItem,
  SectionCard,
  Toggle,
  TagChipPicker,
  MediaUploader,
  Toast,
} from "../../components/admin/DogFormComponents";

/**
 * Admin form for adding a new shelter dog.
 * Uploads media files individually, then submits all dog data as JSON.
 * Shows per-field validation errors and a toast on success or failure.
 */
export default function AdminAddDogPage() {
  const navigate = useNavigate();

  const [mediaItems, setMediaItems] = useState<MediaItem[]>([]);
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
        animal: animalType,
        name: name.trim(),
        breed: breed.trim(),
        ageYears,
        ageMonths,
        sex,
        size,
        ageCategory,
        description: description.trim(),
        isVaccinated,
        isSterilized,
        isMicrochipped,
        personalityTags: [...selectedTags, ...customTags],
        arrivalDate,
        mediaKeys,
      });
      setCreatedDog(dog);
      setToast({ type: "success", message: "Animale aggiunto con successo!" });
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
          whiteSpace: "normal",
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
            Aggiungi un nuovo animale
          </h1>
        </div>
      </div>

      <div style={{ maxWidth: "800px", margin: "0 auto", padding: "2rem 1.5rem" }}>
        <SectionCard title="Foto e video">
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

        <SectionCard title="Tipo di animale">
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
            {pillToggle("Cane", animalType === "cane", () => setAnimalType("cane"))}
            {pillToggle("Gatto", animalType === "gatto", () => setAnimalType("gatto"))}
          </div>
        </SectionCard>

        <SectionCard title="Informazioni base">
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
            <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
              {pillToggle("♂ Maschio", sex === "M", () => setSex("M"))}
              {pillToggle("♀ Femmina", sex === "F", () => setSex("F"))}
            </div>
          </div>

          <div style={{ marginBottom: "1rem" }}>
            {fieldLabel("Taglia")}
            <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
              {pillToggle("Piccolo", size === "piccolo", () => setSize("piccolo"))}
              {pillToggle("Medio", size === "medio", () => setSize("medio"))}
              {pillToggle("Grande", size === "grande", () => setSize("grande"))}
            </div>
          </div>

          <div>
            {fieldLabel("Fascia d'età")}
            <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
              {pillToggle("Cucciolo", ageCategory === "cucciolo", () => setAgeCategory("cucciolo"))}
              {pillToggle("Adulto", ageCategory === "adulto", () => setAgeCategory("adulto"))}
              {pillToggle("Anziano", ageCategory === "anziano", () => setAgeCategory("anziano"))}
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
            style={{
              ...inputStyle,
              resize: "vertical" as const,
              fontFamily: "inherit",
              lineHeight: 1.6,
            }}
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
          {submitting ? "Salvataggio…" : "Salva animale"}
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
              Animale aggiunto! Vuoi generare il post Instagram?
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
              Genera post Instagram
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
