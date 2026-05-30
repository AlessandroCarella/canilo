import { useState, useEffect } from "react";
import type { CSSProperties } from "react";
import type { SiteConfig } from "../../lib/api";
import { getSiteConfig, trackGeneralContact } from "../../lib/api";
import { usePageView } from "../hooks/usePageView";
import { SHELTER_INFO, SHELTER_LINKS, buildWhatsAppUrl } from "../../lib/shelter";

import { WhatsAppIcon, InstagramIcon, FacebookIcon, ChevronDownIcon } from "../components/icons";

// ─── FAQ data ─────────────────────────────────────────────────────────────────

const FAQ_ITEMS = [
  {
    question: "Come funziona l'adozione?",
    answer:
      "Vieni a trovarci, conosci i cani, e se trovi quello giusto facciamo un breve colloquio. Poi firmi il contratto di adozione e paghi le spese di gestione. Il tuo nuovo amico è pronto a venire a casa con te!",
  },
  {
    question: "Posso venire a conoscere i cani prima di decidere?",
    answer:
      "Sì, sempre! Ti chiediamo solo di venire durante gli orari di apertura, possibilmente su appuntamento, così possiamo garantirti la massima attenzione e farti conoscere i cani con calma.",
  },
  {
    question: "Quali documenti servono per adottare?",
    answer:
      "Documento di identità valido e prova di residenza. Se vivi in condominio, potrebbe essere necessario il consenso dell'amministratore o il regolamento che permette la presenza di animali.",
  },
  {
    question: "Cosa succede dopo l'adozione?",
    answer:
      "Ti contatteremo per un follow-up a 1 settimana, 1 mese e 3 mesi dall'adozione. Siamo sempre disponibili per rispondere a domande e darti supporto nel percorso con il tuo nuovo compagno.",
  },
];

// ─── Shared card style ────────────────────────────────────────────────────────

const cardStyle: CSSProperties = {
  background: "var(--color-bg-surface)",
  border: "1px solid var(--color-border)",
  borderRadius: "var(--radius-lg)",
  padding: "2rem",
  marginBottom: "1.5rem",
  boxShadow: "var(--shadow-sm)",
};

// ─── Sub-components ───────────────────────────────────────────────────────────

/**
 * Prominent WhatsApp call-to-action block.
 */
function WhatsAppSection({ config }: { config: SiteConfig | null }) {
  const waUrl = buildWhatsAppUrl(config?.whatsappNumber, config?.whatsappDefaultMessage);

  return (
    <section style={{ ...cardStyle, textAlign: "center", padding: "2.5rem 2rem" }}>
      <a
        href={waUrl}
        target="_blank"
        rel="noopener noreferrer"
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "0.5rem",
          background: "var(--color-whatsapp)",
          color: "var(--color-text-on-primary)",
          fontFamily: "var(--font-sans)",
          fontWeight: 700,
          fontSize: "1.0625rem",
          padding: "0.9rem 2rem",
          borderRadius: "var(--radius-full)",
          textDecoration: "none",
          cursor: "pointer",
          border: "none",
          boxShadow: "0 4px 14px rgba(18, 140, 79, 0.30)",
          transition: "all var(--duration-base) ease-out",
          minHeight: "48px",
        }}
        onClick={() => trackGeneralContact().catch(() => {})}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = "var(--color-whatsapp-hover)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = "var(--color-whatsapp)";
        }}
      >
        <WhatsAppIcon />
        Scrivici su WhatsApp
      </a>
      <p
        style={{
          color: "var(--color-text-secondary)",
          marginTop: "1rem",
          marginBottom: 0,
          fontSize: "0.875rem",
          fontFamily: "var(--font-sans)",
        }}
      >
        Rispondiamo durante gli orari di apertura
      </p>
    </section>
  );
}

/**
 * Shelter address and opening hours card.
 */
function ShelterInfoSection() {
  const labelStyle: CSSProperties = {
    fontFamily: "var(--font-sans)",
    fontWeight: 700,
    color: "var(--color-primary)",
    marginBottom: "0.25rem",
    marginTop: 0,
    fontSize: "0.7rem",
    textTransform: "uppercase",
    letterSpacing: "0.07em",
  };

  const valueStyle: CSSProperties = {
    color: "var(--color-text-primary)",
    fontFamily: "var(--font-sans)",
    margin: "0 0 1.5rem",
    lineHeight: 1.65,
  };

  return (
    <section style={cardStyle}>
      <h2
        style={{
          fontFamily: "var(--font-display)",
          color: "var(--color-text-primary)",
          fontWeight: 700,
          fontSize: "1.25rem",
          marginTop: 0,
          marginBottom: "1.5rem",
        }}
      >
        Dove siamo
      </h2>

      <p style={labelStyle}>Nome</p>
      <p style={valueStyle}>{SHELTER_INFO.name}</p>

      <p style={labelStyle}>Indirizzo</p>
      <p style={valueStyle}>
        <a
          href={SHELTER_LINKS.mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            color: "var(--color-primary)",
            textDecoration: "underline",
            textUnderlineOffset: "3px",
            fontFamily: "var(--font-sans)",
            transition: "color var(--duration-base) ease-out",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.color = "var(--color-primary-dark)")}
          onMouseLeave={(e) => (e.currentTarget.style.color = "var(--color-primary)")}
        >
          {SHELTER_INFO.address}, {SHELTER_INFO.city}
        </a>
      </p>

      <p style={labelStyle}>Orari di apertura</p>
      <p style={{ ...valueStyle, marginBottom: 0 }}>
        Lunedì – Venerdì: 09:00 – 13:00, 15:00 – 18:00
        <br />
        Sabato: 09:00 – 13:00
        <br />
        Domenica: Chiuso
      </p>
    </section>
  );
}

/**
 * Social media row — Instagram + Facebook buttons.
 */
function SocialSection() {
  const linkStyle: CSSProperties = {
    display: "inline-flex",
    alignItems: "center",
    gap: "0.6rem",
    padding: "0.6rem 1.25rem",
    borderRadius: "var(--radius-full)",
    background: "var(--color-bg-muted)",
    color: "var(--color-text-secondary)",
    fontFamily: "var(--font-sans)",
    fontWeight: 600,
    fontSize: "0.95rem",
    textDecoration: "none",
    border: "1px solid var(--color-border)",
    transition: "all var(--duration-base) ease-out",
    minHeight: "44px",
    cursor: "pointer",
  };

  return (
    <section style={cardStyle}>
      <h2
        style={{
          fontFamily: "var(--font-display)",
          color: "var(--color-text-primary)",
          fontWeight: 700,
          fontSize: "1.25rem",
          marginTop: 0,
          marginBottom: "1.25rem",
        }}
      >
        Seguici sui social
      </h2>
      <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
        <a
          href={SHELTER_LINKS.instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          style={linkStyle}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "var(--color-primary)";
            e.currentTarget.style.color = "var(--color-text-on-primary)";
            e.currentTarget.style.borderColor = "var(--color-primary)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "var(--color-bg-muted)";
            e.currentTarget.style.color = "var(--color-text-secondary)";
            e.currentTarget.style.borderColor = "var(--color-border)";
          }}
        >
          <InstagramIcon size={22} />
          Instagram
        </a>
        <a
          href={SHELTER_LINKS.facebookUrl}
          target="_blank"
          rel="noopener noreferrer"
          style={linkStyle}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "var(--color-primary)";
            e.currentTarget.style.color = "var(--color-text-on-primary)";
            e.currentTarget.style.borderColor = "var(--color-primary)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "var(--color-bg-muted)";
            e.currentTarget.style.color = "var(--color-text-secondary)";
            e.currentTarget.style.borderColor = "var(--color-border)";
          }}
        >
          <FacebookIcon size={22} />
          Facebook
        </a>
      </div>
    </section>
  );
}

/**
 * Embedded Google Maps iframe for the shelter location.
 */
function MapSection() {
  return (
    <div
      style={{
        background: "var(--color-bg-surface)",
        border: "1px solid var(--color-border)",
        borderRadius: "var(--radius-lg)",
        overflow: "hidden",
        minHeight: "300px",
        marginBottom: "1.5rem",
        boxShadow: "var(--shadow-sm)",
      }}
    >
      <iframe
        title={`Mappa: ${SHELTER_INFO.name}`}
        src="https://www.google.com/maps?q=41.1129183,16.7602744&output=embed"
        width="100%"
        height="320"
        style={{ border: 0, display: "block" }}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
    </div>
  );
}

/**
 * Accordion FAQ — multiple items can be open simultaneously.
 */
function FaqAccordion() {
  const [openIndexes, setOpenIndexes] = useState<Set<number>>(new Set());

  const toggle = (i: number) => {
    setOpenIndexes((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  };

  return (
    <section>
      <h2
        style={{
          fontFamily: "var(--font-display)",
          color: "var(--color-text-primary)",
          fontWeight: 700,
          fontSize: "1.25rem",
          marginBottom: "1rem",
        }}
      >
        Domande frequenti
      </h2>
      <div
        style={{
          background: "var(--color-bg-surface)",
          border: "1px solid var(--color-border)",
          borderRadius: "var(--radius-lg)",
          overflow: "hidden",
          boxShadow: "var(--shadow-sm)",
          marginBottom: "1.5rem",
        }}
      >
        {FAQ_ITEMS.map((item, i) => {
          const isOpen = openIndexes.has(i);
          const isLast = i === FAQ_ITEMS.length - 1;
          const panelId = `faq-panel-${i}`;
          const headerId = `faq-header-${i}`;
          return (
            <div
              key={i}
              style={{
                borderBottom: isLast ? "none" : "1px solid var(--color-border)",
              }}
            >
              <button
                id={headerId}
                onClick={() => toggle(i)}
                aria-expanded={isOpen}
                aria-controls={panelId}
                style={{
                  width: "100%",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "1rem",
                  padding: "1.125rem 1.5rem",
                  background: isOpen ? "var(--color-bg-muted)" : "none",
                  border: "none",
                  cursor: "pointer",
                  textAlign: "left",
                  fontFamily: "var(--font-sans)",
                  fontWeight: 600,
                  color: "var(--color-text-primary)",
                  fontSize: "1rem",
                  lineHeight: 1.4,
                  minHeight: "56px",
                  transition: "background-color var(--duration-base) ease-out",
                }}
              >
                {item.question}
                <span style={{ color: "var(--color-primary)", flexShrink: 0 }}>
                  <ChevronDownIcon open={isOpen} />
                </span>
              </button>
              {isOpen && (
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={headerId}
                  style={{
                    padding: "0 1.5rem 1.5rem",
                    color: "var(--color-text-secondary)",
                    lineHeight: 1.75,
                    fontSize: "0.9375rem",
                    fontFamily: "var(--font-sans)",
                    borderTop: "1px solid var(--color-border)",
                    paddingTop: "1rem",
                  }}
                >
                  {item.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

// ─── Page component ───────────────────────────────────────────────────────────

/**
 * Public contact page for the shelter (`/contatti`).
 */
export default function ContactPage() {
  const [config, setConfig] = useState<SiteConfig | null>(null);

  usePageView("/contatti");

  useEffect(() => {
    getSiteConfig()
      .then((cfg) => setConfig(cfg))
      .catch(() => {});
  }, []);

  return (
    <main style={{ background: "var(--color-bg-base)", minHeight: "100vh" }}>
      {/* Header */}
      <div
        style={{
          background: "var(--color-primary)",
          padding: "3rem 1.5rem",
          position: "relative",
        }}
      >
        <div style={{ maxWidth: "720px", margin: "0 auto", textAlign: "center" }}>
          <h1
            style={{
              fontFamily: "var(--font-display)",
              color: "var(--color-text-on-primary)",
              fontWeight: 700,
              fontSize: "clamp(1.75rem, 1rem + 2.5vw, 2.5rem)",
              margin: 0,
            }}
          >
            Contattaci
          </h1>
          <p
            style={{
              color: "rgba(253, 247, 237, 0.85)",
              marginTop: "0.75rem",
              marginBottom: 0,
              fontSize: "1.0625rem",
              fontFamily: "var(--font-sans)",
            }}
          >
            Scrivici su WhatsApp per informazioni sulle adozioni
          </p>
        </div>
      </div>

      <div
        style={{
          maxWidth: "720px",
          margin: "0 auto",
          padding: "2.5rem 1.5rem",
        }}
      >
        <WhatsAppSection config={config} />
        <ShelterInfoSection />
        <SocialSection />
        <MapSection />
        <FaqAccordion />
      </div>
    </main>
  );
}
