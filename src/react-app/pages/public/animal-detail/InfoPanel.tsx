import { Fragment } from "react";
import type { Animal } from "../../../../shared/types";
import { SIZE_LABELS, SEX_LABELS, AGE_CATEGORY_LABELS } from "../../../../shared/constants";
import { formatAge } from "../../../../shared/format";
import { CheckIcon, XIcon } from "../../../components/icons";
import { StatusBadge, AnimalTypeBadge } from "../../../components/ui";

function HealthBadge({ ok, label }: { ok: boolean; label: string }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: "0.375rem", fontSize: "0.875rem", color: ok ? "var(--color-success)" : "var(--color-text-muted)", fontFamily: "var(--font-sans)", fontWeight: 500 }}>
      {ok ? <CheckIcon /> : <XIcon color="#9C8C7E" />}
      {label}
    </span>
  );
}

export function InfoPanel({ animal }: { animal: Animal }) {
  const arrivalFormatted = new Date(animal.arrivalDate).toLocaleDateString("it-IT", { day: "numeric", month: "long", year: "numeric" });

  return (
    <div style={{ background: "var(--color-bg-surface)", borderRadius: "var(--radius-lg)", padding: "1.75rem", boxShadow: "var(--shadow-md)", border: "1px solid var(--color-border)" }}>
      <h1 style={{ fontFamily: "var(--font-display)", color: "var(--color-text-primary)", fontWeight: 700, fontSize: "1.875rem", margin: "0 0 0.875rem" }}>
        {animal.name}
      </h1>
      <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" as const, marginBottom: "0.875rem" }}>
        <StatusBadge status={animal.status} style={{ fontSize: "0.8rem", padding: "0.3rem 1rem" }} />
        <AnimalTypeBadge animal={animal.animal} style={{ fontSize: "0.8rem", padding: "0.3rem 1rem" }} />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: "0.5rem 1rem", margin: "1.25rem 0", alignItems: "baseline" }}>
        {([["RAZZA", animal.breed], ["ETÀ", formatAge(animal.ageYears, animal.ageMonths)], ["SESSO", `${SEX_LABELS[animal.sex]} ${animal.sex === "M" ? "♂" : "♀"}`], ["TAGLIA", SIZE_LABELS[animal.size]]] as [string, string][]).map(([label, value]) => (
          <Fragment key={label}>
            <span style={{ fontSize: "0.7rem", fontWeight: 700, color: "var(--color-text-muted)", textTransform: "uppercase" as const, letterSpacing: "0.06em", fontFamily: "var(--font-sans)" }}>{label}</span>
            <span style={{ fontSize: "0.95rem", color: "var(--color-text-primary)", fontFamily: "var(--font-sans)", fontWeight: 500 }}>{value}</span>
          </Fragment>
        ))}
      </div>
      <p style={{ fontSize: "0.875rem", color: "var(--color-text-secondary)", margin: "0.875rem 0", fontFamily: "var(--font-sans)" }}>
        In rifugio dal {arrivalFormatted}
      </p>
      <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" as const, margin: "0.875rem 0" }}>
        <HealthBadge ok={animal.isVaccinated} label="Vaccinato" />
        <HealthBadge ok={animal.isSterilized} label="Sterilizzato" />
        <HealthBadge ok={animal.isMicrochipped} label="Microchippato" />
      </div>
      <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" as const, marginTop: "0.875rem" }}>
        <span style={{ background: "var(--color-bg-muted)", color: "var(--color-text-secondary)", borderRadius: "var(--radius-full)", padding: "0.25rem 0.75rem", fontSize: "0.8rem", fontWeight: 500, fontFamily: "var(--font-sans)", letterSpacing: "0.01em", textTransform: "capitalize" as const }}>
          {AGE_CATEGORY_LABELS[animal.ageCategory]}
        </span>
        {animal.personalityTags.map((tag) => (
          <span key={tag} style={{ background: "var(--color-bg-muted)", color: "var(--color-text-secondary)", borderRadius: "var(--radius-full)", padding: "0.25rem 0.75rem", fontSize: "0.8rem", fontWeight: 500, fontFamily: "var(--font-sans)", letterSpacing: "0.01em", textTransform: "capitalize" as const }}>
            {tag}
          </span>
        ))}
      </div>
    </div>
  );
}
