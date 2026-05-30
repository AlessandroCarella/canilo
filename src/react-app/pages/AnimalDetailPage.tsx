import { useState, useEffect, Fragment } from "react";
import { Link, useParams } from "react-router-dom";
import type { Dog } from "../../lib/types";
import {
  getDogById,
  getSiteConfig,
  recordContact,
  type SiteConfig,
} from "../../lib/api";
import { usePageView } from "../hooks/usePageView";
import { SIZE_LABELS, SEX_LABELS, AGE_CATEGORY_LABELS } from "../../lib/constants";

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

function PhotoGallery({ animal, isWide }: { animal: Dog; isWide: boolean }) {
  const [activeIndex, setActiveIndex] = useState(0);

  if (animal.mediaKeys.length === 0) {
    return (
      <div
        style={{
          width: "100%",
          aspectRatio: "1 / 1",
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

  const hasThumbs = animal.mediaKeys.length > 1;

  const thumbList = (thumbSize: number, activeOutline: string) =>
    animal.mediaKeys.map((key, i) => (
      <img
        key={key}
        src={`/r2/${key}`}
        alt={`${animal.name} foto ${i + 1}`}
        onClick={() => setActiveIndex(i)}
        style={{
          width: thumbSize,
          height: thumbSize,
          objectFit: "cover",
          borderRadius: "var(--radius-sm)",
          flexShrink: 0,
          cursor: "pointer",
          opacity: i === activeIndex ? 1 : 0.6,
          outline: i === activeIndex ? activeOutline : "2px solid transparent",
          outlineOffset: "2px",
          transition: "opacity var(--duration-base) ease-out",
        }}
      />
    ));

  return (
    <>
      <div style={{ position: "relative" as const }}>
        <img
          src={`/r2/${animal.mediaKeys[activeIndex]}`}
          alt={animal.name}
          style={{
            width: "100%",
            aspectRatio: "1 / 1",
            objectFit: "cover",
            borderRadius: "var(--radius-xl)",
            display: "block",
            boxShadow: "var(--shadow-lg)",
          }}
        />
        {hasThumbs && isWide && (
          <div
            style={{
              position: "absolute" as const,
              bottom: "1rem",
              left: 0,
              right: 0,
              display: "flex",
              justifyContent: "center",
              pointerEvents: "none",
            }}
          >
            <div
              style={{
                display: "flex",
                gap: "0.5rem",
                background: "rgba(0, 0, 0, 0.50)",
                backdropFilter: "blur(6px)",
                WebkitBackdropFilter: "blur(6px)",
                borderRadius: "var(--radius-lg)",
                padding: "0.5rem 0.625rem",
                pointerEvents: "auto",
              }}
            >
              {thumbList(56, "2px solid #fff")}
            </div>
          </div>
        )}
      </div>
      {hasThumbs && !isWide && (
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: "0.75rem",
            marginTop: "1rem",
            flexWrap: "wrap" as const,
            padding: "0.25rem 0.5rem",
          }}
        >
          {thumbList(72, "3px solid var(--color-accent)")}
        </div>
      )}
    </>
  );
}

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

function InfoPanel({ animal }: { animal: Dog }) {
  const statusBg =
    animal.status === "disponibile"
      ? "var(--color-secondary)"
      : animal.status === "riservato"
      ? "var(--color-accent)"
      : "var(--color-bg-muted)";

  const statusColor =
    animal.status === "disponibile"
      ? "var(--color-text-on-primary)"
      : animal.status === "riservato"
      ? "var(--color-text-primary)"
      : "var(--color-text-secondary)";

  const statusLabel =
    animal.status === "disponibile"
      ? "Disponibile"
      : animal.status === "riservato"
      ? "Riservato"
      : "Adottato";

  const arrivalFormatted = new Date(animal.arrivalDate).toLocaleDateString("it-IT", {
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
        {animal.name}
      </h1>

      <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" as const, marginBottom: "0.875rem" }}>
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
        <span
          style={{
            background: animal.animal === "gatto" ? "#f0f4ff" : "#fff7ed",
            color: animal.animal === "gatto" ? "#3b5bdb" : "#c2410c",
            display: "inline-block",
            borderRadius: "var(--radius-full)",
            padding: "0.3rem 1rem",
            fontSize: "0.8rem",
            fontWeight: 700,
            fontFamily: "var(--font-sans)",
            letterSpacing: "0.01em",
          }}
        >
          {animal.animal === "gatto" ? "Gatto" : "Cane"}
        </span>
      </div>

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
          ["RAZZA", animal.breed],
          ["ETÀ", formatAge(animal.ageYears, animal.ageMonths)],
          ["SESSO", `${SEX_LABELS[animal.sex]} ${animal.sex === "M" ? "♂" : "♀"}`],
          ["TAGLIA", SIZE_LABELS[animal.size]],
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
        <HealthBadge ok={animal.isVaccinated} label="Vaccinato" />
        <HealthBadge ok={animal.isSterilized} label="Sterilizzato" />
        <HealthBadge ok={animal.isMicrochipped} label="Microchippato" />
      </div>

      <div
        style={{
          display: "flex",
          gap: "0.5rem",
          flexWrap: "wrap" as const,
          marginTop: "0.875rem",
        }}
      >
        <span
          style={{
            background: "var(--color-bg-muted)",
            color: "var(--color-text-secondary)",
            borderRadius: "var(--radius-full)",
            padding: "0.25rem 0.75rem",
            fontSize: "0.8rem",
            fontWeight: 500,
            fontFamily: "var(--font-sans)",
            letterSpacing: "0.01em",
            textTransform: "capitalize" as const,
          }}
        >
          {AGE_CATEGORY_LABELS[animal.ageCategory]}
        </span>
        {animal.personalityTags.map((tag) => (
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
              textTransform: "capitalize" as const,
            }}
          >
            {tag}
          </span>
        ))}
      </div>
    </div>
  );
}

function WhatsAppCTA({
  animal,
  config,
  onContact,
  sticky,
}: {
  animal: Dog;
  config: SiteConfig | null;
  onContact: () => void;
  sticky: boolean;
}) {
  const animalUrl = `${window.location.origin}/adotta/${animal.id}`;
  const tipoLabel = animal.animal === "gatto" ? "gatto" : "cane";
  const message = encodeURIComponent(
    `Ciao! Sono interessato/a ad adottare ${animal.name}.\n\n` +
    `Tipo: ${animal.animal === "gatto" ? "Gatto" : "Cane"} · Razza: ${animal.breed} · Età: ${formatAge(animal.ageYears, animal.ageMonths)} · Sesso: ${SEX_LABELS[animal.sex]} · Taglia: ${SIZE_LABELS[animal.size]}\n` +
    `Profilo: ${animalUrl}`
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
        onMouseEnter={(e) => { e.currentTarget.style.background = "var(--color-whatsapp-hover)"; }}
        onMouseLeave={(e) => { e.currentTarget.style.background = "var(--color-whatsapp)"; }}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.94 9.94 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.85 9.85 0 0 0 12.04 2zm5.79 14.18c-.25.69-1.45 1.32-1.99 1.4-.51.07-1.15.1-1.86-.12-.43-.13-.98-.31-1.68-.62-2.97-1.29-4.91-4.28-5.06-4.48-.15-.2-1.21-1.61-1.21-3.07s.77-2.17 1.04-2.47c.27-.3.59-.37.78-.37s.39 0 .56.01c.18 0 .42-.07.66.5.25.59.85 2.04.93 2.19.07.15.13.32.02.52-.1.2-.15.32-.3.5-.15.18-.32.4-.45.54-.15.15-.31.31-.13.61.17.3.78 1.29 1.67 2.08 1.15 1.02 2.12 1.34 2.42 1.49.3.15.48.13.66-.08.18-.2.76-.89.96-1.19.2-.3.4-.25.66-.15.27.1 1.71.81 2.01.95.3.15.49.22.56.35.07.13.07.74-.18 1.43z" />
        </svg>
        Chiedi di {animal.name} su WhatsApp
      </button>
      {animal.isContacted && (
        <p
          style={{
            fontSize: "0.8rem",
            color: "var(--color-text-secondary)",
            textAlign: "center" as const,
            margin: "0.5rem 0 0",
            fontFamily: "var(--font-sans)",
          }}
        >
          Qualcuno ha già mostrato interesse per {tipoLabel === "gatto" ? "questo gatto" : "questo cane"}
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

export default function AnimalDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [animal, setAnimal] = useState<Dog | null>(null);
  const [config, setConfig] = useState<SiteConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [isWide, setIsWide] = useState(() => window.innerWidth >= 768);

  usePageView(id ? `/adotta/${id}` : "/adotta");

  useEffect(() => {
    Promise.all([getDogById(id!), getSiteConfig()])
      .then(([d, cfg]) => {
        if (!d) setNotFound(true);
        else setAnimal(d);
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
    setAnimal((prev) => (prev ? { ...prev, isContacted: true } : null));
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
        <p style={{ color: "var(--color-text-secondary)", fontFamily: "var(--font-sans)", fontSize: "1rem" }}>
          Caricamento…
        </p>
      </main>
    );
  }

  if (notFound || !animal) {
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
          Animale non trovato
        </h2>
        <Link
          to="/adotta"
          style={{
            color: "var(--color-primary)",
            fontWeight: 600,
            textDecoration: "none",
            fontFamily: "var(--font-sans)",
          }}
        >
          ← Torna agli animali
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
        {animal.description}
      </p>
    </section>
  );

  return (
    <main style={{ background: "var(--color-bg-base)", minHeight: "calc(100vh - 128px)" }}>
      <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "1.5rem 1.5rem 0" }}>
        <Link
          to="/adotta"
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
          ← Torna agli animali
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
              <PhotoGallery animal={animal} isWide={isWide} />
              {descriptionSection}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <InfoPanel animal={animal} />
              <WhatsAppCTA animal={animal} config={config} onContact={handleContact} sticky={false} />
            </div>
          </div>
        ) : (
          <>
            <PhotoGallery animal={animal} isWide={isWide} />
            <div style={{ marginTop: "1rem" }}>
              <InfoPanel animal={animal} />
            </div>
            {descriptionSection}
            <WhatsAppCTA animal={animal} config={config} onContact={handleContact} sticky={true} />
          </>
        )}
      </div>
    </main>
  );
}
