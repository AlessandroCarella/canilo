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
    <path d="M32 24c-10 0-22 8-22 18 0 8 6 14 14 14 3 0 6-1 8-3 2 2 5 3 8 3 8 0 14-6 14-14 0-10-12-18-22-22z" />
  </svg>
);

function CheckIcon({ color = "#5A8C6A" }: { color?: string }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

function XIcon({ color = "#9C8C7E" }: { color?: string }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

/** Photo gallery with a large main image and a clickable thumbnail strip. */
function PhotoGallery({ dog }: { dog: Dog }) {
  const [activeIndex, setActiveIndex] = useState(0);

  if (dog.mediaKeys.length === 0) {
    return (
      <div
        style={{
          height: "380px",
          background: "var(--color-bg-muted)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: "var(--radius-xl)",
        }}
      >
        <PawIcon size={72} color="var(--color-primary)" />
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
          height: "380px",
          objectFit: "cover",
          borderRadius: "var(--radius-xl)",
          display: "block",
          boxShadow: "var(--shadow-lg)",
        }}
      />
      {dog.mediaKeys.length > 1 && (
        <div
          style={{
            display: "flex",
            gap: "0.625rem",
            marginTop: "0.875rem",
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
                width: "76px",
                height: "76px",
                objectFit: "cover",
                borderRadius: "var(--radius-md)",
                flexShrink: 0,
                cursor: "pointer",
                outline:
                  i === activeIndex
                    ? "3px solid var(--color-accent)"
                    : "2px solid transparent",
                outlineOffset: "2px",
                transition: "outline var(--duration-base) ease-out",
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
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "0.375rem",
        fontSize: "0.875rem",
        color: ok ? "var(--color-success)" : "var(--color-text-muted)",
        fontFamily: "var(--font-sans)",
        fontWeight: 500,
      }}
    >
      {ok ? <CheckIcon /> : <XIcon />}
      {label}
    </span>
  );
}

/** Dog profile info card: name, status, breed/age/sex/size grid, arrival, health, and tags. */
function InfoPanel({ dog }: { dog: Dog }) {
  const statusBg =
    dog.status === "disponibile"
      ? "var(--color-secondary)"
      : dog.status === "riservato"
      ? "var(--color-accent)"
      : "var(--color-bg-muted)";

  const statusColor =
    dog.status === "disponibile"
      ? "var(--color-text-on-primary)"
      : dog.status === "riservato"
      ? "var(--color-text-primary)"
      : "var(--color-text-secondary)";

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
        background: "var(--color-bg-surface)",
        borderRadius: "var(--radius-lg)",
        padding: "1.75rem",
        boxShadow: "var(--shadow-md)",
        border: "1px solid var(--color-border)",
      }}
    >
      <h1
        style={{
          fontFamily: "var(--font-display)",
          color: "var(--color-text-primary)",
          fontWeight: 700,
          fontSize: "1.875rem",
          margin: "0 0 0.875rem",
        }}
      >
        {dog.name}
      </h1>

      <span
        style={{
          background: statusBg,
          color: statusColor,
          display: "inline-block",
          borderRadius: "var(--radius-full)",
          padding: "0.3rem 1rem",
          fontSize: "0.8rem",
          fontWeight: 700,
          fontFamily: "var(--font-sans)",
          letterSpacing: "0.01em",
        }}
      >
        {statusLabel}
      </span>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "auto 1fr",
          gap: "0.5rem 1rem",
          margin: "1.25rem 0",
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
                fontSize: "0.7rem",
                fontWeight: 700,
                color: "var(--color-text-muted)",
                textTransform: "uppercase" as const,
                letterSpacing: "0.06em",
                fontFamily: "var(--font-sans)",
              }}
            >
              {label}
            </span>
            <span
              style={{
                fontSize: "0.95rem",
                color: "var(--color-text-primary)",
                fontFamily: "var(--font-sans)",
                fontWeight: 500,
              }}
            >
              {value}
            </span>
          </Fragment>
        ))}
      </div>

      <p
        style={{
          fontSize: "0.875rem",
          color: "var(--color-text-secondary)",
          margin: "0.875rem 0",
          fontFamily: "var(--font-sans)",
        }}
      >
        In rifugio dal {arrivalFormatted}
      </p>

      <div
        style={{
          display: "flex",
          gap: "1rem",
          flexWrap: "wrap" as const,
          margin: "0.875rem 0",
        }}
      >
        <HealthBadge ok={dog.isVaccinated} label="Vaccinato" />
        <HealthBadge ok={dog.isSterilized} label="Sterilizzato" />
        <HealthBadge ok={dog.isMicrochipped} label="Microchippato" />
      </div>

      {dog.personalityTags.length > 0 && (
        <div
          style={{
            display: "flex",
            gap: "0.5rem",
            flexWrap: "wrap" as const,
            marginTop: "0.875rem",
          }}
        >
          {dog.personalityTags.map((tag) => (
            <span
              key={tag}
              style={{
                background: "var(--color-bg-muted)",
                color: "var(--color-text-secondary)",
                borderRadius: "var(--radius-full)",
                padding: "0.25rem 0.75rem",
                fontSize: "0.8rem",
                fontWeight: 500,
                fontFamily: "var(--font-sans)",
                letterSpacing: "0.01em",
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
          background: "var(--color-whatsapp)",
          color: "var(--color-text-on-primary)",
          fontFamily: "var(--font-sans)",
          fontWeight: 700,
          fontSize: "1rem",
          padding: "0.9rem 2rem",
          borderRadius: "var(--radius-full)",
          width: "100%",
          cursor: "pointer",
          border: "none",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "0.5rem",
          boxShadow: "var(--shadow-md)",
          transition: "all var(--duration-base) ease-out",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = "var(--color-whatsapp-hover)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = "var(--color-whatsapp)";
        }}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.94 9.94 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.85 9.85 0 0 0 12.04 2zm5.79 14.18c-.25.69-1.45 1.32-1.99 1.4-.51.07-1.15.1-1.86-.12-.43-.13-.98-.31-1.68-.62-2.97-1.29-4.91-4.28-5.06-4.48-.15-.2-1.21-1.61-1.21-3.07s.77-2.17 1.04-2.47c.27-.3.59-.37.78-.37s.39 0 .56.01c.18 0 .42-.07.66.5.25.59.85 2.04.93 2.19.07.15.13.32.02.52-.1.2-.15.32-.3.5-.15.18-.32.4-.45.54-.15.15-.31.31-.13.61.17.3.78 1.29 1.67 2.08 1.15 1.02 2.12 1.34 2.42 1.49.3.15.48.13.66-.08.18-.2.76-.89.96-1.19.2-.3.4-.25.66-.15.27.1 1.71.81 2.01.95.3.15.49.22.56.35.07.13.07.74-.18 1.43z" />
        </svg>
        Chiedi di {dog.name} su WhatsApp
      </button>
      {dog.isContacted && (
        <p
          style={{
            fontSize: "0.8rem",
            color: "var(--color-text-secondary)",
            fontStyle: "italic",
            textAlign: "center" as const,
            margin: "0.5rem 0 0",
            fontFamily: "var(--font-sans)",
          }}
        >
          Qualcuno ha già mostrato interesse per questo cane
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
          background: "var(--color-bg-surface)",
          borderTop: "1px solid var(--color-border)",
          padding: "1rem",
          boxShadow: "0 -4px 16px rgba(107, 77, 57, 0.10)",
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
        background: "var(--color-bg-surface)",
        borderRadius: "var(--radius-lg)",
        padding: "1.5rem",
        boxShadow: "var(--shadow-sm)",
        border: "1px solid var(--color-border)",
        marginTop: "1.5rem",
      }}
    >
      <p
        style={{
          fontFamily: "var(--font-display)",
          fontWeight: 600,
          color: "var(--color-text-primary)",
          fontSize: "1rem",
          margin: "0 0 0.25rem",
        }}
      >
        Vuoi condividere {dog.name}?
      </p>
      <p
        style={{
          color: "var(--color-text-secondary)",
          fontSize: "0.875rem",
          margin: "0 0 0.875rem",
          fontFamily: "var(--font-sans)",
        }}
      >
        Genera un post Instagram pronto da pubblicare
      </p>
      <button
        onClick={() => navigate("/admin/statistiche")}
        style={{
          border: "2px solid var(--color-primary)",
          color: "var(--color-primary)",
          background: "transparent",
          borderRadius: "var(--radius-full)",
          padding: "0.5rem 1.25rem",
          fontFamily: "var(--font-sans)",
          fontWeight: 600,
          cursor: "pointer",
          fontSize: "0.9rem",
          transition: "all var(--duration-base) ease-out",
          display: "inline-flex",
          alignItems: "center",
          gap: "0.4rem",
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
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="5" />
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
          <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
        </svg>
        Genera post Instagram
      </button>
    </div>
  );
}

/**
 * Full profile page for a single shelter dog.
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
          background: "var(--color-bg-base)",
          minHeight: "calc(100vh - 128px)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <p
          style={{
            color: "var(--color-text-secondary)",
            fontFamily: "var(--font-sans)",
            fontSize: "1rem",
          }}
        >
          Caricamento…
        </p>
      </main>
    );
  }

  if (notFound || !dog) {
    return (
      <main
        style={{
          background: "var(--color-bg-base)",
          minHeight: "calc(100vh - 128px)",
          display: "flex",
          flexDirection: "column" as const,
          alignItems: "center",
          justifyContent: "center",
          gap: "1rem",
        }}
      >
        <h2
          style={{
            fontFamily: "var(--font-display)",
            color: "var(--color-text-primary)",
            fontWeight: 700,
            margin: 0,
          }}
        >
          Cane non trovato
        </h2>
        <Link
          to="/cani"
          style={{
            color: "var(--color-primary)",
            fontWeight: 600,
            textDecoration: "none",
            fontFamily: "var(--font-sans)",
          }}
        >
          ← Torna ai cani
        </Link>
      </main>
    );
  }

  const descriptionSection = (
    <section
      style={{
        background: "var(--color-bg-surface)",
        borderRadius: "var(--radius-lg)",
        padding: "1.75rem",
        boxShadow: "var(--shadow-sm)",
        border: "1px solid var(--color-border)",
        marginTop: "1.5rem",
      }}
    >
      <h2
        style={{
          fontFamily: "var(--font-display)",
          color: "var(--color-text-primary)",
          fontWeight: 600,
          fontSize: "1.125rem",
          margin: "0 0 0.875rem",
          fontStyle: "italic",
        }}
      >
        Descrizione
      </h2>
      <p
        style={{
          color: "var(--color-text-secondary)",
          lineHeight: 1.75,
          margin: 0,
          fontFamily: "var(--font-sans)",
        }}
      >
        {dog.description}
      </p>
    </section>
  );

  return (
    <main style={{ background: "var(--color-bg-base)", minHeight: "calc(100vh - 128px)" }}>
      <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "1.5rem 1.5rem 0" }}>
        <Link
          to="/cani"
          style={{
            color: "var(--color-text-secondary)",
            fontSize: "0.9rem",
            textDecoration: "none",
            fontFamily: "var(--font-sans)",
            display: "inline-flex",
            alignItems: "center",
            gap: "0.35rem",
            transition: "color var(--duration-base) ease-out",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.color = "var(--color-primary)")}
          onMouseLeave={(e) => (e.currentTarget.style.color = "var(--color-text-secondary)")}
        >
          ← Torna ai cani
        </Link>
      </div>

      <div
        style={{
          maxWidth: "1200px",
          margin: "0 auto",
          padding: "1rem 1.5rem",
          paddingBottom: isWide ? "3rem" : "6rem",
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
