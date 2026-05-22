import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import type { Dog } from "../../lib/types";
import { getAllDogs, getPublicStats, type PublicStatsResponse } from "../../lib/api";
import { usePageView } from "../hooks/usePageView";

const ANNI_ATTIVITA = 10; // update to reflect actual shelter founding year

function formatAge(years: number, months: number): string {
  if (years === 0) return `${months} mes${months === 1 ? "e" : "i"}`;
  if (months === 0) return `${years} ann${years === 1 ? "o" : "i"}`;
  return `${years} ann${years === 1 ? "o" : "i"} e ${months} mes${months === 1 ? "e" : "i"}`;
}

const PawIcon = ({ size = 48, color = "#f59e0b" }: { size?: number; color?: string }) => (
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

/**
 * Public homepage for the dog shelter.
 *
 * Sections: Hero → Stats strip → How adoption works → Featured dogs → CTA banner → Map placeholder.
 * Tracks a page view on mount and fetches live dog and stats data from the worker API.
 */
export default function LandingPage() {
  const [dogs, setDogs] = useState<Dog[]>([]);
  const [stats, setStats] = useState<PublicStatsResponse | null>(null);

  usePageView("/");

  useEffect(() => {
    getAllDogs().then(setDogs).catch(() => {});
    getPublicStats().then(setStats).catch(() => {});
  }, []);

  const featured = useMemo(() => {
    const pool = dogs.filter((d) => d.status === "disponibile");
    return [...pool].sort(() => Math.random() - 0.5).slice(0, 4);
  }, [dogs]);

  return (
    <main>
      {/* ── 1. Hero ─────────────────────────────────────────────────── */}
      <section
        style={{
          background: "#f5f0eb",
          padding: "5rem 1.5rem",
          textAlign: "center",
        }}
      >
        <PawIcon size={56} color="#f59e0b" />
        <h1
          style={{
            fontSize: "2.5rem",
            fontWeight: 800,
            color: "#1e3a5f",
            margin: "1.25rem 0 1rem",
            lineHeight: 1.2,
          }}
        >
          Ogni cane merita una famiglia
        </h1>
        <p
          style={{
            fontSize: "1.125rem",
            color: "#4b5563",
            maxWidth: "540px",
            margin: "0 auto 2rem",
            lineHeight: 1.6,
          }}
        >
          Il nostro rifugio accoglie cani in cerca di una casa amorevole.
          Trova il tuo compagno di vita.
        </p>
        <Link
          to="/cani"
          style={{
            display: "inline-block",
            background: "#f59e0b",
            color: "#fff",
            fontWeight: 700,
            padding: "0.875rem 2rem",
            borderRadius: "0.5rem",
            textDecoration: "none",
            fontSize: "1rem",
          }}
        >
          Conosci i nostri cani
        </Link>
      </section>

      {/* ── 2. Stats strip ──────────────────────────────────────────── */}
      <section
        style={{
          background: "#1e3a5f",
          color: "#fff",
          padding: "2.5rem 1.5rem",
          display: "flex",
          justifyContent: "center",
          gap: "4rem",
          flexWrap: "wrap" as const,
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
                fontSize: "2.5rem",
                fontWeight: 800,
                color: "#f59e0b",
                lineHeight: 1,
              }}
            >
              {value}
            </div>
            <div style={{ marginTop: "0.5rem", fontSize: "0.9rem", opacity: 0.85 }}>
              {label}
            </div>
          </div>
        ))}
      </section>

      {/* ── 3. How adoption works ───────────────────────────────────── */}
      <section style={{ background: "#fff", padding: "4rem 1.5rem" }}>
        <h2
          style={{
            textAlign: "center",
            fontSize: "1.75rem",
            fontWeight: 700,
            color: "#1e3a5f",
            marginBottom: "2.5rem",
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
          {[
            {
              n: "1",
              title: "Sfoglia i cani",
              desc: "Esplora i profili dei cani disponibili e scopri il loro carattere, età e storia.",
            },
            {
              n: "2",
              title: "Contattaci su WhatsApp",
              desc: "Mettiti in contatto con noi tramite WhatsApp per prenotare una visita.",
            },
            {
              n: "3",
              title: "Vieni a conoscerli",
              desc: "Vieni al rifugio, conosci il cane di persona e inizia la tua nuova avventura.",
            },
          ].map(({ n, title, desc }) => (
            <div
              key={n}
              style={{
                flex: "1 1 220px",
                background: "#fafafa",
                borderRadius: "0.75rem",
                padding: "1.75rem",
                textAlign: "center",
              }}
            >
              <div
                style={{
                  width: "40px",
                  height: "40px",
                  borderRadius: "50%",
                  background: "#f59e0b",
                  color: "#fff",
                  fontWeight: 700,
                  fontSize: "1.125rem",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  margin: "0 auto 1rem",
                }}
              >
                {n}
              </div>
              <h3 style={{ fontSize: "1.1rem", fontWeight: 700, color: "#1e3a5f", marginBottom: "0.5rem" }}>
                {title}
              </h3>
              <p style={{ fontSize: "0.9rem", color: "#6b7280", lineHeight: 1.6, margin: 0 }}>{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── 4. Featured dogs ────────────────────────────────────────── */}
      <section style={{ background: "#fafafa", padding: "4rem 1.5rem" }}>
        <h2
          style={{
            fontSize: "1.75rem",
            fontWeight: 700,
            color: "#1e3a5f",
            marginBottom: "1.5rem",
          }}
        >
          Cani in cerca di casa
        </h2>

        {featured.length === 0 && dogs.length > 0 ? (
          <p style={{ color: "#6b7280" }}>Nessun cane disponibile al momento.</p>
        ) : (
          <div
            style={{
              display: "flex",
              overflowX: "auto" as const,
              gap: "1rem",
              paddingBottom: "1rem",
            }}
          >
            {featured.map((dog) => (
              <Link
                key={dog.id}
                to={`/cani/${dog.id}`}
                style={{
                  width: "240px",
                  flexShrink: 0,
                  borderRadius: "0.75rem",
                  boxShadow: "0 1px 4px rgba(0,0,0,0.10)",
                  overflow: "hidden",
                  textDecoration: "none",
                  color: "inherit",
                  background: "#fff",
                  display: "block",
                }}
              >
                {/* TODO: replace placeholder with <img src={imageUrl} alt={dog.name} style={{width:"100%",height:"180px",objectFit:"cover"}} />
                    once GET /r2/:key media route is implemented in the worker */}
                <div
                  style={{
                    height: "180px",
                    background: "#fde68a",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <PawIcon size={48} color="#f59e0b" />
                </div>
                <div style={{ padding: "1rem" }}>
                  <div style={{ fontWeight: 700, fontSize: "1rem", color: "#1e3a5f" }}>
                    {dog.name}
                  </div>
                  <div style={{ fontSize: "0.875rem", color: "#6b7280", marginTop: "0.25rem" }}>
                    {dog.breed}
                  </div>
                  <div style={{ fontSize: "0.875rem", color: "#9ca3af", marginTop: "0.25rem" }}>
                    {formatAge(dog.ageYears, dog.ageMonths)}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* ── 5. CTA banner ───────────────────────────────────────────── */}
      <section
        style={{
          background: "#1e3a5f",
          color: "#fff",
          padding: "3rem 1.5rem",
          textAlign: "center",
        }}
      >
        <h2 style={{ fontSize: "1.5rem", fontWeight: 700, marginBottom: "0.75rem" }}>
          Sei un rifugio o un'associazione?
        </h2>
        <p style={{ color: "#cbd5e1", marginBottom: "1.5rem", maxWidth: "480px", margin: "0 auto 1.5rem" }}>
          Contattaci per collaborare e aiutare più cani a trovare una famiglia.
        </p>
        <a
          href="mailto:info@canilo.it"
          style={{
            display: "inline-block",
            border: "2px solid #fff",
            color: "#fff",
            fontWeight: 700,
            padding: "0.75rem 1.75rem",
            borderRadius: "0.5rem",
            textDecoration: "none",
            fontSize: "0.95rem",
          }}
        >
          Scrivici
        </a>
      </section>

      {/* ── 6. Map placeholder ──────────────────────────────────────── */}
      {/* TODO: insert Google Maps embed <iframe> here — replace this entire div */}
      <div
        style={{
          height: "320px",
          background: "#f3f4f6",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "column" as const,
          gap: "0.5rem",
        }}
      >
        <span style={{ fontSize: "2rem" }}>📍</span>
        <p style={{ color: "#9ca3af", margin: 0, fontSize: "0.9rem" }}>
          Mappa non disponibile
        </p>
      </div>
    </main>
  );
}
