import { useState, useEffect, Fragment } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import type { Dog } from "../../lib/types";
import {
  getDogById,
  getSiteConfig,
  recordContact,
  type SiteConfig,
} from "../../lib/api";
import { usePageView } from "../hooks/usePageView";
import { SIZE_LABELS, SEX_LABELS } from "../../lib/constants";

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

/** Photo gallery with a large main image and a clickable thumbnail strip. */
function PhotoGallery({ dog }: { dog: Dog }) {
  const [activeIndex, setActiveIndex] = useState(0);

  if (dog.mediaKeys.length === 0) {
    return (
      <div
        style={{
          height: "360px",
          background: "#fde68a",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: "0.75rem",
        }}
      >
        <PawIcon size={72} color="#f59e0b" />
      </div>
    );
  }

  return (
    <div>
      <img
        src={`/r2/${dog.mediaKeys[activeIndex]}`}
        alt={dog.name}
        style={{
          width: "100%",
          height: "360px",
          objectFit: "cover",
          borderRadius: "0.75rem",
          display: "block",
        }}
      />
      {dog.mediaKeys.length > 1 && (
        <div
          style={{
            display: "flex",
            gap: "0.5rem",
            marginTop: "0.75rem",
            overflowX: "auto" as const,
            paddingBottom: "0.25rem",
          }}
        >
          {dog.mediaKeys.map((key, i) => (
            <img
              key={key}
              src={`/r2/${key}`}
              alt={`${dog.name} foto ${i + 1}`}
              onClick={() => setActiveIndex(i)}
              style={{
                width: "72px",
                height: "72px",
                objectFit: "cover",
                borderRadius: "0.5rem",
                flexShrink: 0,
                cursor: "pointer",
                outline: i === activeIndex ? "2px solid #f59e0b" : "2px solid transparent",
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/** Single health attribute badge showing a checkmark or cross. */
function HealthBadge({ ok, label }: { ok: boolean; label: string }) {
  return (
    <span style={{ fontSize: "0.875rem", color: ok ? "#16a34a" : "#6b7280" }}>
      {ok ? "✅" : "❌"} {label}
    </span>
  );
}

/** Dog profile info card: name, status, breed/age/sex/size grid, arrival, health, and tags. */
function InfoPanel({ dog }: { dog: Dog }) {
  const statusStyle: React.CSSProperties =
    dog.status === "disponibile"
      ? { background: "#dcfce7", color: "#16a34a" }
      : dog.status === "riservato"
      ? { background: "#fde68a", color: "#92400e" }
      : { background: "#f3f4f6", color: "#6b7280" };

  const statusLabel =
    dog.status === "disponibile"
      ? "Disponibile"
      : dog.status === "riservato"
      ? "Riservato"
      : "Adottato";

  const arrivalFormatted = new Date(dog.arrivalDate).toLocaleDateString("it-IT", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div
      style={{
        background: "#fff",
        borderRadius: "0.75rem",
        padding: "1.5rem",
        boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
      }}
    >
      <h1 style={{ color: "#1e3a5f", fontWeight: 800, fontSize: "1.75rem", margin: "0 0 0.75rem" }}>
        {dog.name}
      </h1>

      <span
        style={{
          ...statusStyle,
          display: "inline-block",
          borderRadius: "9999px",
          padding: "0.25rem 0.85rem",
          fontSize: "0.8rem",
          fontWeight: 700,
        }}
      >
        {statusLabel}
      </span>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "auto 1fr",
          gap: "0.4rem 1rem",
          margin: "1rem 0",
          alignItems: "baseline",
        }}
      >
        {[
          ["RAZZA", dog.breed],
          ["ETÀ", formatAge(dog.ageYears, dog.ageMonths)],
          ["SESSO", `${SEX_LABELS[dog.sex]} ${dog.sex === "M" ? "♂" : "♀"}`],
          ["TAGLIA", SIZE_LABELS[dog.size]],
        ].map(([label, value]) => (
          <Fragment key={label}>
            <span
              style={{
                fontSize: "0.75rem",
                fontWeight: 600,
                color: "#6b7280",
                textTransform: "uppercase" as const,
                letterSpacing: "0.04em",
              }}
            >
              {label}
            </span>
            <span style={{ fontSize: "0.95rem", color: "#1e3a5f" }}>{value}</span>
          </Fragment>
        ))}
      </div>

      <p style={{ fontSize: "0.875rem", color: "#6b7280", margin: "0.75rem 0" }}>
        In rifugio dal {arrivalFormatted}
      </p>

      <div
        style={{
          display: "flex",
          gap: "1rem",
          flexWrap: "wrap" as const,
          margin: "0.75rem 0",
        }}
      >
        <HealthBadge ok={dog.isVaccinated} label="Vaccinato" />
        <HealthBadge ok={dog.isSterilized} label="Sterilizzato" />
        <HealthBadge ok={dog.isMicrochipped} label="Microchippato" />
      </div>

      {dog.personalityTags.length > 0 && (
        <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" as const, marginTop: "0.75rem" }}>
          {dog.personalityTags.map((tag) => (
            <span
              key={tag}
              style={{
                background: "#f3f4f6",
                color: "#374151",
                borderRadius: "9999px",
                padding: "0.2rem 0.7rem",
                fontSize: "0.8rem",
                fontWeight: 500,
              }}
            >
              {tag}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

/** WhatsApp contact button; renders fixed at the bottom on mobile when `sticky` is true. */
function WhatsAppCTA({
  dog,
  config,
  onContact,
  sticky,
}: {
  dog: Dog;
  config: SiteConfig | null;
  onContact: () => void;
  sticky: boolean;
}) {
  const message = encodeURIComponent(
    `Ciao! Sono interessato/a ad adottare ${dog.name}. Ho visto il suo profilo sul sito.`
  );
  const waUrl = `https://wa.me/${config?.whatsappNumber ?? ""}?text=${message}`;

  const handleClick = () => {
    window.open(waUrl, "_blank", "noopener,noreferrer");
    onContact();
  };

  const inner = (
    <div>
      <button
        onClick={handleClick}
        style={{
          background: "#25d366",
          color: "#fff",
          fontWeight: 700,
          fontSize: "1rem",
          padding: "0.875rem 2rem",
          borderRadius: "0.75rem",
          width: "100%",
          cursor: "pointer",
          border: "none",
        }}
      >
        💬 Chiedi di {dog.name} su WhatsApp
      </button>
      {dog.isContacted && (
        <p
          style={{
            fontSize: "0.8rem",
            color: "#6b7280",
            fontStyle: "italic",
            marginTop: "0.5rem",
            textAlign: "center" as const,
            margin: "0.5rem 0 0",
          }}
        >
          🐾 Qualcuno ha già mostrato interesse per questo cane
        </p>
      )}
    </div>
  );

  if (sticky) {
    return (
      <div
        style={{
          position: "fixed" as const,
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 100,
          background: "#fff",
          borderTop: "1px solid #e5e7eb",
          padding: "1rem",
        }}
      >
        {inner}
      </div>
    );
  }

  return <div style={{ marginTop: "1.25rem" }}>{inner}</div>;
}

/** Teaser card inviting the user to generate an Instagram post for this dog. */
function InstagramStrip({ dog }: { dog: Dog }) {
  const navigate = useNavigate();

  return (
    <div
      style={{
        background: "#fff",
        borderRadius: "0.75rem",
        padding: "1.25rem",
        boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
        marginTop: "1.5rem",
      }}
    >
      <p style={{ fontWeight: 700, color: "#1e3a5f", fontSize: "1rem", margin: "0 0 0.25rem" }}>
        Vuoi condividere {dog.name}?
      </p>
      <p style={{ color: "#6b7280", fontSize: "0.875rem", margin: 0 }}>
        Genera un post Instagram pronto da pubblicare
      </p>
      <button
        onClick={() => navigate("/admin/statistiche")}
        style={{
          border: "2px solid #1e3a5f",
          color: "#1e3a5f",
          background: "#fff",
          borderRadius: "0.5rem",
          padding: "0.5rem 1.25rem",
          fontWeight: 600,
          cursor: "pointer",
          marginTop: "0.75rem",
          fontSize: "0.9rem",
        }}
      >
        📸 Genera post Instagram
      </button>
    </div>
  );
}

/**
 * Full profile page for a single shelter dog.
 * Fetches the dog by UUID from the URL param and shelter config on mount.
 * Shows photo gallery, dog info, description, WhatsApp CTA, and Instagram teaser.
 * WhatsApp button is sticky on mobile; inline on desktop.
 * Tracks a page view on mount.
 */
export default function DogDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [dog, setDog] = useState<Dog | null>(null);
  const [config, setConfig] = useState<SiteConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [isWide, setIsWide] = useState(() => window.innerWidth >= 768);

  usePageView(id ? `/cani/${id}` : "/cani");

  useEffect(() => {
    Promise.all([getDogById(id!), getSiteConfig()])
      .then(([d, cfg]) => {
        if (!d) setNotFound(true);
        else setDog(d);
        setConfig(cfg);
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    const handler = () => setIsWide(window.innerWidth >= 768);
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler);
  }, []);

  const handleContact = () => {
    if (id) recordContact(id).catch(() => {});
    setDog((prev) => (prev ? { ...prev, isContacted: true } : null));
  };

  if (loading) {
    return (
      <main
        style={{
          background: "#f5f0eb",
          minHeight: "calc(100vh - 128px)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <p style={{ color: "#6b7280", fontSize: "1rem" }}>Caricamento…</p>
      </main>
    );
  }

  if (notFound || !dog) {
    return (
      <main
        style={{
          background: "#f5f0eb",
          minHeight: "calc(100vh - 128px)",
          display: "flex",
          flexDirection: "column" as const,
          alignItems: "center",
          justifyContent: "center",
          gap: "1rem",
        }}
      >
        <h2 style={{ color: "#1e3a5f", fontWeight: 700, margin: 0 }}>Cane non trovato</h2>
        <Link to="/cani" style={{ color: "#f59e0b", fontWeight: 600, textDecoration: "none" }}>
          ← Torna ai cani
        </Link>
      </main>
    );
  }

  const descriptionSection = (
    <section
      style={{
        background: "#fff",
        borderRadius: "0.75rem",
        padding: "1.5rem",
        boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
        marginTop: "1.5rem",
      }}
    >
      <h2
        style={{ color: "#1e3a5f", fontWeight: 700, fontSize: "1.1rem", margin: "0 0 0.75rem" }}
      >
        Descrizione
      </h2>
      <p style={{ color: "#374151", lineHeight: 1.7, margin: 0 }}>{dog.description}</p>
    </section>
  );

  return (
    <main style={{ background: "#f5f0eb", minHeight: "calc(100vh - 128px)" }}>
      <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "1.5rem 1.5rem 0" }}>
        <Link
          to="/cani"
          style={{ color: "#6b7280", fontSize: "0.9rem", textDecoration: "none" }}
        >
          ← Torna ai cani
        </Link>
      </div>

      <div
        style={{
          maxWidth: "1200px",
          margin: "0 auto",
          padding: "1rem 1.5rem",
          paddingBottom: isWide ? "2rem" : "6rem",
        }}
      >
        {isWide ? (
          <div style={{ display: "flex", gap: "2rem", alignItems: "flex-start" }}>
            <div style={{ flex: "0 0 55%" }}>
              <PhotoGallery dog={dog} />
              {descriptionSection}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <InfoPanel dog={dog} />
              <WhatsAppCTA dog={dog} config={config} onContact={handleContact} sticky={false} />
              <InstagramStrip dog={dog} />
            </div>
          </div>
        ) : (
          <>
            <PhotoGallery dog={dog} />
            <div style={{ marginTop: "1rem" }}>
              <InfoPanel dog={dog} />
            </div>
            {descriptionSection}
            <InstagramStrip dog={dog} />
            <WhatsAppCTA dog={dog} config={config} onContact={handleContact} sticky={true} />
          </>
        )}
      </div>
    </main>
  );
}
