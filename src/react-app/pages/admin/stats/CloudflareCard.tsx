import type { CSSProperties } from "react";

export function CloudflareCard() {
  const cardStyle: CSSProperties = { background: "#fff", borderRadius: "12px", padding: "1.5rem", boxShadow: "0 1px 4px rgba(0,0,0,0.08)", marginBottom: "1.5rem" };
  const btnStyle: CSSProperties = { display: "inline-block", marginTop: "1rem", padding: "0.6rem 1.5rem", background: "var(--color-admin)", color: "#fff", fontWeight: 700, fontSize: "0.9rem", borderRadius: "9999px", textDecoration: "none", border: "none", cursor: "pointer" };
  return (
    <div style={cardStyle}>
      <h2 style={{ color: "var(--color-admin)", fontWeight: 800, fontSize: "1.1rem", marginTop: 0, marginBottom: "0.5rem" }}>Analytics avanzate</h2>
      <p style={{ color: "var(--color-text-muted)", margin: 0, fontSize: "0.9375rem", lineHeight: 1.6 }}>
        Per analytics avanzate (traffico, provenienza geografica, dispositivi), accedi alla dashboard Cloudflare. Nella sezione <strong>Analytics → Traffic</strong> trovi visitatori unici, paesi di origine e dispositivi utilizzati.
      </p>
      <a href="https://dash.cloudflare.com" target="_blank" rel="noopener noreferrer" style={btnStyle}>
        Apri Cloudflare Dashboard →
      </a>
    </div>
  );
}
