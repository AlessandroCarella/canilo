import { useState, useEffect } from "react";
import type { CSSProperties } from "react";
import type { SiteConfig } from "../../lib/api";
import { getSiteConfig, trackGeneralContact } from "../../lib/api";
import { usePageView } from "../hooks/usePageView";
import { SHELTER_INFO, SHELTER_LINKS, buildWhatsAppUrl } from "../../lib/shelter";

// ─── Icons ────────────────────────────────────────────────────────────────────

function WhatsAppIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.94 9.94 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.85 9.85 0 0 0 12.04 2zm5.79 14.18c-.25.69-1.45 1.32-1.99 1.4-.51.07-1.15.1-1.86-.12-.43-.13-.98-.31-1.68-.62-2.97-1.29-4.91-4.28-5.06-4.48-.15-.2-1.21-1.61-1.21-3.07s.77-2.17 1.04-2.47c.27-.3.59-.37.78-.37s.39 0 .56.01c.18 0 .42-.07.66.5.25.59.85 2.04.93 2.19.07.15.13.32.02.52-.1.2-.15.32-.3.5-.15.18-.32.4-.45.54-.15.15-.31.31-.13.61.17.3.78 1.29 1.67 2.08 1.15 1.02 2.12 1.34 2.42 1.49.3.15.48.13.66-.08.18-.2.76-.89.96-1.19.2-.3.4-.25.66-.15.27.1 1.71.81 2.01.95.3.15.49.22.56.35.07.13.07.74-.18 1.43z"/>
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

function ChevronDownIcon({ open }: { open: boolean }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{
        transform: open ? "rotate(180deg)" : "rotate(0deg)",
        transition: "transform var(--duration-base) var(--ease)",
        flexShrink: 0,
      }}
    >
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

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

// ─── Sub-components ───────────────────────────────────────────────────────────

/**
 * Prominent WhatsApp call-to-action block. On click, fires a general contact
 * tracking event and opens the WhatsApp deep-link in a new tab.
 */
function WhatsAppSection({ config }: { config: SiteConfig | null }) {
  const waUrl = buildWhatsAppUrl(config?.whatsappNumber, config?.whatsappDefaultMessage);

  const sectionStyle: CSSProperties = {
    background: "var(--color-surface)",
    border: "1px solid var(--color-border)",
    borderRadius: "var(--radius-lg)",
    padding: "2.5rem 2rem",
    textAlign: "center",
    marginBottom: "1.5rem",
    boxShadow: "var(--shadow-sm)",
  };

  const buttonStyle: CSSProperties = {
    display: "inline-flex",
    alignItems: "center",
    gap: "0.5rem",
    background: "var(--color-whatsapp)",
    color: "#fff",
    fontWeight: 700,
    fontSize: "1.0625rem",
    padding: "0.875rem 2rem",
    borderRadius: "var(--radius-full)",
    textDecoration: "none",
    cursor: "pointer",
    border: "none",
    boxShadow: "0 4px 14px rgba(18, 140, 79, 0.30)",
    transition:
      "background-color var(--duration-base) var(--ease), transform var(--duration-fast) var(--ease)",
    minHeight: "48px",
  };

  return (
    <section style={sectionStyle}>
      <a
        href={waUrl}
        target="_blank"
        rel="noopener noreferrer"
        style={buttonStyle}
        onClick={() => trackGeneralContact().catch(() => {})}
      >
        <WhatsAppIcon />
        Scrivici su WhatsApp
      </a>
      <p
        style={{
          color: "var(--color-text-muted)",
          marginTop: "1rem",
          marginBottom: 0,
          fontSize: "0.875rem",
        }}
      >
        Rispondiamo durante gli orari di apertura
      </p>
    </section>
  );
}

/**
 * Shelter address and opening hours card. Address text is linked to Google Maps.
 */
function ShelterInfoSection() {
  const sectionStyle: CSSProperties = {
    background: "var(--color-surface)",
    border: "1px solid var(--color-border)",
    borderRadius: "var(--radius-lg)",
    padding: "2rem",
    marginBottom: "1.5rem",
    boxShadow: "var(--shadow-sm)",
  };

  const labelStyle: CSSProperties = {
    fontWeight: 700,
    color: "var(--color-anchor-700)",
    marginBottom: "0.25rem",
    marginTop: 0,
    fontSize: "0.75rem",
    textTransform: "uppercase",
    letterSpacing: "0.06em",
  };

  const valueStyle: CSSProperties = {
    color: "var(--color-text)",
    margin: "0 0 1.5rem",
    lineHeight: 1.6,
  };

  const mapsLinkStyle: CSSProperties = {
    color: "var(--color-anchor-700)",
    textDecoration: "underline",
    textUnderlineOffset: "3px",
    transition: "color var(--duration-base) var(--ease)",
  };

  return (
    <section style={sectionStyle}>
      <h2
        style={{
          color: "var(--color-anchor-800)",
          fontWeight: 800,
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
          style={mapsLinkStyle}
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
  const sectionStyle: CSSProperties = {
    background: "var(--color-surface)",
    border: "1px solid var(--color-border)",
    borderRadius: "var(--radius-lg)",
    padding: "2rem",
    marginBottom: "1.5rem",
    boxShadow: "var(--shadow-sm)",
  };

  const linkStyle: CSSProperties = {
    display: "inline-flex",
    alignItems: "center",
    gap: "0.6rem",
    padding: "0.6rem 1.1rem",
    borderRadius: "var(--radius-full)",
    background: "var(--color-surface-2)",
    color: "var(--color-anchor-700)",
    fontWeight: 600,
    fontSize: "0.95rem",
    textDecoration: "none",
    border: "1px solid var(--color-border)",
    transition:
      "background-color var(--duration-base) var(--ease), color var(--duration-base) var(--ease), border-color var(--duration-base) var(--ease)",
    minHeight: "44px",
  };

  return (
    <section style={sectionStyle}>
      <h2
        style={{
          color: "var(--color-anchor-800)",
          fontWeight: 800,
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
        >
          <InstagramIcon />
          Instagram
        </a>
        <a
          href={SHELTER_LINKS.facebookUrl}
          target="_blank"
          rel="noopener noreferrer"
          style={linkStyle}
        >
          <FacebookIcon />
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
  const style: CSSProperties = {
    background: "var(--color-surface)",
    border: "1px solid var(--color-border)",
    borderRadius: "var(--radius-lg)",
    overflow: "hidden",
    minHeight: "300px",
    marginBottom: "1.5rem",
    boxShadow: "var(--shadow-sm)",
  };

  return (
    <div style={style}>
      <iframe
        title={`Mappa: ${SHELTER_INFO.name}`}
        src="https://www.google.com/maps?q=Canile+Sanitario+BARI,+Via+dei+Fiordalisi+24,+Bari&output=embed"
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
 * Accordion with hardcoded Italian FAQ items about the adoption process.
 * Multiple items can be open simultaneously — each item toggles independently.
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

  const containerStyle: CSSProperties = {
    background: "var(--color-surface)",
    border: "1px solid var(--color-border)",
    borderRadius: "var(--radius-lg)",
    overflow: "hidden",
    boxShadow: "var(--shadow-sm)",
    marginBottom: "1.5rem",
  };

  return (
    <section>
      <h2
        style={{
          color: "var(--color-anchor-800)",
          fontWeight: 800,
          fontSize: "1.25rem",
          marginBottom: "1rem",
        }}
      >
        Domande frequenti
      </h2>
      <div style={containerStyle}>
        {FAQ_ITEMS.map((item, i) => {
          const isOpen = openIndexes.has(i);
          const isLast = i === FAQ_ITEMS.length - 1;
          const panelId = `faq-panel-${i}`;
          const headerId = `faq-header-${i}`;
          return (
            <div
              key={i}
              style={{ borderBottom: isLast ? "none" : "1px solid var(--color-border)" }}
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
                  padding: "1rem 1.5rem",
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  textAlign: "left",
                  fontWeight: 600,
                  color: "var(--color-anchor-800)",
                  fontSize: "1rem",
                  lineHeight: 1.4,
                  minHeight: "56px",
                }}
              >
                {item.question}
                <span style={{ color: "var(--color-text-muted)" }}>
                  <ChevronDownIcon open={isOpen} />
                </span>
              </button>
              {isOpen && (
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={headerId}
                  style={{
                    padding: "0 1.5rem 1.25rem",
                    color: "var(--color-text-muted)",
                    lineHeight: 1.65,
                    fontSize: "0.9375rem",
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
 * Tracks a page view on mount and loads shelter config for WhatsApp data.
 * Shelter name/address are static (from `shelter.ts`); WhatsApp values come
 * from the runtime API config.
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
    <main style={{ background: "var(--color-surface-2)", minHeight: "100vh" }}>
      <div style={{ background: "var(--color-anchor-700)", padding: "3rem 1.5rem" }}>
        <div style={{ maxWidth: "720px", margin: "0 auto", textAlign: "center" }}>
          <h1
            style={{
              color: "#fff",
              fontWeight: 800,
              fontSize: "2rem",
              margin: 0,
            }}
          >
            Contattaci
          </h1>
          <p
            style={{
              color: "var(--color-anchor-100)",
              marginTop: "0.75rem",
              marginBottom: 0,
              fontSize: "1.0625rem",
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
