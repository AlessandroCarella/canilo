import { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import "./AnimalDetailPage.css";
import type { Animal } from "../../../shared/types";
import { getAnimalById, getSiteConfig, recordContact, type SiteConfig } from "../../../lib/client/api";
import { usePageView } from "../../hooks/usePageView";
import { useIsWide } from "../../hooks/useIsWide";
import { PhotoGallery } from "./animal-detail/PhotoGallery";
import { InfoPanel } from "./animal-detail/InfoPanel";
import { WhatsAppCTA } from "./animal-detail/WhatsAppCTA";

export default function AnimalDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [animal, setAnimal] = useState<Animal | null>(null);
  const [config, setConfig] = useState<SiteConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const { isWide } = useIsWide();

  usePageView(id ? `/adotta/${id}` : "/adotta");

  useEffect(() => {
    Promise.all([getAnimalById(id!), getSiteConfig()])
      .then(([d, cfg]) => {
        if (!d) setNotFound(true);
        else setAnimal(d);
        setConfig(cfg);
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [id]);

  const handleContact = () => {
    if (id) recordContact(id).catch(() => {});
    setAnimal((prev) => (prev ? { ...prev, isContacted: true } : null));
  };

  const centeredStyle = { background: "var(--color-bg-base)", minHeight: "calc(100vh - 128px)", display: "flex", alignItems: "center", justifyContent: "center" };

  if (loading) return <main style={centeredStyle}><p style={{ color: "var(--color-text-secondary)", fontFamily: "var(--font-sans)" }}>Caricamento…</p></main>;

  if (notFound || !animal) {
    return (
      <main style={{ ...centeredStyle, flexDirection: "column" as const, gap: "1rem" }}>
        <h2 style={{ fontFamily: "var(--font-display)", color: "var(--color-text-primary)", fontWeight: 700, margin: 0 }}>Animale non trovato</h2>
        <Link to="/adotta" style={{ color: "var(--color-primary)", fontWeight: 600, textDecoration: "none", fontFamily: "var(--font-sans)" }}>← Torna agli animali</Link>
      </main>
    );
  }

  const descriptionSection = (
    <section style={{ background: "var(--color-bg-surface)", borderRadius: "var(--radius-lg)", padding: "1.75rem", boxShadow: "var(--shadow-sm)", border: "1px solid var(--color-border)", marginTop: "1.5rem" }}>
      <h2 style={{ fontFamily: "var(--font-display)", color: "var(--color-text-primary)", fontWeight: 600, fontSize: "1.125rem", margin: "0 0 0.875rem" }}>Descrizione</h2>
      <p style={{ color: "var(--color-text-secondary)", lineHeight: 1.75, margin: 0, fontFamily: "var(--font-sans)" }}>{animal.description}</p>
    </section>
  );

  return (
    <main style={{ background: "var(--color-bg-base)", minHeight: "calc(100vh - 128px)" }}>
      <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "1.5rem 1.5rem 0" }}>
        <Link to="/adotta" style={{ color: "var(--color-text-secondary)", fontSize: "0.9rem", textDecoration: "none", fontFamily: "var(--font-sans)", display: "inline-flex", alignItems: "center", gap: "0.35rem", transition: "color var(--duration-base) ease-out" }} className="back-link">
          ← Torna agli animali
        </Link>
      </div>
      <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "1rem 1.5rem", paddingBottom: isWide ? "3rem" : "6rem" }}>
        {isWide ? (
          <div style={{ display: "flex", gap: "2rem", alignItems: "flex-start" }}>
            <div style={{ flex: "0 0 55%" }}>
              <PhotoGallery animal={animal} isWide={isWide} />
              {descriptionSection}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <InfoPanel animal={animal} />
              <WhatsAppCTA animal={animal} config={config} onContact={handleContact} sticky={false} />
            </div>
          </div>
        ) : (
          <>
            <PhotoGallery animal={animal} isWide={isWide} />
            <div style={{ marginTop: "1rem" }}><InfoPanel animal={animal} /></div>
            {descriptionSection}
            <WhatsAppCTA animal={animal} config={config} onContact={handleContact} sticky={true} />
          </>
        )}
      </div>
    </main>
  );
}
