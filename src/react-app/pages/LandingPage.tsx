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
import Banner from "../components/Banner";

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

const HeartIcon = ({ size = 20, color = "currentColor" }: { size?: number; color?: string }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill={color}
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
  </svg>
);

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
  const mapsUrl = config
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${config.shelterAddress}, ${config.shelterCity}`)}`
    : SHELTER_LINKS.mapsUrl;

  return (
    <main>
      <Banner />
      {/* ── 1. Hero ─────────────────────────────────────────────────── */}
      <section
        style={{
          background: "var(--color-bg-base)",
          padding: "5rem 1.5rem 5rem",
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
            Il nostro rifugio accoglie 5 di una casa amorevole.
            Trova il tuo compagno di vita.
          </p>

          <div style={{ display: "flex", gap: "1rem", justifyContent: "center", flexWrap: "wrap" }}>
            <Link
              to="/adotta"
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
              <HeartIcon size={18} color="var(--color-text-on-primary)" />
              Scopri i nostri cani e gatti
            </Link>

            <a
              href={mapsUrl}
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

      </section>

      {/* ── 2. Stats strip ──────────────────────────────────────────── */}
      <section
        style={{
          background: "var(--color-primary)",
          padding: "3rem 1.5rem",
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
            { value: stats?.caniDisponibili ?? "…", label: "Cani disponibili" },
            { value: stats?.caniAdottati ?? "…", label: "Cani adottati" },
            { value: stats?.gattiDisponibili ?? "…", label: "Gatti disponibili" },
            { value: stats?.gattiAdottati ?? "…", label: "Gatti adottati" },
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

      </section>

      {/* ── 3. How adoption works ───────────────────────────────────── */}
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

      {/* ── 4. Featured dogs ────────────────────────────────────────── */}
      <section style={{ background: "var(--color-bg-muted)", padding: "5rem 1.5rem" }}>
        <h2
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "clamp(1.75rem, 1rem + 2vw, 2.25rem)",
            fontWeight: 700,
            color: "var(--color-text-primary)",
            marginBottom: "2rem",
            textAlign: "center",
          }}
        >
          Cani e gatti in cerca di casa
        </h2>

        {featured.length === 0 && dogs.length > 0 ? (
          <p style={{ color: "var(--color-text-secondary)", textAlign: "center" }}>
            Nessun animale disponibile al momento.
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
                to={`/animali/${dog.id}`}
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
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "0.3rem",
                      background: "var(--color-primary)",
                      color: "var(--color-text-on-primary)",
                      fontFamily: "var(--font-sans)",
                      fontWeight: 700,
                      fontSize: "0.8rem",
                      padding: "0.35rem 1rem",
                      borderRadius: "var(--radius-full)",
                    }}
                  >
                    <HeartIcon size={13} color="var(--color-text-on-primary)" />
                    Conosci {dog.name}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        <div style={{ textAlign: "center", marginTop: "2.5rem" }}>
          <Link
            to="/adotta"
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
            Vedi tutti i cani e gatti
          </Link>
        </div>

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
          Hai del materiale per cani o gatti che non usi? Scrivici!
        </h2>
          <br />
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

      </section>

      {/* ── 6. Map ──────────────────────────────────────────────────── */}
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
    </main>
  );
}
