import type { CSSProperties, ReactNode } from "react";
import { Link } from "react-router-dom";

const cardStyle: CSSProperties = {
  flex: "1 1 220px",
  background: "var(--color-bg-surface)",
  border: "1px solid var(--color-border)",
  borderLeft: "4px solid var(--color-primary)",
  borderRadius: "var(--radius-lg)",
  padding: "2rem 1.75rem",
  textAlign: "center",
  textDecoration: "none",
  color: "inherit",
  display: "block",
  cursor: "pointer",
  boxShadow: "var(--shadow-sm)",
  transition: "all var(--duration-base) ease-out",
};

function StepCard({
  n,
  title,
  desc,
  href,
  external = false,
}: {
  n: string;
  title: string;
  desc: string;
  href: string;
  external?: boolean;
}) {
  const content: ReactNode = (
    <>
      <div
        style={{
          width: "44px",
          height: "44px",
          borderRadius: "50%",
          background: "var(--color-primary)",
          color: "var(--color-text-on-primary)",
          fontFamily: "var(--font-display)",
          fontWeight: 700,
          fontSize: "1.25rem",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          margin: "0 auto 1.25rem",
          boxShadow: "var(--shadow-sm)",
          opacity: 0.9,
        }}
      >
        {n}
      </div>
      <h3
        style={{
          fontFamily: "var(--font-display)",
          fontSize: "1.125rem",
          fontWeight: 600,
          color: "var(--color-text-primary)",
          marginBottom: "0.625rem",
        }}
      >
        {title}
      </h3>
      <p style={{ fontSize: "0.9rem", color: "var(--color-text-secondary)", lineHeight: 1.7, margin: 0 }}>
        {desc}
      </p>
    </>
  );

  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" style={cardStyle} className="step-card">
        {content}
      </a>
    );
  }
  return (
    <Link to={href} style={cardStyle} className="step-card">
      {content}
    </Link>
  );
}

export default function HowItWorks({ waUrl, mapsUrl }: { waUrl: string; mapsUrl: string }) {
  return (
    <section style={{ background: "var(--color-bg-base)", padding: "5rem 1.5rem 4rem" }}>
      <h2
        style={{
          textAlign: "center",
          fontFamily: "var(--font-display)",
          fontSize: "clamp(1.75rem, 1rem + 2vw, 2.25rem)",
          fontWeight: 700,
          color: "var(--color-text-primary)",
          marginBottom: "3rem",
        }}
      >
        Come funziona l'adozione
      </h2>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap" as const,
          gap: "1.5rem",
          maxWidth: "900px",
          margin: "0 auto",
        }}
      >
        <StepCard
          n="1"
          title="Scopri i nostri cani e gatti"
          desc="Esplora i profili dei cani e gatti disponibili e scopri il loro carattere, età e storia."
          href="/animali"
        />
        <StepCard
          n="2"
          title="Contattaci su WhatsApp"
          desc="Mettiti in contatto con noi tramite WhatsApp per fissare un incontro."
          href={waUrl}
          external
        />
        <StepCard
          n="3"
          title="Vieni a conoscerli"
          desc="Vieni al rifugio, conosci i cani e gatti e inizia la tua nuova avventura."
          href={mapsUrl}
          external
        />
      </div>
    </section>
  );
}
