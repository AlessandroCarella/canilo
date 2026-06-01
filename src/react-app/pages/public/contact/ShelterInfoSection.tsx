import type { CSSProperties } from "react";
import { SHELTER_INFO, SHELTER_LINKS } from "../../../../shared/shelter";

const cardStyle: CSSProperties = { background: "var(--color-bg-surface)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-lg)", padding: "2rem", marginBottom: "1.5rem", boxShadow: "var(--shadow-sm)" };

export function ShelterInfoSection() {
  const labelStyle: CSSProperties = { fontFamily: "var(--font-sans)", fontWeight: 700, color: "var(--color-primary)", marginBottom: "0.25rem", marginTop: 0, fontSize: "0.7rem", textTransform: "uppercase", letterSpacing: "0.07em" };
  const valueStyle: CSSProperties = { color: "var(--color-text-primary)", fontFamily: "var(--font-sans)", margin: "0 0 1.5rem", lineHeight: 1.65 };

  return (
    <section style={cardStyle}>
      <h2 style={{ fontFamily: "var(--font-display)", color: "var(--color-text-primary)", fontWeight: 700, fontSize: "1.25rem", marginTop: 0, marginBottom: "1.5rem" }}>
        Dove siamo
      </h2>
      <p style={labelStyle}>Nome</p>
      <p style={valueStyle}>{SHELTER_INFO.name}</p>
      <p style={labelStyle}>Indirizzo</p>
      <p style={valueStyle}>
        <a href={SHELTER_LINKS.mapsUrl} target="_blank" rel="noopener noreferrer" style={{ color: "var(--color-primary)", textDecoration: "underline", textUnderlineOffset: "3px", fontFamily: "var(--font-sans)", transition: "color var(--duration-base) ease-out" }} className="contact-address-link">
          {SHELTER_INFO.address}, {SHELTER_INFO.city}
        </a>
      </p>
      <p style={labelStyle}>Orari di apertura</p>
      <p style={{ ...valueStyle, marginBottom: 0 }}>
        Lunedì – Venerdì: 09:00 – 13:00, 15:00 – 18:00<br />
        Sabato: 09:00 – 13:00<br />
        Domenica: Chiuso
      </p>
    </section>
  );
}
