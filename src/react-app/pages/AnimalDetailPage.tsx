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
import { formatAge } from "../../lib/format";
import { PawIcon, CheckIcon, XIcon, WhatsAppIcon } from "../components/icons";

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
      {ok ? <CheckIcon /> : <XIcon color="#9C8C7E" />}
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
        <WhatsAppIcon size={20} />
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
