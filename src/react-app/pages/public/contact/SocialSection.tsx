import type { CSSProperties } from "react";
import { SHELTER_LINKS } from "../../../../shared/shelter";
import { InstagramIcon, FacebookIcon } from "../../../components/icons";

const cardStyle: CSSProperties = { background: "var(--color-bg-surface)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-lg)", padding: "2rem", marginBottom: "1.5rem", boxShadow: "var(--shadow-sm)" };

export function SocialSection() {
  const linkStyle: CSSProperties = { display: "inline-flex", alignItems: "center", gap: "0.6rem", padding: "0.6rem 1.25rem", borderRadius: "var(--radius-full)", background: "var(--color-bg-muted)", color: "var(--color-text-secondary)", fontFamily: "var(--font-sans)", fontWeight: 600, fontSize: "0.95rem", textDecoration: "none", border: "1px solid var(--color-border)", transition: "all var(--duration-base) ease-out", minHeight: "44px", cursor: "pointer" };
  return (
    <section style={cardStyle}>
      <h2 style={{ fontFamily: "var(--font-display)", color: "var(--color-text-primary)", fontWeight: 700, fontSize: "1.25rem", marginTop: 0, marginBottom: "1.25rem" }}>
        Seguici sui social
      </h2>
      <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
        <a href={SHELTER_LINKS.instagramUrl} target="_blank" rel="noopener noreferrer" style={linkStyle} className="contact-social-link"><InstagramIcon size={22} />Instagram</a>
        <a href={SHELTER_LINKS.facebookUrl} target="_blank" rel="noopener noreferrer" style={linkStyle} className="contact-social-link"><FacebookIcon size={22} />Facebook</a>
      </div>
    </section>
  );
}
