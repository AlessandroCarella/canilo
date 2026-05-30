import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import type { Dog } from "../../../lib/types";
import { getDogById, uploadMedia, adminUpdateDog } from "../../../lib/api";
import { PERSONALITY_TAGS } from "../../../lib/constants";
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
 * Admin form for editing an existing shelter dog profile.
 * Fetches the dog on mount, pre-populates all form fields, and allows updating
 * any field including media (existing R2 media can be kept or removed, and new
 * files can be uploaded). Submits via `PUT /api/admin/dogs/:id`.
 */
export default function AdminEditDogPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [dog, setDog] = useState<Dog | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  // Scalar form state — populated once dog loads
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
  const [arrivalDate, setArrivalDate] = useState("");

  // Existing R2 keys (can be removed but not re-uploaded)
  const [existingKeys, setExistingKeys] = useState<string[]>([]);
  // Newly uploaded files
  const [newMediaItems, setNewMediaItems] = useState<MediaItem[]>([]);

  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [instagramModalOpen, setInstagramModalOpen] = useState(false);
  const navTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!id) return;
    getDogById(id)
      .then((d) => {
        if (!d) { setNotFound(true); return; }
        setDog(d);
        setAnimalType(d.animal ?? "cane");
        setName(d.name);
        setBreed(d.breed);
        setAgeYears(d.ageYears);
        setAgeMonths(d.ageMonths);
        setSex(d.sex);
        setSize(d.size);
        setAgeCategory(d.ageCategory);
        setIsVaccinated(d.isVaccinated);
        setIsSterilized(d.isSterilized);
        setIsMicrochipped(d.isMicrochipped);
        setDescription(d.description);
        setArrivalDate(d.arrivalDate);
        setExistingKeys(d.mediaKeys);

        // Split personality tags into preset and custom
        const preset = d.personalityTags.filter((t) => PERSONALITY_TAGS.includes(t));
        const custom = d.personalityTags.filter((t) => !PERSONALITY_TAGS.includes(t));
        setSelectedTags(preset);
        setCustomTags(custom);
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [id]);

  function handleMoveUpExisting(key: string) {
    setExistingKeys((prev) => {
      const idx = prev.indexOf(key);
      if (idx <= 0) return prev;
      const next = [...prev];
      [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
      return next;
    });
  }

  function handleMoveDownExisting(key: string) {
    setExistingKeys((prev) => {
      const idx = prev.indexOf(key);
      if (idx === -1 || idx >= prev.length - 1) return prev;
      const next = [...prev];
      [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
      return next;
    });
  }

  function handleFilesSelected(files: FileList) {
    const totalExisting = existingKeys.length + newMediaItems.length;
    const newFiles = Array.from(files).slice(0, 10 - totalExisting);
    if (newFiles.length === 0) return;

    const newItems: MediaItem[] = newFiles.map((file) => ({
      localId: crypto.randomUUID(),
      file,
      key: null,
      status: "uploading",
      errorMsg: "",
    }));

    setNewMediaItems((prev) => [...prev, ...newItems]);

    newItems.forEach((item) => {
      uploadMedia(item.file)
        .then(({ key }) => {
          setNewMediaItems((prev) =>
            prev.map((m) => (m.localId === item.localId ? { ...m, key, status: "done" } : m))
          );
        })
        .catch((err: unknown) => {
          const msg = err instanceof Error ? err.message : "Errore sconosciuto";
          setNewMediaItems((prev) =>
            prev.map((m) =>
              m.localId === item.localId ? { ...m, status: "error", errorMsg: msg } : m
            )
          );
        });
    });
  }

  function handleRemoveNew(localId: string) {
    setNewMediaItems((prev) => prev.filter((m) => m.localId !== localId));
  }

  function handleMoveUpNew(localId: string) {
    setNewMediaItems((prev) => {
      const idx = prev.findIndex((m) => m.localId === localId);
      if (idx <= 0) return prev;
      const next = [...prev];
      [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
      return next;
    });
  }

  function handleMoveDownNew(localId: string) {
    setNewMediaItems((prev) => {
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
    if (!dog) return;
    const newErrors: Record<string, string> = {};

    if (!name.trim()) newErrors.name = "Il nome è obbligatorio";

    const uploading = newMediaItems.some((m) => m.status === "uploading");
    const totalMedia = existingKeys.length + newMediaItems.filter((m) => m.status === "done").length;

    if (uploading) {
      newErrors.media = "Attendi il completamento del caricamento";
    } else if (totalMedia === 0) {
      newErrors.media = "Aggiungi almeno una foto";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      const newKeys = newMediaItems.filter((m) => m.status === "done" && m.key).map((m) => m.key!);
      const mediaKeys = [...existingKeys, ...newKeys];

      const updated = await adminUpdateDog(id!, {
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
        status: dog.status,
        isContacted: dog.isContacted,
      });

      setDog(updated);
      setToast({ type: "success", message: "Animale aggiornato con successo!" });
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
      <p style={{ fontSize: "0.8rem", fontWeight: 600, color: "#6b7280",
        textTransform: "uppercase" as const, letterSpacing: "0.04em", margin: "0 0 0.4rem" }}>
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

  function pillToggle(label: string, active: boolean, onClick: () => void): React.ReactNode {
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

  if (loading) {
    return (
      <main style={{ background: "#f5f0eb", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <p style={{ color: "#6b7280" }}>Caricamento…</p>
      </main>
    );
  }

  if (notFound) {
    return (
      <main style={{ background: "#f5f0eb", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <p style={{ color: "#dc2626" }}>Cane non trovato.</p>
      </main>
    );
  }

  return (
    <main style={{ background: "#f5f0eb", minHeight: "100vh" }}>
      <div style={{ background: "#1e3a5f", padding: "2rem 1.5rem" }}>
        <div style={{ maxWidth: "800px", margin: "0 auto" }}>
          <button
            onClick={() => navigate("/admin/gestisci")}
            style={{ background: "none", border: "none", color: "#93c5fd", cursor: "pointer",
              fontSize: "0.875rem", padding: 0, marginBottom: "0.5rem", display: "block" }}
          >
            ← Gestisci cani
          </button>
          <h1 style={{ color: "#fff", fontWeight: 800, fontSize: "1.75rem", margin: 0 }}>
            Modifica animale
          </h1>
          {dog && (
            <p style={{ color: "#93c5fd", margin: "0.25rem 0 0", fontSize: "0.9rem" }}>
              Stai modificando: {dog.name}
            </p>
          )}
        </div>
      </div>

      <div style={{ maxWidth: "800px", margin: "2rem auto", padding: "0 1.5rem" }}>

        {/* Existing media */}
        {existingKeys.length > 0 && (
          <SectionCard title="Foto/video esistenti">
            <p style={{ fontSize: "0.85rem", color: "#6b7280", margin: "0 0 0.75rem" }}>
              Prima foto = immagine principale. Clicca × per rimuovere.
            </p>
            <div style={{ display: "flex", flexDirection: "column" as const, gap: "0.5rem" }}>
              {existingKeys.map((key, i) => {
                const isVideo = /\.(mp4|mov|webm|avi)$/i.test(key);
                return (
                  <div key={key} style={{ display: "flex", alignItems: "center", gap: "0.75rem",
                    background: "#f9fafb", borderRadius: "0.5rem", padding: "0.6rem 0.75rem",
                    border: "1px solid #e5e7eb" }}>
                    {isVideo ? (
                      <div style={{ width: "48px", height: "48px", background: "#e5e7eb", borderRadius: "0.375rem",
                        display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="2" y="7" width="15" height="10" rx="2"/><path d="M17 9l5-2v10l-5-2V9z"/></svg>
                      </div>
                    ) : (
                      <img src={`/r2/${key}`} alt={`media-${i}`}
                        style={{ width: "48px", height: "48px", objectFit: "cover", borderRadius: "0.375rem", flexShrink: 0 }}
                      />
                    )}
                    <div style={{ flex: 1, minWidth: 0, fontSize: "0.85rem", color: "#1e3a5f", fontWeight: 500,
                      overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" as const }}>
                      {i === 0 && (
                        <span style={{ background: "#f59e0b", color: "#fff", fontSize: "0.7rem", fontWeight: 700,
                          borderRadius: "9999px", padding: "0.1rem 0.45rem", marginRight: "0.4rem" }}>
                          Principale
                        </span>
                      )}
                      {key}
                    </div>
                    <div style={{ display: "flex", gap: "0.3rem", flexShrink: 0 }}>
                      <button
                        onClick={() => handleMoveUpExisting(key)}
                        disabled={i === 0}
                        title="Sposta su"
                        style={{ padding: "0.25rem 0.45rem", background: "none", border: "1px solid #d1d5db",
                          borderRadius: "0.375rem", cursor: i === 0 ? "default" : "pointer",
                          color: i === 0 ? "#d1d5db" : "#6b7280", fontSize: "0.8rem", fontWeight: 700 }}
                      >
                        ↑
                      </button>
                      <button
                        onClick={() => handleMoveDownExisting(key)}
                        disabled={i === existingKeys.length - 1}
                        title="Sposta giù"
                        style={{ padding: "0.25rem 0.45rem", background: "none", border: "1px solid #d1d5db",
                          borderRadius: "0.375rem", cursor: i === existingKeys.length - 1 ? "default" : "pointer",
                          color: i === existingKeys.length - 1 ? "#d1d5db" : "#6b7280", fontSize: "0.8rem", fontWeight: 700 }}
                      >
                        ↓
                      </button>
                      <button
                        onClick={() => setExistingKeys((prev) => prev.filter((k) => k !== key))}
                        title="Rimuovi"
                        style={{ padding: "0.25rem 0.5rem", background: "none", border: "1px solid #fca5a5",
                          borderRadius: "0.375rem", cursor: "pointer", color: "#dc2626", fontSize: "0.8rem", fontWeight: 700 }}
                      >
                        ×
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </SectionCard>
        )}

        {/* New media upload */}
        <SectionCard title="Aggiungi nuove foto/video">
          {errors.media && (
            <p style={{ color: "#dc2626", fontSize: "0.85rem", margin: "0 0 0.75rem" }}>{errors.media}</p>
          )}
          <MediaUploader
            items={newMediaItems}
            onFilesSelected={handleFilesSelected}
            onRemove={handleRemoveNew}
            onMoveUp={handleMoveUpNew}
            onMoveDown={handleMoveDownNew}
          />
        </SectionCard>

        {/* Animal type */}
        <SectionCard title="Tipo di animale">
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
            {pillToggle("Cane", animalType === "cane", () => setAnimalType("cane"))}
            {pillToggle("Gatto", animalType === "gatto", () => setAnimalType("gatto"))}
          </div>
        </SectionCard>

        {/* Basic info */}
        <SectionCard title="Informazioni base">
          <div style={{ marginBottom: "1rem" }}>
            {fieldLabel("Nome", true)}
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Es. Luna" style={inputStyle} />
            {errors.name && <p style={{ color: "#dc2626", fontSize: "0.8rem", margin: "0.25rem 0 0" }}>{errors.name}</p>}
          </div>
          <div style={{ marginBottom: "1rem" }}>
            {fieldLabel("Razza")}
            <input value={breed} onChange={(e) => setBreed(e.target.value)} placeholder="Es. Meticcio" style={inputStyle} />
          </div>
          <div style={{ display: "flex", gap: "1rem", marginBottom: "1rem" }}>
            <div style={{ flex: 1 }}>
              {fieldLabel("Anni")}
              <input type="number" min={0} max={30} value={ageYears}
                onChange={(e) => setAgeYears(Number(e.target.value))} style={inputStyle} />
            </div>
            <div style={{ flex: 1 }}>
              {fieldLabel("Mesi")}
              <input type="number" min={0} max={11} value={ageMonths}
                onChange={(e) => setAgeMonths(Number(e.target.value))} style={inputStyle} />
            </div>
          </div>
          <div style={{ marginBottom: "1rem" }}>
            {fieldLabel("Sesso")}
            <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
              {pillToggle("Maschio", sex === "M", () => setSex("M"))}
              {pillToggle("Femmina", sex === "F", () => setSex("F"))}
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

        {/* Health */}
        <SectionCard title="Salute">
          <div style={{ display: "flex", flexDirection: "column" as const, gap: "0.75rem" }}>
            <Toggle value={isVaccinated} onChange={setIsVaccinated} label="Vaccinato" />
            <Toggle value={isSterilized} onChange={setIsSterilized} label="Sterilizzato" />
            <Toggle value={isMicrochipped} onChange={setIsMicrochipped} label="Microchippato" />
          </div>
        </SectionCard>

        {/* Personality */}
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

        {/* Description */}
        <SectionCard title="Descrizione">
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Descrivi il carattere, la storia e le esigenze del cane…"
            rows={5}
            style={{ ...inputStyle, resize: "vertical" as const, fontFamily: "inherit", lineHeight: 1.6 }}
          />
        </SectionCard>

        {/* Arrival date */}
        <SectionCard title="Data arrivo">
          <input type="date" value={arrivalDate} onChange={(e) => setArrivalDate(e.target.value)}
            style={{ ...inputStyle, maxWidth: "220px" }} />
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
          {submitting ? "Salvataggio…" : "Salva modifiche"}
        </button>

        {dog && (
          <div style={{ background: "#fff", borderRadius: "0.75rem", padding: "1.25rem",
            boxShadow: "0 1px 4px rgba(0,0,0,0.08)", textAlign: "center" as const, marginBottom: "1.5rem" }}>
            <p style={{ fontWeight: 600, color: "#6b7280", fontSize: "0.9rem", margin: "0 0 0.5rem" }}>
              Genera il post Instagram per questo cane
            </p>
            <button
              onClick={() => { if (navTimerRef.current) clearTimeout(navTimerRef.current); setInstagramModalOpen(true); }}
              style={{ border: "2px solid #1e3a5f", color: "#1e3a5f", background: "#fff", borderRadius: "0.5rem",
                padding: "0.5rem 1.25rem", fontWeight: 600, cursor: "pointer", fontSize: "0.9rem" }}
            >
              Genera post Instagram
            </button>
          </div>
        )}
      </div>

      <Toast toast={toast} onDismiss={() => setToast(null)} />

      {instagramModalOpen && dog && (
        <InstagramGenerator dog={dog} onClose={() => setInstagramModalOpen(false)} />
      )}
    </main>
  );
}
