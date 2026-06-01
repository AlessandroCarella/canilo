import { Link } from "react-router-dom";
import { PawIcon, HeartIcon, WhatsAppIcon } from "../../../components/icons";

export default function Hero({ waUrl, mapsUrl }: { waUrl: string; mapsUrl: string }) {
  return (
    <section
      style={{
        background: "var(--color-bg-base)",
        padding: "5rem 1.5rem 5rem",
        textAlign: "center",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div
        className="blob-hero"
        style={{
          position: "absolute",
          inset: "-20%",
          background: "rgba(107, 158, 126, 0.13)",
          zIndex: 0,
          pointerEvents: "none",
        }}
        aria-hidden="true"
      />

      <div style={{ position: "relative", zIndex: 1 }}>
        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: "0.75rem", marginBottom: "1.5rem" }}>
          <PawIcon size={48} color="var(--color-primary)" />
          <HeartIcon size={36} color="var(--color-accent)" />
          <PawIcon size={48} color="var(--color-primary)" />
        </div>

        <h1
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "var(--text-display)",
            fontWeight: 700,
            color: "var(--color-text-primary)",
            margin: "0 auto 1.25rem",
            maxWidth: "700px",
            lineHeight: 1.15,
          }}
        >
          Ogni animale merita{" "}
          <span style={{ color: "var(--color-primary)", fontWeight: 700 }}>
            una famiglia
          </span>
        </h1>

        <p
          style={{
            fontSize: "var(--text-lg)",
            color: "var(--color-text-secondary)",
            maxWidth: "520px",
            margin: "0 auto 2.5rem",
            lineHeight: 1.75,
            fontFamily: "var(--font-sans)",
          }}
        >
          Il nostro rifugio accoglie cani e gatti in cerca di una casa amorevole.
          Trova il tuo compagno di vita.
        </p>

        <div style={{ display: "flex", gap: "1rem", justifyContent: "center", flexWrap: "wrap" }}>
          <Link
            to="/adotta"
            className="hero-btn-primary"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.5rem",
              background: "var(--color-primary)",
              color: "var(--color-text-on-primary)",
              fontFamily: "var(--font-sans)",
              fontWeight: 700,
              padding: "0.9rem 2.5rem",
              borderRadius: "var(--radius-full)",
              textDecoration: "none",
              fontSize: "1rem",
              boxShadow: "var(--shadow-md)",
              transition: "all var(--duration-base) ease-out",
            }}
          >
            <HeartIcon size={18} color="var(--color-text-on-primary)" />
            Scopri i nostri cani e gatti
          </Link>

          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hero-btn-outline"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.5rem",
              border: "2px solid var(--color-primary)",
              color: "var(--color-primary)",
              fontFamily: "var(--font-sans)",
              fontWeight: 700,
              padding: "0.9rem 2.5rem",
              borderRadius: "var(--radius-full)",
              textDecoration: "none",
              fontSize: "1rem",
              background: "transparent",
              transition: "all var(--duration-base) ease-out",
            }}
          >
            <WhatsAppIcon size={18} />
            Contattaci su WhatsApp
          </a>

          <a
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hero-btn-outline"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.5rem",
              border: "2px solid var(--color-primary)",
              color: "var(--color-primary)",
              fontFamily: "var(--font-sans)",
              fontWeight: 700,
              padding: "0.9rem 2.5rem",
              borderRadius: "var(--radius-full)",
              textDecoration: "none",
              fontSize: "1rem",
              background: "transparent",
              transition: "all var(--duration-base) ease-out",
            }}
          >
            Vieni a trovarci
          </a>
        </div>
      </div>
    </section>
  );
}
