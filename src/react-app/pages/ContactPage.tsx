import { useState, useEffect } from "react";
import type { CSSProperties } from "react";
import type { SiteConfig } from "../../lib/api";
import { getSiteConfig, trackGeneralContact } from "../../lib/api";
import { usePageView } from "../hooks/usePageView";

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
  const waUrl = config
    ? `https://wa.me/${config.whatsappNumber}?text=${encodeURIComponent(config.whatsappDefaultMessage)}`
    : "#";

  const sectionStyle: CSSProperties = {
    background: "#fff",
    borderRadius: "12px",
    padding: "2.5rem 2rem",
    textAlign: "center",
    marginBottom: "1.5rem",
    boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
  };

  const buttonStyle: CSSProperties = {
    display: "inline-flex",
    alignItems: "center",
    gap: "0.5rem",
    background: "#25d366",
    color: "#fff",
    fontWeight: 700,
    fontSize: "1.125rem",
    padding: "1rem 2.25rem",
    borderRadius: "9999px",
    textDecoration: "none",
    cursor: "pointer",
    border: "none",
    boxShadow: "0 4px 14px rgba(37,211,102,0.35)",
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
        💬 Scrivici su WhatsApp
      </a>
      <p style={{ color: "#6b7280", marginTop: "1rem", marginBottom: 0, fontSize: "0.875rem" }}>
        Rispondiamo durante gli orari di apertura
      </p>
    </section>
  );
}

/**
 * Shelter address, opening hours, and email contact card.
 * Opening hours are hardcoded — customize the values below as needed.
 */
function ShelterInfoSection({ config }: { config: SiteConfig | null }) {
  const sectionStyle: CSSProperties = {
    background: "#fff",
    borderRadius: "12px",
    padding: "2rem",
    marginBottom: "1.5rem",
    boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
  };

  const labelStyle: CSSProperties = {
    fontWeight: 700,
    color: "#1e3a5f",
    marginBottom: "0.25rem",
    marginTop: 0,
    fontSize: "0.8rem",
    textTransform: "uppercase",
    letterSpacing: "0.06em",
  };

  const valueStyle: CSSProperties = {
    color: "#374151",
    margin: "0 0 1.5rem",
    lineHeight: 1.6,
  };

  return (
    <section style={sectionStyle}>
      <h2
        style={{
          color: "#1e3a5f",
          fontWeight: 800,
          fontSize: "1.25rem",
          marginTop: 0,
          marginBottom: "1.5rem",
        }}
      >
        Dove siamo
      </h2>

      <p style={labelStyle}>Nome</p>
      <p style={valueStyle}>{config?.shelterName ?? "—"}</p>

      <p style={labelStyle}>Indirizzo</p>
      <p style={valueStyle}>
        {config ? `${config.shelterAddress}, ${config.shelterCity}` : "—"}
      </p>

      <p style={labelStyle}>Orari di apertura</p>
      {/* TODO: personalizza gli orari di apertura */}
      <p style={{ ...valueStyle }}>
        Lunedì – Venerdì: 09:00 – 13:00, 15:00 – 18:00
        <br />
        Sabato: 09:00 – 13:00
        <br />
        Domenica: Chiuso
      </p>

      <p style={labelStyle}>Email</p>
      {/* TODO: inserisci l'indirizzo email del rifugio */}
      <p style={{ ...valueStyle, marginBottom: 0 }}>info@rifugio.it</p>
    </section>
  );
}

/**
 * Gray placeholder where the Google Maps iframe embed should be inserted.
 */
function MapSection() {
  const style: CSSProperties = {
    background: "#e5e7eb",
    borderRadius: "12px",
    minHeight: "300px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: "0.5rem",
    marginBottom: "1.5rem",
  };

  return (
    <div style={style}>
      {/* TODO: sostituisci questo blocco con l'iframe di Google Maps */}
      <span style={{ fontSize: "2rem" }}>🗺️</span>
      <p style={{ color: "#9ca3af", margin: 0, fontSize: "0.875rem" }}>
        Inserisci qui il codice di Google Maps
      </p>
    </div>
  );
}

/**
 * Accordion with 4 hardcoded Italian FAQ items about the adoption process.
 * Clicking an open item closes it; clicking a different item opens it.
 */
function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const containerStyle: CSSProperties = {
    background: "#fff",
    borderRadius: "12px",
    overflow: "hidden",
    boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
    marginBottom: "1.5rem",
  };

  return (
    <section>
      <h2
        style={{
          color: "#1e3a5f",
          fontWeight: 800,
          fontSize: "1.25rem",
          marginBottom: "1rem",
        }}
      >
        Domande frequenti
      </h2>
      <div style={containerStyle}>
        {FAQ_ITEMS.map((item, i) => {
          const isOpen = openIndex === i;
          const isLast = i === FAQ_ITEMS.length - 1;
          return (
            <div
              key={i}
              style={{ borderBottom: isLast ? "none" : "1px solid #f3f4f6" }}
            >
              <button
                onClick={() => setOpenIndex(isOpen ? null : i)}
                style={{
                  width: "100%",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "1rem 1.5rem",
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  textAlign: "left",
                  fontWeight: 600,
                  color: "#1e3a5f",
                  fontSize: "1rem",
                  lineHeight: 1.4,
                }}
              >
                {item.question}
                <span
                  style={{
                    flexShrink: 0,
                    marginLeft: "1rem",
                    fontSize: "0.7rem",
                    color: "#6b7280",
                  }}
                >
                  {isOpen ? "▲" : "▼"}
                </span>
              </button>
              {isOpen && (
                <div
                  style={{
                    padding: "0 1.5rem 1.25rem",
                    color: "#6b7280",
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
 * Tracks a page view on mount and loads shelter config for WhatsApp/address data.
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
    <main style={{ background: "#f5f0eb", minHeight: "100vh" }}>
      <div style={{ background: "#1e3a5f", padding: "3rem 1.5rem" }}>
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
              color: "#93c5fd",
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
        <ShelterInfoSection config={config} />
        <MapSection />
        <FaqAccordion />
      </div>
    </main>
  );
}
