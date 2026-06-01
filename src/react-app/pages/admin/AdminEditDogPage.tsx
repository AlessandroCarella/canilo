import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import type { Dog } from "../../../shared/types";
import { getDogById, adminUpdateDog } from "../../../lib/client/api";
import { PERSONALITY_TAGS } from "../../../shared/constants";
import { InstagramGenerator } from "../../components/InstagramGenerator";
import {
  SectionCard,
  MediaUploader,
  Toast,
  DogFormBody,
  useDogForm,
} from "../../components/admin/DogFormComponents";
import { useMediaUpload } from "../../components/admin/useMediaUpload";
import ExistingMediaSection from "../../components/admin/ExistingMediaSection";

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
  const newMedia = useMediaUpload();
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [instagramModalOpen, setInstagramModalOpen] = useState(false);
  const navTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => { if (navTimerRef.current) clearTimeout(navTimerRef.current); }, []);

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
        setExistingKeys(d.mediaKeys ?? []);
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

  async function handleSubmit() {
    if (!dog) return;
    const newErrors: Record<string, string> = {};
    if (!form.name.trim()) newErrors.name = "Il nome è obbligatorio";
    if (newMedia.items.some((m) => m.status === "uploading"))
      newErrors.media = "Attendi il completamento del caricamento";
    if (Object.keys(newErrors).length > 0) { setErrors(newErrors); return; }

    setErrors({});
    setSubmitting(true);
    try {
      const newKeys = newMedia.items.filter((m) => m.status === "done" && m.key).map((m) => m.key!);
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
        <ExistingMediaSection
          keys={existingKeys}
          onMove={handleMoveExisting}
          onRemove={(key) => setExistingKeys((prev) => prev.filter((k) => k !== key))}
        />

        <SectionCard title="Aggiungi nuove foto/video">
          {errors.media && (
            <p style={{ color: "var(--color-danger)", fontSize: "0.85rem", margin: "0 0 0.75rem" }}>{errors.media}</p>
          )}
          <MediaUploader
            items={newMedia.items}
            onFilesSelected={(f) => newMedia.addFiles(f, existingKeys.length)}
            onRemove={newMedia.remove}
            onMoveUp={(id) => newMedia.move(id, -1)}
            onMoveDown={(id) => newMedia.move(id, 1)}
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
