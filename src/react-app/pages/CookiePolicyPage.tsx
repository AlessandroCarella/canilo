const LAST_UPDATED = "22 maggio 2026";

const sectionStyle: React.CSSProperties = {
  background: "#fff",
  borderRadius: "0.75rem",
  padding: "1.5rem",
  boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
  marginBottom: "1.5rem",
};

const h2Style: React.CSSProperties = {
  color: "#1e3a5f",
  fontWeight: 700,
  fontSize: "1.05rem",
  margin: "0 0 0.75rem",
};

const pStyle: React.CSSProperties = {
  color: "#374151",
  lineHeight: 1.7,
  margin: "0 0 0.75rem",
  fontSize: "0.95rem",
};

const tdStyle: React.CSSProperties = {
  padding: "0.6rem 0.75rem",
  borderBottom: "1px solid #e5e7eb",
  fontSize: "0.9rem",
  color: "#374151",
  verticalAlign: "top",
};

const thStyle: React.CSSProperties = {
  padding: "0.6rem 0.75rem",
  textAlign: "left" as const,
  fontWeight: 600,
  color: "#1e3a5f",
  fontSize: "0.85rem",
  background: "#f9fafb",
  borderBottom: "2px solid #e5e7eb",
};

/**
 * Italian cookie policy page (`/cookie`).
 * Explains the technical-only cookies used by the site, confirms the absence
 * of third-party tracking cookies, and links to browser help pages for
 * disabling cookies in Chrome, Firefox, Safari, and Edge.
 */
export default function CookiePolicyPage() {
  return (
    <main style={{ background: "#f5f0eb", minHeight: "100vh", padding: "2rem 1rem" }}>
      <div style={{ maxWidth: "800px", margin: "0 auto" }}>
        <h1 style={{ color: "#1e3a5f", fontWeight: 800, fontSize: "2rem", margin: "0 0 0.5rem" }}>
          Cookie Policy
        </h1>
        <p style={{ color: "#6b7280", fontSize: "0.875rem", margin: "0 0 2rem" }}>
          Ultimo aggiornamento: {LAST_UPDATED}
        </p>

        <div style={sectionStyle}>
          <h2 style={h2Style}>1. Cosa sono i cookie?</h2>
          <p style={pStyle}>
            I cookie sono piccoli file di testo che i siti web memorizzano sul tuo dispositivo
            (computer, smartphone, tablet) quando li visiti. Permettono al sito di ricordare le
            tue preferenze o di mantenere attiva la tua sessione di navigazione.
          </p>
        </div>

        <div style={sectionStyle}>
          <h2 style={h2Style}>2. Cookie utilizzati da questo sito</h2>
          <p style={pStyle}>
            Questo sito utilizza esclusivamente cookie tecnici, necessari al corretto funzionamento
            delle funzionalità di base. Non utilizziamo cookie di profilazione o di tracciamento.
          </p>
          <div style={{ overflowX: "auto" as const }}>
            <table style={{ width: "100%", borderCollapse: "collapse" as const }}>
              <thead>
                <tr>
                  <th style={thStyle}>Nome</th>
                  <th style={thStyle}>Tipo</th>
                  <th style={thStyle}>Durata</th>
                  <th style={thStyle}>Finalità</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style={tdStyle}><code>cookie_consent</code></td>
                  <td style={tdStyle}>Tecnico (localStorage)</td>
                  <td style={tdStyle}>Permanente (fino a cancellazione)</td>
                  <td style={tdStyle}>
                    Memorizza la scelta dell'utente riguardo al consenso ai cookie, in modo da
                    non mostrare il banner a ogni visita successiva.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p style={{ ...pStyle, marginTop: "0.75rem", color: "#6b7280", fontSize: "0.85rem" }}>
            Nota: <code>cookie_consent</code> è memorizzato nel localStorage del browser,
            non in un cookie HTTP tradizionale. Non viene trasmesso al server con ogni richiesta.
          </p>
        </div>

        <div style={sectionStyle}>
          <h2 style={h2Style}>3. Cookie di terze parti</h2>
          <p style={pStyle}>
            Questo sito <strong>non installa cookie di terze parti</strong>. Non utilizziamo
            strumenti di analisi come Google Analytics, pixel di tracciamento pubblicitario,
            social plugin o qualsiasi altro script di terze parti che installi cookie sul tuo
            dispositivo.
          </p>
        </div>

        <div style={sectionStyle}>
          <h2 style={h2Style}>4. Come disabilitare i cookie</h2>
          <p style={pStyle}>
            Puoi configurare il tuo browser per rifiutare i cookie o per ricevere una notifica
            ogni volta che un sito tenta di impostarne uno. Tieni presente che la disabilitazione
            dei cookie tecnici potrebbe compromettere il corretto funzionamento di alcune
            funzionalità del sito (ad esempio, il banner di consenso potrebbe riapparire ad ogni
            visita).
          </p>
          <p style={pStyle}>Istruzioni per i principali browser:</p>
          <ul style={{ paddingLeft: "1.25rem", margin: "0 0 0.75rem" }}>
            <li style={{ color: "#374151", lineHeight: 1.7, fontSize: "0.95rem", marginBottom: "0.5rem" }}>
              <strong>Google Chrome:</strong>{" "}
              <a
                href="https://support.google.com/chrome/answer/95647"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: "#1e3a5f" }}
              >
                Gestione cookie in Chrome
              </a>
            </li>
            <li style={{ color: "#374151", lineHeight: 1.7, fontSize: "0.95rem", marginBottom: "0.5rem" }}>
              <strong>Mozilla Firefox:</strong>{" "}
              <a
                href="https://support.mozilla.org/it/kb/protezione-antitracciamento-avanzata-firefox"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: "#1e3a5f" }}
              >
                Gestione cookie in Firefox
              </a>
            </li>
            <li style={{ color: "#374151", lineHeight: 1.7, fontSize: "0.95rem", marginBottom: "0.5rem" }}>
              <strong>Apple Safari:</strong>{" "}
              <a
                href="https://support.apple.com/it-it/guide/safari/sfri11471/mac"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: "#1e3a5f" }}
              >
                Gestione cookie in Safari
              </a>
            </li>
            <li style={{ color: "#374151", lineHeight: 1.7, fontSize: "0.95rem", marginBottom: "0.5rem" }}>
              <strong>Microsoft Edge:</strong>{" "}
              <a
                href="https://support.microsoft.com/it-it/microsoft-edge/eliminare-i-cookie-in-microsoft-edge-63947406-40ac-c3b8-57b9-2a946a29ae09"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: "#1e3a5f" }}
              >
                Gestione cookie in Edge
              </a>
            </li>
          </ul>
        </div>

        <div style={sectionStyle}>
          <h2 style={h2Style}>5. Modifiche a questa Cookie Policy</h2>
          <p style={pStyle}>
            Questa Cookie Policy può essere aggiornata periodicamente per riflettere eventuali
            modifiche tecniche o normative. La data dell'ultimo aggiornamento è indicata in cima
            alla pagina. Ti invitiamo a consultarla periodicamente.
          </p>
        </div>

        <p style={{ color: "#9ca3af", fontSize: "0.8rem", textAlign: "center" as const }}>
          Per ulteriori informazioni sul trattamento dei tuoi dati personali, consulta la nostra{" "}
          <a href="/privacy" style={{ color: "#6b7280" }}>Privacy Policy</a>.
        </p>
      </div>
    </main>
  );
}
