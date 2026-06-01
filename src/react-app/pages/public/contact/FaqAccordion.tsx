import { useState } from "react";
import { ChevronDownIcon } from "../../../components/icons";

const FAQ_ITEMS = [
  { question: "Come funziona l'adozione?", answer: "Vieni a trovarci, conosci i cani, e se trovi quello giusto facciamo un breve colloquio. Poi firmi il contratto di adozione e paghi le spese di gestione. Il tuo nuovo amico è pronto a venire a casa con te!" },
  { question: "Posso venire a conoscere i cani prima di decidere?", answer: "Sì, sempre! Ti chiediamo solo di venire durante gli orari di apertura, possibilmente su appuntamento, così possiamo garantirti la massima attenzione e farti conoscere i cani con calma." },
  { question: "Quali documenti servono per adottare?", answer: "Documento di identità valido e prova di residenza. Se vivi in condominio, potrebbe essere necessario il consenso dell'amministratore o il regolamento che permette la presenza di animali." },
  { question: "Cosa succede dopo l'adozione?", answer: "Ti contatteremo per un follow-up a 1 settimana, 1 mese e 3 mesi dall'adozione. Siamo sempre disponibili per rispondere a domande e darti supporto nel percorso con il tuo nuovo compagno." },
];

export function FaqAccordion() {
  const [openIndexes, setOpenIndexes] = useState<Set<number>>(new Set());
  const toggle = (i: number) => {
    setOpenIndexes((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i); else next.add(i);
      return next;
    });
  };

  return (
    <section>
      <h2 style={{ fontFamily: "var(--font-display)", color: "var(--color-text-primary)", fontWeight: 700, fontSize: "1.25rem", marginBottom: "1rem" }}>
        Domande frequenti
      </h2>
      <div style={{ background: "var(--color-bg-surface)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-lg)", overflow: "hidden", boxShadow: "var(--shadow-sm)", marginBottom: "1.5rem" }}>
        {FAQ_ITEMS.map((item, i) => {
          const isOpen = openIndexes.has(i);
          const isLast = i === FAQ_ITEMS.length - 1;
          const panelId = `faq-panel-${i}`;
          const headerId = `faq-header-${i}`;
          return (
            <div key={i} style={{ borderBottom: isLast ? "none" : "1px solid var(--color-border)" }}>
              <button id={headerId} onClick={() => toggle(i)} aria-expanded={isOpen} aria-controls={panelId}
                style={{ width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "1rem", padding: "1.125rem 1.5rem", background: isOpen ? "var(--color-bg-muted)" : "none", border: "none", cursor: "pointer", textAlign: "left", fontFamily: "var(--font-sans)", fontWeight: 600, color: "var(--color-text-primary)", fontSize: "1rem", lineHeight: 1.4, minHeight: "56px", transition: "background-color var(--duration-base) ease-out" }}
              >
                {item.question}
                <span style={{ color: "var(--color-primary)", flexShrink: 0 }}><ChevronDownIcon open={isOpen} /></span>
              </button>
              {isOpen && (
                <div id={panelId} role="region" aria-labelledby={headerId}
                  style={{ padding: "0 1.5rem 1.5rem", color: "var(--color-text-secondary)", lineHeight: 1.75, fontSize: "0.9375rem", fontFamily: "var(--font-sans)", borderTop: "1px solid var(--color-border)", paddingTop: "1rem" }}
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
