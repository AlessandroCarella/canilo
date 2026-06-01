import type { Animal } from "../../../../shared/types";
import type { SiteConfig } from "../../../../lib/client/api";
import { SIZE_LABELS, SEX_LABELS } from "../../../../shared/constants";
import { formatAge } from "../../../../shared/format";
import { WhatsAppIcon } from "../../../components/icons";

export function WhatsAppCTA({
  animal, config, onContact, sticky,
}: {
  animal: Animal;
  config: SiteConfig | null;
  onContact: () => void;
  sticky: boolean;
}) {
  const animalUrl = `${window.location.origin}/adotta/${animal.id}`;
  const message = encodeURIComponent(
    `Ciao! Sono interessato/a ad adottare ${animal.name}.\n\n` +
    `Tipo: ${animal.animal === "gatto" ? "Gatto" : "Cane"} · Razza: ${animal.breed} · Età: ${formatAge(animal.ageYears, animal.ageMonths)} · Sesso: ${SEX_LABELS[animal.sex]} · Taglia: ${SIZE_LABELS[animal.size]}\n` +
    `Profilo: ${animalUrl}`
  );
  const waUrl = `https://wa.me/${config?.whatsappNumber ?? ""}?text=${message}`;

  const handleClick = () => {
    window.open(waUrl, "_blank", "noopener,noreferrer");
    onContact();
  };

  const inner = (
    <div>
      <button
        onClick={handleClick}
        style={{ background: "var(--color-whatsapp)", color: "var(--color-text-on-primary)", fontFamily: "var(--font-sans)", fontWeight: 700, fontSize: "1rem", padding: "0.9rem 2rem", borderRadius: "var(--radius-full)", width: "100%", cursor: "pointer", border: "none", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem", boxShadow: "var(--shadow-md)", transition: "all var(--duration-base) ease-out" }}
        className="whatsapp-btn"
      >
        <WhatsAppIcon size={20} />
        Chiedi di {animal.name} su WhatsApp
      </button>
      {animal.isContacted && (
        <p style={{ fontSize: "0.8rem", color: "var(--color-text-secondary)", textAlign: "center" as const, margin: "0.5rem 0 0", fontFamily: "var(--font-sans)" }}>
          Qualcuno ha già mostrato interesse per {animal.animal === "gatto" ? "questo gatto" : "questo cane"}
        </p>
      )}
    </div>
  );

  if (sticky) {
    return (
      <div style={{ position: "fixed" as const, bottom: 0, left: 0, right: 0, zIndex: 100, background: "var(--color-bg-surface)", borderTop: "1px solid var(--color-border)", padding: "1rem", boxShadow: "0 -4px 16px rgba(107,77,57,0.10)" }}>
        {inner}
      </div>
    );
  }

  return <div style={{ marginTop: "1.25rem" }}>{inner}</div>;
}
