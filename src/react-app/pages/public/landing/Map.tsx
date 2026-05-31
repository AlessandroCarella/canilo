import { SHELTER_INFO } from "../../../../shared/shelter";

export default function Map() {
  return (
    <div style={{ background: "var(--color-bg-base)", paddingTop: "2rem" }}>
      <iframe
        title={`Mappa: ${SHELTER_INFO.name}`}
        src="https://www.google.com/maps?q=41.1129183,16.7602744&output=embed"
        width="100%"
        height="340"
        style={{
          border: 0,
          display: "block",
          borderRadius: "var(--radius-lg)",
          maxWidth: "1200px",
          margin: "0 auto",
          boxShadow: "var(--shadow-md)",
        }}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
    </div>
  );
}
