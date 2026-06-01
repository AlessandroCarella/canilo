import { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import type { Animal } from "../../../shared/types";
import { createAnimal } from "../../../lib/client/api";
import { InstagramGenerator } from "../../components/InstagramGenerator";
import {
  SectionCard,
  MediaUploader,
  Toast,
  DogFormBody,
  useAnimalForm,
} from "../../components/admin/DogFormComponents";
import { useMediaUpload } from "../../components/admin/useMediaUpload";

export default function AdminAddDogPage() {
  const navigate = useNavigate();
  const form = useAnimalForm();
  const media = useMediaUpload();

  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [createdDog, setCreatedDog] = useState<Animal | null>(null);
  const [instagramModalOpen, setInstagramModalOpen] = useState(false);
  const navTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => { if (navTimerRef.current) clearTimeout(navTimerRef.current); }, []);

  async function handleSubmit() {
    const newErrors: Record<string, string> = {};
    if (!form.name.trim()) newErrors.name = "Il nome è obbligatorio";
    if (media.items.some((m) => m.status === "uploading"))
      newErrors.media = "Attendi il completamento del caricamento";
    if (Object.keys(newErrors).length > 0) { setErrors(newErrors); return; }

    setErrors({});
    setSubmitting(true);
    try {
      const mediaKeys = media.items.filter((m) => m.status === "done" && m.key).map((m) => m.key!);
      const dog = await createAnimal({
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
        mediaKeys,
      });
      setCreatedDog(dog);
      setToast({ type: "success", message: "Animale aggiunto con successo!" });
      navTimerRef.current = setTimeout(() => navigate("/admin/gestisci"), 1500);
    } catch (err: unknown) {
      setToast({ type: "error", message: err instanceof Error ? err.message : "Errore durante il salvataggio" });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main style={{ background: "var(--color-bg-base)", minHeight: "100vh" }}>
      <div style={{ background: "var(--color-admin)", padding: "2rem 1.5rem" }}>
        <div style={{ maxWidth: "800px", margin: "0 auto" }}>
          <Link to="/admin" style={{ color: "var(--color-admin-subtle)", fontSize: "0.875rem", textDecoration: "none" }}>
            ← Admin
          </Link>
          <h1 style={{ color: "#fff", fontWeight: 800, fontSize: "1.75rem", margin: "0.5rem 0 0" }}>
            Aggiungi un nuovo animale
          </h1>
        </div>
      </div>

      <div style={{ maxWidth: "800px", margin: "0 auto", padding: "2rem 1.5rem" }}>
        <SectionCard title="Foto e video">
          <MediaUploader
            items={media.items}
            onFilesSelected={(f) => media.addFiles(f)}
            onRemove={media.remove}
            onMoveUp={(id) => media.move(id, -1)}
            onMoveDown={(id) => media.move(id, 1)}
          />
          {errors.media && (
            <p style={{ color: "var(--color-danger)", fontSize: "0.875rem", margin: "0.5rem 0 0" }}>{errors.media}</p>
          )}
        </SectionCard>

        <DogFormBody
          {...form}
          errors={errors}
          namePlaceholder="Es. Fido"
          breedPlaceholder="Es. Labrador"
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
            <p style={{ fontWeight: 700, color: "var(--color-admin)", fontSize: "1rem", margin: "0 0 0.5rem" }}>
              Animale aggiunto! Vuoi generare il post Instagram?
            </p>
            <button
              onClick={() => {
                if (navTimerRef.current) clearTimeout(navTimerRef.current);
                setInstagramModalOpen(true);
              }}
              style={{
                border: "2px solid #1e3a5f",
                color: "var(--color-admin)",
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
