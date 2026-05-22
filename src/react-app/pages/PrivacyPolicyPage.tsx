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

const liStyle: React.CSSProperties = {
  color: "#374151",
  lineHeight: 1.7,
  fontSize: "0.95rem",
  marginBottom: "0.35rem",
};

/**
 * GDPR-compliant Italian privacy policy page (`/privacy`).
 * Covers data controller, data collected, purposes, legal basis, retention,
 * user rights, and cookie usage.
 */
export default function PrivacyPolicyPage() {
  return (
    <main style={{ background: "#f5f0eb", minHeight: "100vh", padding: "2rem 1rem" }}>
      <div style={{ maxWidth: "800px", margin: "0 auto" }}>
        <h1 style={{ color: "#1e3a5f", fontWeight: 800, fontSize: "2rem", margin: "0 0 0.5rem" }}>
          Privacy Policy
        </h1>
        <p style={{ color: "#6b7280", fontSize: "0.875rem", margin: "0 0 2rem" }}>
          Ultimo aggiornamento: {LAST_UPDATED}
        </p>

        <div style={sectionStyle}>
          <h2 style={h2Style}>1. Titolare del trattamento</h2>
          <p style={pStyle}>
            Il titolare del trattamento dei dati personali è il rifugio il cui nome e indirizzo sono
            riportati nel piè di pagina di questo sito web (di seguito "il Rifugio").
          </p>
          <p style={pStyle}>
            Per esercitare i tuoi diritti o per qualsiasi domanda relativa al trattamento dei tuoi
            dati personali, puoi contattarci tramite WhatsApp dalla{" "}
            <a href="/contatti" style={{ color: "#1e3a5f", fontWeight: 600 }}>pagina contatti</a>{" "}
            del nostro sito.
          </p>
        </div>

        <div style={sectionStyle}>
          <h2 style={h2Style}>2. Dati raccolti</h2>
          <p style={pStyle}>
            Questo sito raccoglie esclusivamente dati anonimi di navigazione, senza alcuna
            identificazione personale dell'utente:
          </p>
          <ul style={{ paddingLeft: "1.25rem", margin: "0 0 0.75rem" }}>
            <li style={liStyle}>
              <strong>Dati di navigazione:</strong> le pagine visitate e la data della visita,
              registrate in forma aggregata e anonima.
            </li>
            <li style={liStyle}>
              <strong>Interazioni volontarie:</strong> se clicchi sul pulsante WhatsApp, registriamo
              un conteggio anonimo dell'evento (senza salvare il tuo numero di telefono o identità).
            </li>
          </ul>
          <p style={pStyle}>
            Non raccogliamo nomi, indirizzi email, numeri di telefono, indirizzi IP o qualsiasi
            altro dato personale identificabile in modo diretto o indiretto.
          </p>
        </div>

        <div style={sectionStyle}>
          <h2 style={h2Style}>3. Finalità del trattamento</h2>
          <p style={pStyle}>I dati di navigazione vengono raccolti esclusivamente per:</p>
          <ul style={{ paddingLeft: "1.25rem", margin: "0 0 0.75rem" }}>
            <li style={liStyle}>Comprendere quali pagine e profili di cani sono più visitati.</li>
            <li style={liStyle}>Migliorare l'esperienza di navigazione e l'efficacia del sito.</li>
            <li style={liStyle}>
              Produrre statistiche aggregate sull'andamento delle adozioni (es. cani più contattati).
            </li>
          </ul>
          <p style={pStyle}>Non vengono utilizzati per finalità di marketing, profilazione o cessione a terzi.</p>
        </div>

        <div style={sectionStyle}>
          <h2 style={h2Style}>4. Base giuridica del trattamento</h2>
          <p style={pStyle}>
            La base giuridica per il trattamento dei dati anonimi di navigazione è il{" "}
            <strong>legittimo interesse</strong> del titolare (art. 6, par. 1, lett. f del GDPR),
            consistente nel miglioramento del servizio offerto agli utenti e nella verifica
            dell'efficacia delle adozioni.
          </p>
          <p style={pStyle}>
            Poiché i dati raccolti sono completamente anonimi e non permettono l'identificazione
            degli utenti, non è richiesto il consenso ai sensi dell'art. 7 del GDPR. Il banner
            di consenso ai cookie è mostrato per trasparenza informativa.
          </p>
        </div>

        <div style={sectionStyle}>
          <h2 style={h2Style}>5. Conservazione dei dati</h2>
          <p style={pStyle}>
            I contatori anonimi di visualizzazione vengono conservati per un periodo massimo di{" "}
            <strong>12 mesi</strong>, trascorsi i quali vengono eliminati automaticamente.
          </p>
        </div>

        <div style={sectionStyle}>
          <h2 style={h2Style}>6. Trasferimento a terzi</h2>
          <p style={pStyle}>
            I dati non vengono ceduti, venduti o comunicati a terzi. Il sito è ospitato su
            infrastruttura Cloudflare (USA). Il trasferimento è coperto dalle garanzie previste
            dal GDPR tramite le Standard Contractual Clauses adottate da Cloudflare.
          </p>
        </div>

        <div style={sectionStyle}>
          <h2 style={h2Style}>7. Cookie e tecnologie di tracciamento</h2>
          <p style={pStyle}>
            Questo sito utilizza esclusivamente <strong>cookie tecnici</strong> necessari al
            funzionamento. Non utilizziamo cookie di profilazione, cookie di terze parti a scopo
            pubblicitario, né strumenti di analisi come Google Analytics.
          </p>
          <p style={pStyle}>
            Per maggiori informazioni consulta la nostra{" "}
            <a href="/cookie" style={{ color: "#1e3a5f", fontWeight: 600 }}>Cookie Policy</a>.
          </p>
        </div>

        <div style={sectionStyle}>
          <h2 style={h2Style}>8. Diritti degli utenti</h2>
          <p style={pStyle}>
            In conformità al Regolamento UE 2016/679 (GDPR), hai il diritto di:
          </p>
          <ul style={{ paddingLeft: "1.25rem", margin: "0 0 0.75rem" }}>
            <li style={liStyle}><strong>Accesso</strong> — ottenere conferma che siano o meno trattati dati che ti riguardano.</li>
            <li style={liStyle}><strong>Rettifica</strong> — correggere dati inesatti o incompleti.</li>
            <li style={liStyle}><strong>Cancellazione</strong> — ottenere la cancellazione dei tuoi dati ("diritto all'oblio").</li>
            <li style={liStyle}><strong>Limitazione</strong> — richiedere la limitazione del trattamento.</li>
            <li style={liStyle}><strong>Portabilità</strong> — ricevere i tuoi dati in formato strutturato e leggibile.</li>
            <li style={liStyle}><strong>Opposizione</strong> — opporsi al trattamento basato sul legittimo interesse.</li>
            <li style={liStyle}>
              <strong>Reclamo</strong> — presentare reclamo al Garante per la protezione dei dati
              personali (www.garanteprivacy.it).
            </li>
          </ul>
          <p style={pStyle}>
            Dato che i dati raccolti sono completamente anonimi, non è possibile associarli a una
            specifica persona fisica. Tuttavia, per qualsiasi richiesta puoi contattarci tramite
            WhatsApp dalla{" "}
            <a href="/contatti" style={{ color: "#1e3a5f", fontWeight: 600 }}>pagina contatti</a>{" "}
            del nostro sito.
          </p>
        </div>

        <p style={{ color: "#9ca3af", fontSize: "0.8rem", textAlign: "center" as const }}>
          Questa informativa è redatta in conformità al Regolamento UE 2016/679 (GDPR) e al
          D.Lgs. 196/2003 come modificato dal D.Lgs. 101/2018.
        </p>
      </div>
    </main>
  );
}
