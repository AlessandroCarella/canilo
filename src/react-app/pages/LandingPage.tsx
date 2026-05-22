import { useState, useEffect } from "react";
import type { CSSProperties, ReactNode } from "react";
import { Link } from "react-router-dom";
import type { Dog } from "../../lib/types";
import {
  getAllDogs,
  getPublicStats,
  getSiteConfig,
  type PublicStatsResponse,
  type SiteConfig,
} from "../../lib/api";
import { usePageView } from "../hooks/usePageView";
import { SHELTER_INFO, SHELTER_LINKS, buildWhatsAppUrl } from "../../lib/shelter";

const ANNI_ATTIVITA = 10;

function formatAge(years: number, months: number): string {
  if (years === 0) return `${months} mes${months === 1 ? "e" : "i"}`;
  if (months === 0) return `${years} ann${years === 1 ? "o" : "i"}`;
  return `${years} ann${years === 1 ? "o" : "i"} e ${months} mes${months === 1 ? "e" : "i"}`;
}

const PawIcon = ({ size = 48, color = "#C4704A" }: { size?: number; color?: string }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill={color}
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <ellipse cx="16" cy="14" rx="6" ry="8" />
    <ellipse cx="30" cy="10" rx="6" ry="8" />
    <ellipse cx="44" cy="14" rx="6" ry="8" />
    <ellipse cx="56" cy="26" rx="6" ry="8" />
    <path d="M32 24c-10 0-22 8-22 18 0 8 6 14 14 14 3 0 6-1 8-3 2 2 5 3 8 3 8 0 14-6 14-14 0-10-12-18-22-18z" />
  </svg>
);

/** SVG wave divider — fill is the background colour of the NEXT section. */
function WaveDivider({ fill, flipY = false }: { fill: string; flipY?: boolean }) {
  return (
    <svg
      viewBox="0 0 1440 72"
      preserveAspectRatio="none"
      style={{
        display: "block",
        width: "100%",
        height: "72px",
        transform: flipY ? "scaleY(-1)" : undefined,
        marginBottom: flipY ? undefined : "-1px",
        marginTop: flipY ? "-1px" : undefined,
      }}
      aria-hidden="true"
    >
      <path
        d="M0,36 C240,72 480,0 720,36 C960,72 1200,4 1440,36 L1440,72 L0,72 Z"
        fill={fill}
      />
    </svg>
  );
}

/**
 * A single "How adoption works" step. Renders as a clickable card linking to
 * the target URL (internal route or external link).
 */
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
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        style={cardStyle}
        className="step-card"
      >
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

/**
 * Public homepage for the dog shelter.
 */
export default function LandingPage() {
  const [dogs, setDogs] = useState<Dog[]>([]);
  const [featured, setFeatured] = useState<Dog[]>([]);
  const [stats, setStats] = useState<PublicStatsResponse | null>(null);
  const [config, setConfig] = useState<SiteConfig | null>(null);

  usePageView("/");

  useEffect(() => {
    getAllDogs()
      .then((all) => {
        setDogs(all);
        const pool = all.filter((d) => d.status === "disponibile");
        setFeatured([...pool].sort(() => Math.random() - 0.5).slice(0, 4));
      })
      .catch(() => {});
    getPublicStats().then(setStats).catch(() => {});
    getSiteConfig().then(setConfig).catch(() => {});
  }, []);

  const waUrl = buildWhatsAppUrl(config?.whatsappNumber, config?.whatsappDefaultMessage);

  return (
    <main>
      {/* ── 1. Hero ─────────────────────────────────────────────────── */}
      <section
        style={{
          background: "var(--color-bg-base)",
          padding: "5rem 1.5rem 0",
          textAlign: "center",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Animated background blob */}
        <div
          className="blob-hero"
          style={{
            position: "absolute",
            top: "-10%",
            left: "50%",
            transform: "translateX(-50%)",
            width: "600px",
            height: "500px",
            background: "rgba(107, 158, 126, 0.13)",
            zIndex: 0,
            pointerEvents: "none",
          }}
          aria-hidden="true"
        />

        <div style={{ position: "relative", zIndex: 1, paddingBottom: "5rem" }}>
          <div style={{ display: "flex", justifyContent: "center", marginBottom: "1.5rem" }}>
            <PawIcon size={56} color="var(--color-primary)" />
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
            Ogni cane merita{" "}
            <em style={{ fontStyle: "italic", color: "var(--color-primary)" }}>
              una famiglia
            </em>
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
            Il nostro rifugio accoglie cani in cerca di una casa amorevole.
            Trova il tuo compagno di vita.
          </p>

          <div style={{ display: "flex", gap: "1rem", justifyContent: "center", flexWrap: "wrap" }}>
            <Link
              to="/cani"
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
                cursor: "pointer",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "var(--color-primary-light)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "var(--color-primary)";
              }}
            >
              Conosci i nostri cani
            </Link>

            <a
              href={SHELTER_LINKS.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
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
                cursor: "pointer",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "var(--color-primary)";
                e.currentTarget.style.color = "var(--color-text-on-primary)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "transparent";
                e.currentTarget.style.color = "var(--color-primary)";
              }}
            >
              Vieni a trovarci
            </a>
          </div>
        </div>

        {/* Wave into the stats section (terracotta) */}
        <WaveDivider fill="var(--color-primary)" />
      </section>

      {/* ── 2. Stats strip ──────────────────────────────────────────── */}
      <section
        style={{
          background: "var(--color-primary)",
          padding: "3rem 1.5rem 0",
          display: "flex",
          justifyContent: "center",
          gap: "4rem",
          flexWrap: "wrap" as const,
        }}
      >
        <div
          style={{
            width: "100%",
            display: "flex",
            justifyContent: "center",
            gap: "4rem",
            flexWrap: "wrap" as const,
            paddingBottom: "3rem",
          }}
        >
          {[
            { value: stats?.disponibili ?? "…", label: "Cani disponibili" },
            { value: stats?.adottati ?? "…", label: "Cani adottati" },
            { value: ANNI_ATTIVITA, label: "Anni di attività" },
          ].map(({ value, label }) => (
            <div key={label} style={{ textAlign: "center" }}>
              <div
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: "2.75rem",
                  fontWeight: 700,
                  color: "var(--color-text-on-primary)",
                  lineHeight: 1,
                }}
              >
                {value}
              </div>
              <div
                style={{
                  marginTop: "0.5rem",
                  fontSize: "0.9rem",
                  color: "rgba(253, 247, 237, 0.80)",
                  fontFamily: "var(--font-sans)",
                  fontWeight: 500,
                  letterSpacing: "0.01em",
                }}
              >
                {label}
              </div>
            </div>
          ))}
        </div>

        {/* Wave transition into adoption steps (uses base cream) */}
        <WaveDivider fill="var(--color-bg-base)" />
      </section>

      {/* ── 3. How adoption works ───────────────────────────────────── */}
      <section style={{ background: "var(--color-bg-base)", padding: "5rem 1.5rem 4rem" }}>
        <h2
          style={{
            textAlign: "center",
            fontFamily: "var(--font-display)",
            fontSize: "clamp(1.75rem, 1rem + 2vw, 2.25rem)",
            fontWeight: 700,
            fontStyle: "italic",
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
            title="Sfoglia i cani"
            desc="Esplora i profili dei cani disponibili e scopri il loro carattere, età e storia."
            href="/cani"
          />
          <StepCard
            n="2"
            title="Contattaci su WhatsApp"
            desc="Mettiti in contatto con noi tramite WhatsApp per prenotare una visita."
            href={waUrl}
            external
          />
          <StepCard
            n="3"
            title="Vieni a conoscerli"
            desc="Vieni al rifugio, conosci il cane di persona e inizia la tua nuova avventura."
            href={SHELTER_LINKS.mapsUrl}
            external
          />
        </div>

        {/* Wave into featured dogs section */}
        <WaveDivider fill="var(--color-bg-muted)" />
      </section>

      {/* ── 4. Featured dogs ────────────────────────────────────────── */}
      <section style={{ background: "var(--color-bg-muted)", padding: "5rem 1.5rem" }}>
        <h2
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "clamp(1.75rem, 1rem + 2vw, 2.25rem)",
            fontWeight: 700,
            fontStyle: "italic",
            color: "var(--color-text-primary)",
            marginBottom: "2rem",
            textAlign: "center",
          }}
        >
          Cani in cerca di casa
        </h2>

        {featured.length === 0 && dogs.length > 0 ? (
          <p style={{ color: "var(--color-text-secondary)", textAlign: "center" }}>
            Nessun cane disponibile al momento.
          </p>
        ) : (
          <div
            style={{
              display: "flex",
              overflowX: "auto" as const,
              gap: "1.25rem",
              paddingBottom: "1rem",
              maxWidth: "1200px",
              margin: "0 auto",
            }}
          >
            {featured.map((dog) => (
              <Link
                key={dog.id}
                to={`/cani/${dog.id}`}
                style={{
                  width: "260px",
                  flexShrink: 0,
                  borderRadius: "var(--radius-lg)",
                  boxShadow: "var(--shadow-sm)",
                  overflow: "hidden",
                  textDecoration: "none",
                  color: "inherit",
                  background: "var(--color-bg-surface)",
                  display: "block",
                  border: "1px solid var(--color-border)",
                  transition: "all var(--duration-base) ease-out",
                  cursor: "pointer",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-4px)";
                  e.currentTarget.style.boxShadow = "var(--shadow-lg)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = "var(--shadow-sm)";
                }}
              >
                {dog.primaryMediaKey ? (
                  <img
                    src={`/r2/${dog.primaryMediaKey}`}
                    alt={dog.name}
                    style={{
                      width: "100%",
                      height: "200px",
                      objectFit: "cover",
                      display: "block",
                      borderRadius: "var(--radius-lg) var(--radius-lg) 0 0",
                    }}
                  />
                ) : (
                  <div
                    style={{
                      height: "200px",
                      background: "var(--color-bg-muted)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      borderRadius: "var(--radius-lg) var(--radius-lg) 0 0",
                    }}
                  >
                    <PawIcon size={48} color="var(--color-primary)" />
                  </div>
                )}
                <div style={{ padding: "1.25rem" }}>
                  <div
                    style={{
                      fontFamily: "var(--font-display)",
                      fontWeight: 600,
                      fontSize: "1.05rem",
                      color: "var(--color-text-primary)",
                      marginBottom: "0.25rem",
                    }}
                  >
                    {dog.name}
                  </div>
                  <div
                    style={{
                      fontSize: "0.85rem",
                      color: "var(--color-text-secondary)",
                      fontFamily: "var(--font-sans)",
                    }}
                  >
                    {dog.breed}
                  </div>
                  <div
                    style={{
                      fontSize: "0.8rem",
                      color: "var(--color-text-muted)",
                      marginTop: "0.25rem",
                      fontFamily: "var(--font-sans)",
                    }}
                  >
                    {formatAge(dog.ageYears, dog.ageMonths)}
                  </div>
                  <div
                    style={{
                      marginTop: "0.875rem",
                      display: "inline-block",
                      background: "var(--color-primary)",
                      color: "var(--color-text-on-primary)",
                      fontFamily: "var(--font-sans)",
                      fontWeight: 700,
                      fontSize: "0.8rem",
                      padding: "0.35rem 1rem",
                      borderRadius: "var(--radius-full)",
                    }}
                  >
                    Conosci {dog.name}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        <div style={{ textAlign: "center", marginTop: "2.5rem" }}>
          <Link
            to="/cani"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.5rem",
              border: "2px solid var(--color-primary)",
              color: "var(--color-primary)",
              fontFamily: "var(--font-sans)",
              fontWeight: 700,
              padding: "0.75rem 2rem",
              borderRadius: "var(--radius-full)",
              textDecoration: "none",
              fontSize: "0.95rem",
              transition: "all var(--duration-base) ease-out",
              cursor: "pointer",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "var(--color-primary)";
              e.currentTarget.style.color = "var(--color-text-on-primary)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "transparent";
              e.currentTarget.style.color = "var(--color-primary)";
            }}
          >
            Vedi tutti i cani
          </Link>
        </div>

        {/* Wave into CTA section */}
        <WaveDivider fill="var(--color-primary)" />
      </section>

      {/* ── 5. CTA banner ───────────────────────────────────────────── */}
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
          Sei un rifugio o un'associazione?
        </h2>
        <p
          style={{
            color: "rgba(253, 247, 237, 0.85)",
            marginBottom: "2rem",
            maxWidth: "480px",
            margin: "0 auto 2rem",
            fontFamily: "var(--font-sans)",
            lineHeight: 1.75,
          }}
        >
          Contattaci per collaborare e aiutare più cani a trovare una famiglia.
        </p>
        <Link
          to="/contatti"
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
            cursor: "pointer",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "var(--color-bg-base)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "var(--color-bg-surface)";
          }}
        >
          Scrivici
        </Link>

        {/* Wave into map section */}
        <WaveDivider fill="var(--color-bg-base)" />
      </section>

      {/* ── 6. Map ──────────────────────────────────────────────────── */}
      <div style={{ background: "var(--color-bg-base)", paddingTop: "2rem" }}>
        <iframe
          title={`Mappa: ${SHELTER_INFO.name}`}
          src="https://www.google.com/maps?q=Canile+Sanitario+BARI,+Via+dei+Fiordalisi+24,+Bari&output=embed"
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
    </main>
  );
}
