import "./ContactPage.css";
import { useSiteConfig } from "../../hooks/useSiteConfig";
import { usePageView } from "../../hooks/usePageView";
import { WhatsAppSection } from "./contact/WhatsAppSection";
import { ShelterInfoSection } from "./contact/ShelterInfoSection";
import { SocialSection } from "./contact/SocialSection";
import { MapSection } from "./contact/MapSection";
import { FaqAccordion } from "./contact/FaqAccordion";

/**
 * Public contact page for the shelter (`/contatti`).
 */
export default function ContactPage() {
  const config = useSiteConfig();
  usePageView("/contatti");

  return (
    <main style={{ background: "var(--color-bg-base)", minHeight: "100vh" }}>
      <div style={{ background: "var(--color-primary)", padding: "3rem 1.5rem", position: "relative" }}>
        <div style={{ maxWidth: "720px", margin: "0 auto", textAlign: "center" }}>
          <h1 style={{ fontFamily: "var(--font-display)", color: "var(--color-text-on-primary)", fontWeight: 700, fontSize: "clamp(1.75rem, 1rem + 2.5vw, 2.5rem)", margin: 0 }}>
            Contattaci
          </h1>
          <p style={{ color: "rgba(253,247,237,0.85)", marginTop: "0.75rem", marginBottom: 0, fontSize: "1.0625rem", fontFamily: "var(--font-sans)" }}>
            Scrivici su WhatsApp per informazioni sulle adozioni
          </p>
        </div>
      </div>
      <div style={{ maxWidth: "720px", margin: "0 auto", padding: "2.5rem 1.5rem" }}>
        <WhatsAppSection config={config} />
        <ShelterInfoSection />
        <SocialSection />
        <MapSection />
        <FaqAccordion />
      </div>
    </main>
  );
}
