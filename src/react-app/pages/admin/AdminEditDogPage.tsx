import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import type { Dog } from "../../../lib/types";
import { getDogById, uploadMedia, adminUpdateDog } from "../../../lib/api";
import { PERSONALITY_TAGS } from "../../../lib/constants";
import { InstagramGenerator } from "../../components/InstagramGenerator";
import {
  type MediaItem,
  SectionCard,
  MediaUploader,
  Toast,
  DogFormBody,
  useDogForm,
} from "../../components/admin/DogFormComponents";

export default function AdminEditDogPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [dog, setDog] = useState<Dog | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const form = useDogForm();
  const {
    setAnimalType, setName, setBreed, setAgeYears, setAgeMonths, setSex,
    setSize, setAgeCategory, setIsVaccinated, setIsSterilized, setIsMicrochipped,
    setDescription, setArrivalDate, setSelectedTags, setCustomTags,
  } = form;

  const [existingKeys, setExistingKeys] = useState<string[]>([]);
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
        setSelectedTags(d.personalityTags.filter((t) => PERSONALITY_TAGS.includes(t)));
        setCustomTags(d.personalityTags.filter((t) => !PERSONALITY_TAGS.includes(t)));
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [
    id,
    setAnimalType, setName, setBreed, setAgeYears, setAgeMonths, setSex,
    setSize, setAgeCategory, setIsVaccinated, setIsSterilized, setIsMicrochipped,
    setDescription, setArrivalDate, setSelectedTags, setCustomTags,
  ]);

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
        .then(({ key }) =>
          setNewMediaItems((prev) =>
            prev.map((m) => (m.localId === item.localId ? { ...m, key, status: "done" } : m))
          )
        )
        .catch((err: unknown) => {
          const msg = err instanceof Error ? err.message : "Errore sconosciuto";
          setNewMediaItems((prev) =>
            prev.map((m) => (m.localId === item.localId ? { ...m, status: "error", errorMsg: msg } : m))
          );
        });
    });
  }

  function handleMoveExisting(key: string, dir: -1 | 1) {
    setExistingKeys((prev) => {
      const idx = prev.indexOf(key);
      const next = [...prev];
      const target = idx + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[idx], next[target]] = [next[target], next[idx]];
      return next;
    });
  }

  function handleMoveNew(localId: string, dir: -1 | 1) {
    setNewMediaItems((prev) => {
      const idx = prev.findIndex((m) => m.localId === localId);
      const next = [...prev];
      const target = idx + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[idx], next[target]] = [next[target], next[idx]];
      return next;
    });
  }

  async function handleSubmit() {
    if (!dog) return;
    const newErrors: Record<string, string> = {};
    if (!form.name.trim()) newErrors.name = "Il nome è obbligatorio";
    if (newMediaItems.some((m) => m.status === "uploading"))
      newErrors.media = "Attendi il completamento del caricamento";
    if (Object.keys(newErrors).length > 0) { setErrors(newErrors); return; }

    setErrors({});
    setSubmitting(true);
    try {
      const newKeys = newMediaItems.filter((m) => m.status === "done" && m.key).map((m) => m.key!);
      const updated = await adminUpdateDog(id!, {
        animal: form.animalType,
        name: form.name.trim(),
        breed: form.breed.trim(),
        ageYears: form.ageYears,
        ageMonths: form.ageMonths,
        sex: form.sex,
        size: form.size,
        ageCategory: form.ageCategory,
        description: form.description.trim(),
        isVaccinated: form.isVaccinated,
        isSterilized: form.isSterilized,
        isMicrochipped: form.isMicrochipped,
        personalityTags: [...form.selectedTags, ...form.customTags],
        arrivalDate: form.arrivalDate,
        mediaKeys: [...existingKeys, ...newKeys],
        status: dog.status,
        isContacted: dog.isContacted,
      });
      setDog(updated);
      setToast({ type: "success", message: "Animale aggiornato con successo!" });
      navTimerRef.current = setTimeout(() => navigate("/admin/gestisci"), 1500);
    } catch (err: unknown) {
      setToast({ type: "error", message: err instanceof Error ? err.message : "Errore durante il salvataggio" });
    } finally {
      setSubmitting(false);
    }
  }

  const centeredMain = { background: "var(--color-bg-base)", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" };
  if (loading) return <main style={centeredMain}><p style={{ color: "var(--color-text-muted)" }}>Caricamento…</p></main>;
  if (notFound) return <main style={centeredMain}><p style={{ color: "var(--color-danger)" }}>Cane non trovato.</p></main>;

  return (
    <main style={{ background: "var(--color-bg-base)", minHeight: "100vh" }}>
      <div style={{ background: "var(--color-admin)", padding: "2rem 1.5rem" }}>
        <div style={{ maxWidth: "800px", margin: "0 auto" }}>
          <button
            onClick={() => navigate("/admin/gestisci")}
            style={{
              background: "none", border: "none", color: "var(--color-admin-light)", cursor: "pointer",
              fontSize: "0.875rem", padding: 0, marginBottom: "0.5rem", display: "block",
            }}
          >
            ← Gestisci cani
          </button>
          <h1 style={{ color: "#fff", fontWeight: 800, fontSize: "1.75rem", margin: 0 }}>
            Modifica animale
          </h1>
          {dog && (
            <p style={{ color: "var(--color-admin-light)", margin: "0.25rem 0 0", fontSize: "0.9rem" }}>
              Stai modificando: {dog.name}
            </p>
          )}
        </div>
      </div>

      <div style={{ maxWidth: "800px", margin: "2rem auto", padding: "0 1.5rem" }}>
        {existingKeys.length > 0 && (
          <SectionCard title="Foto/video esistenti">
            <p style={{ fontSize: "0.85rem", color: "var(--color-text-muted)", margin: "0 0 0.75rem" }}>
              Prima foto = immagine principale. Clicca × per rimuovere.
            </p>
            <div style={{ display: "flex", flexDirection: "column" as const, gap: "0.5rem" }}>
              {existingKeys.map((key, i) => {
                const isVideo = /\.(mp4|mov|webm|avi)$/i.test(key);
                return (
                  <div
                    key={key}
                    style={{
                      display: "flex", alignItems: "center", gap: "0.75rem",
                      background: "var(--color-bg-surface)", borderRadius: "0.5rem", padding: "0.6rem 0.75rem",
                      border: "1px solid #e5e7eb",
                    }}
                  >
                    {isVideo ? (
                      <div style={{ width: "48px", height: "48px", background: "var(--color-border)", borderRadius: "0.375rem",
                        display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--color-text-muted)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <rect x="2" y="7" width="15" height="10" rx="2"/><path d="M17 9l5-2v10l-5-2V9z"/>
                        </svg>
                      </div>
                    ) : (
                      <img src={`/r2/${key}`} alt={`media-${i}`}
                        style={{ width: "48px", height: "48px", objectFit: "cover", borderRadius: "0.375rem", flexShrink: 0 }}
                      />
                    )}
                    <div style={{
                      flex: 1, minWidth: 0, fontSize: "0.85rem", color: "var(--color-admin)", fontWeight: 500,
                      overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" as const,
                    }}>
                      {i === 0 && (
                        <span style={{
                          background: "var(--color-accent)", color: "#fff", fontSize: "0.7rem", fontWeight: 700,
                          borderRadius: "9999px", padding: "0.1rem 0.45rem", marginRight: "0.4rem",
                        }}>
                          Principale
                        </span>
                      )}
                      {key}
                    </div>
                    <div style={{ display: "flex", gap: "0.3rem", flexShrink: 0 }}>
                      <button
                        onClick={() => handleMoveExisting(key, -1)} disabled={i === 0} title="Sposta su"
                        style={{
                          padding: "0.25rem 0.45rem", background: "none", border: "1px solid #d1d5db",
                          borderRadius: "0.375rem", cursor: i === 0 ? "default" : "pointer",
                          color: i === 0 ? "var(--color-border-strong)" : "var(--color-text-muted)", fontSize: "0.8rem", fontWeight: 700,
                        }}
                      >↑</button>
                      <button
                        onClick={() => handleMoveExisting(key, 1)} disabled={i === existingKeys.length - 1} title="Sposta giù"
                        style={{
                          padding: "0.25rem 0.45rem", background: "none", border: "1px solid #d1d5db",
                          borderRadius: "0.375rem", cursor: i === existingKeys.length - 1 ? "default" : "pointer",
                          color: i === existingKeys.length - 1 ? "var(--color-border-strong)" : "var(--color-text-muted)", fontSize: "0.8rem", fontWeight: 700,
                        }}
                      >↓</button>
                      <button
                        onClick={() => setExistingKeys((prev) => prev.filter((k) => k !== key))} title="Rimuovi"
                        style={{
                          padding: "0.25rem 0.5rem", background: "none", border: "1px solid #fca5a5",
                          borderRadius: "0.375rem", cursor: "pointer", color: "var(--color-danger)", fontSize: "0.8rem", fontWeight: 700,
                        }}
                      >×</button>
                    </div>
                  </div>
                );
              })}
            </div>
          </SectionCard>
        )}

        <SectionCard title="Aggiungi nuove foto/video">
          {errors.media && (
            <p style={{ color: "var(--color-danger)", fontSize: "0.85rem", margin: "0 0 0.75rem" }}>{errors.media}</p>
          )}
          <MediaUploader
            items={newMediaItems}
            onFilesSelected={handleFilesSelected}
            onRemove={(id) => setNewMediaItems((prev) => prev.filter((m) => m.localId !== id))}
            onMoveUp={(id) => handleMoveNew(id, -1)}
            onMoveDown={(id) => handleMoveNew(id, 1)}
          />
        </SectionCard>

        <DogFormBody
          {...form}
          errors={errors}
          namePlaceholder="Es. Luna"
          breedPlaceholder="Es. Meticcio"
        />

        <button
          onClick={handleSubmit}
          disabled={submitting}
          style={{
            background: submitting ? "var(--color-text-muted)" : "var(--color-admin)",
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
          <div
            style={{
              background: "#fff", borderRadius: "0.75rem", padding: "1.25rem",
              boxShadow: "0 1px 4px rgba(0,0,0,0.08)", textAlign: "center" as const, marginBottom: "1.5rem",
            }}
          >
            <p style={{ fontWeight: 600, color: "var(--color-text-muted)", fontSize: "0.9rem", margin: "0 0 0.5rem" }}>
              Genera il post Instagram per questo cane
            </p>
            <button
              onClick={() => { if (navTimerRef.current) clearTimeout(navTimerRef.current); setInstagramModalOpen(true); }}
              style={{
                border: "2px solid #1e3a5f", color: "var(--color-admin)", background: "#fff",
                borderRadius: "0.5rem", padding: "0.5rem 1.25rem", fontWeight: 600, cursor: "pointer", fontSize: "0.9rem",
              }}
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
