import type { CSSProperties } from "react";
import type { SiteConfig } from "../../../../lib/client/api";
import { recordGeneralContact } from "../../../../lib/client/api";
import { buildWhatsAppUrl } from "../../../../shared/shelter";
import { WhatsAppIcon } from "../../../components/icons";

const cardStyle: CSSProperties = { background: "var(--color-bg-surface)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-lg)", padding: "2rem", marginBottom: "1.5rem", boxShadow: "var(--shadow-sm)" };

export function WhatsAppSection({ config }: { config: SiteConfig | null }) {
  const waUrl = buildWhatsAppUrl(config?.whatsappNumber, config?.whatsappDefaultMessage);
  return (
    <section style={{ ...cardStyle, textAlign: "center", padding: "2.5rem 2rem" }}>
      <a href={waUrl} target="_blank" rel="noopener noreferrer"
        style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", background: "var(--color-whatsapp)", color: "var(--color-text-on-primary)", fontFamily: "var(--font-sans)", fontWeight: 700, fontSize: "1.0625rem", padding: "0.9rem 2rem", borderRadius: "var(--radius-full)", textDecoration: "none", cursor: "pointer", border: "none", boxShadow: "0 4px 14px rgba(18,140,79,0.30)", transition: "all var(--duration-base) ease-out", minHeight: "48px" }}
        onClick={() => recordGeneralContact().catch(() => {})}
        className="contact-wa-btn"
      >
        <WhatsAppIcon />
        Scrivici su WhatsApp
      </a>
      <p style={{ color: "var(--color-text-secondary)", marginTop: "1rem", marginBottom: 0, fontSize: "0.875rem", fontFamily: "var(--font-sans)" }}>
        Rispondiamo durante gli orari di apertura
      </p>
    </section>
  );
}
