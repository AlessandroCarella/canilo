import { SectionCard } from "./DogFormComponents";

interface Props {
  keys: string[];
  onMove: (key: string, dir: -1 | 1) => void;
  onRemove: (key: string) => void;
}

export default function ExistingMediaSection({ keys, onMove, onRemove }: Props) {
  if (keys.length === 0) return null;

  return (
    <SectionCard title="Foto/video esistenti">
      <p style={{ fontSize: "0.85rem", color: "var(--color-text-muted)", margin: "0 0 0.75rem" }}>
        Prima foto = immagine principale. Clicca × per rimuovere.
      </p>
      <div style={{ display: "flex", flexDirection: "column" as const, gap: "0.5rem" }}>
        {keys.map((key, i) => {
          const isVideo = /\.(mp4|mov|webm|avi)$/i.test(key);
          return (
            <div
              key={key}
              style={{
                display: "flex", alignItems: "center", gap: "0.75rem",
                background: "var(--color-bg-surface)", borderRadius: "0.5rem",
                padding: "0.6rem 0.75rem", border: "1px solid #e5e7eb",
              }}
            >
              {isVideo ? (
                <div style={{ width: 48, height: 48, background: "var(--color-border)", borderRadius: "0.375rem", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--color-text-muted)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="2" y="7" width="15" height="10" rx="2"/><path d="M17 9l5-2v10l-5-2V9z"/>
                  </svg>
                </div>
              ) : (
                <img src={`/r2/${key}`} alt={`media-${i}`} style={{ width: 48, height: 48, objectFit: "cover", borderRadius: "0.375rem", flexShrink: 0 }} />
              )}
              <div style={{ flex: 1, minWidth: 0, fontSize: "0.85rem", color: "var(--color-admin)", fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" as const }}>
                {i === 0 && (
                  <span style={{ background: "var(--color-accent)", color: "#fff", fontSize: "0.7rem", fontWeight: 700, borderRadius: "9999px", padding: "0.1rem 0.45rem", marginRight: "0.4rem" }}>
                    Principale
                  </span>
                )}
                {key}
              </div>
              <div style={{ display: "flex", gap: "0.3rem", flexShrink: 0 }}>
                <button onClick={() => onMove(key, -1)} disabled={i === 0} title="Sposta su"
                  style={{ padding: "0.25rem 0.45rem", background: "none", border: "1px solid #d1d5db", borderRadius: "0.375rem", cursor: i === 0 ? "default" : "pointer", color: i === 0 ? "var(--color-border-strong)" : "var(--color-text-muted)", fontSize: "0.8rem", fontWeight: 700 }}
                >↑</button>
                <button onClick={() => onMove(key, 1)} disabled={i === keys.length - 1} title="Sposta giù"
                  style={{ padding: "0.25rem 0.45rem", background: "none", border: "1px solid #d1d5db", borderRadius: "0.375rem", cursor: i === keys.length - 1 ? "default" : "pointer", color: i === keys.length - 1 ? "var(--color-border-strong)" : "var(--color-text-muted)", fontSize: "0.8rem", fontWeight: 700 }}
                >↓</button>
                <button onClick={() => onRemove(key)} title="Rimuovi"
                  style={{ padding: "0.25rem 0.5rem", background: "none", border: "1px solid #fca5a5", borderRadius: "0.375rem", cursor: "pointer", color: "var(--color-danger)", fontSize: "0.8rem", fontWeight: 700 }}
                >×</button>
              </div>
            </div>
          );
        })}
      </div>
    </SectionCard>
  );
}
