import { Link } from "react-router-dom";

export default function Cta() {
  return (
    <section
      style={{
        background: "var(--color-primary)",
        color: "var(--color-text-on-primary)",
        padding: "5rem 1.5rem 4rem",
        textAlign: "center",
        position: "relative",
      }}
    >
      <h2
        style={{
          fontFamily: "var(--font-display)",
          fontSize: "clamp(1.5rem, 1rem + 2vw, 2rem)",
          fontWeight: 700,
          marginBottom: "0.875rem",
          color: "var(--color-text-on-primary)",
        }}
      >
        Hai del materiale per cani o gatti che non usi? Scrivici!
      </h2>
      <br />
      <Link
        to="/contatti"
        className="cta-btn"
        style={{
          display: "inline-block",
          background: "var(--color-bg-surface)",
          color: "var(--color-primary)",
          fontFamily: "var(--font-sans)",
          fontWeight: 700,
          padding: "0.875rem 2.25rem",
          borderRadius: "var(--radius-full)",
          textDecoration: "none",
          fontSize: "1rem",
          boxShadow: "var(--shadow-md)",
          transition: "all var(--duration-base) ease-out",
        }}
      >
        Scrivici
      </Link>
    </section>
  );
}
