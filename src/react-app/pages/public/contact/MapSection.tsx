import { SHELTER_INFO } from "../../../../shared/shelter";

export function MapSection() {
  return (
    <div style={{ background: "var(--color-bg-surface)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-lg)", overflow: "hidden", minHeight: "300px", marginBottom: "1.5rem", boxShadow: "var(--shadow-sm)" }}>
      <iframe
        title={`Mappa: ${SHELTER_INFO.name}`}
        src="https://www.google.com/maps?q=41.1129183,16.7602744&output=embed"
        width="100%"
        height="320"
        style={{ border: 0, display: "block" }}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
    </div>
  );
}
