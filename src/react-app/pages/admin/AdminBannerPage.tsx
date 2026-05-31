import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getBanner, updateBanner, uploadMedia } from "../../../lib/client/api";
import {
  type MediaItem,
  SectionCard,
  MediaUploader,
  Toast,
} from "../../components/admin/DogFormComponents";

/**
 * Admin form for configuring the homepage banner. Loads any existing banner
 * on mount, lets the admin replace the image and edit text/link, and
 * persists changes via `PUT /api/banner`.
 */
export default function AdminBannerPage() {
  const [existingImageUrl, setExistingImageUrl] = useState("");
  const [mediaItems, setMediaItems] = useState<MediaItem[]>([]);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);

  useEffect(() => {
    getBanner()
      .then((b) => {
        if (b) {
          setExistingImageUrl(b.imageUrl);
          setTitle(b.title);
          setBody(b.body);
          setLinkUrl(b.linkUrl);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  function handleFilesSelected(files: FileList) {
    const file = files[0];
    if (!file) return;

    const item: MediaItem = {
      localId: crypto.randomUUID(),
      file,
      key: null,
      status: "uploading",
      errorMsg: "",
    };
    setMediaItems([item]);

    uploadMedia(file)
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
  }

  function handleRemoveMedia(localId: string) {
    setMediaItems((prev) => prev.filter((m) => m.localId !== localId));
  }

  async function handleSubmit() {
    const uploaded = mediaItems.find((m) => m.status === "done" && m.key);
    const imageUrl = uploaded ? `/r2/${uploaded.key}` : existingImageUrl;

    if (mediaItems.some((m) => m.status === "uploading")) {
      setToast({ type: "error", message: "Attendi il completamento del caricamento" });
      return;
    }

    setSubmitting(true);
    try {
      const saved = await updateBanner({
        imageUrl,
        title: title.trim(),
        body: body.trim(),
        linkUrl: linkUrl.trim(),
      });
      setExistingImageUrl(saved.imageUrl);
      setMediaItems([]);
      setToast({ type: "success", message: "Banner salvato!" });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Errore durante il salvataggio";
      setToast({ type: "error", message: msg });
    } finally {
      setSubmitting(false);
    }
  }

  function fieldLabel(text: string): React.ReactNode {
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

  return (
    <main style={{ background: "#f5f0eb", minHeight: "100vh" }}>
      <div style={{ background: "#1e3a5f", padding: "2rem 1.5rem" }}>
        <div style={{ maxWidth: "800px", margin: "0 auto" }}>
          <Link to="/admin" style={{ color: "#cbd5e1", fontSize: "0.875rem", textDecoration: "none" }}>
            ← Admin
          </Link>
          <h1 style={{ color: "#fff", fontWeight: 800, fontSize: "1.75rem", margin: "0.5rem 0 0" }}>
            Banner homepage
          </h1>
        </div>
      </div>

      <div style={{ maxWidth: "800px", margin: "0 auto", padding: "2rem 1.5rem" }}>
        {loading ? (
          <p style={{ color: "#6b7280", textAlign: "center" }}>Caricamento…</p>
        ) : (
          <>
            <SectionCard title="Immagine">
              {existingImageUrl && mediaItems.length === 0 && (
                <div style={{ marginBottom: "1rem" }}>
                  {fieldLabel("Immagine attuale")}
                  <img
                    src={existingImageUrl}
                    alt="Banner attuale"
                    style={{
                      maxWidth: "100%",
                      maxHeight: "240px",
                      borderRadius: "0.5rem",
                      border: "1px solid #e5e7eb",
                      display: "block",
                    }}
                  />
                </div>
              )}
              <MediaUploader
                items={mediaItems}
                onFilesSelected={handleFilesSelected}
                onRemove={handleRemoveMedia}
                onMoveUp={() => {}}
                onMoveDown={() => {}}
              />
              <p style={{ color: "#9ca3af", margin: "0.5rem 0 0", fontSize: "0.8rem" }}>
                Carica una singola immagine. Sostituirà quella attuale al salvataggio.
              </p>
            </SectionCard>

            <SectionCard title="Contenuto">
              <div style={{ marginBottom: "1rem" }}>
                {fieldLabel("Titolo")}
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Es. Adotta a distanza"
                  style={inputStyle}
                />
              </div>

              <div style={{ marginBottom: "1rem" }}>
                {fieldLabel("Testo")}
                <textarea
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder="Scrivi il messaggio del banner…"
                  rows={5}
                  style={{
                    ...inputStyle,
                    resize: "vertical" as const,
                    fontFamily: "inherit",
                    lineHeight: 1.6,
                  }}
                />
              </div>

              <div>
                {fieldLabel("Link (opzionale)")}
                <input
                  type="text"
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                  placeholder="https://…"
                  style={inputStyle}
                />
              </div>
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
              {submitting ? "Salvataggio…" : "Salva"}
            </button>
          </>
        )}
      </div>

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </main>
  );
}
