import { Link } from "react-router-dom";
import type { Animal } from "../../../../shared/types";
import { SIZE_LABELS, SEX_LABELS } from "../../../../shared/constants";
import { formatAge } from "../../../../shared/format";
import { PawIcon, HeartIcon } from "../../../components/icons";
import { StatusBadge, AnimalTypeBadge } from "../../../components/ui";

export function AnimalCard({ animal }: { animal: Animal }) {
  return (
    <Link
      to={`/adotta/${animal.id}`}
      style={{
        display: "block",
        textDecoration: "none",
        color: "inherit",
        background: "var(--color-bg-surface)",
        borderRadius: "var(--radius-lg)",
        boxShadow: "var(--shadow-sm)",
        border: "1px solid var(--color-border)",
        overflow: "hidden",
        cursor: "pointer",
        transition: "all var(--duration-base) ease-out",
        position: "relative" as const,
      }}
      className="animal-card"
    >
      {animal.status !== "adottato" && (
        <StatusBadge
          status={animal.status}
          style={{ position: "absolute" as const, top: "0.75rem", right: "0.75rem", zIndex: 1, fontSize: "0.7rem", padding: "0.25rem 0.6rem" }}
        />
      )}

      {animal.primaryMediaKey ? (
        <img
          src={`/r2/${animal.primaryMediaKey}`}
          alt={animal.name}
          style={{ width: "100%", height: "200px", objectFit: "cover", display: "block", borderRadius: "var(--radius-lg) var(--radius-lg) 0 0" }}
        />
      ) : (
        <div style={{ height: "200px", background: "var(--color-bg-muted)", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "var(--radius-lg) var(--radius-lg) 0 0" }}>
          <PawIcon size={48} color="var(--color-primary)" />
        </div>
      )}

      <div style={{ padding: "1.25rem" }}>
        <div style={{ fontFamily: "var(--font-display)", fontWeight: 600, fontSize: "1.1rem", color: "var(--color-text-primary)", marginBottom: "0.25rem" }}>
          {animal.name}
        </div>
        <div style={{ fontSize: "0.875rem", color: "var(--color-text-secondary)", fontFamily: "var(--font-sans)" }}>
          {animal.breed} · {formatAge(animal.ageYears, animal.ageMonths)}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" as const, marginTop: "0.875rem" }}>
          <AnimalTypeBadge animal={animal.animal} />
          <span style={{ background: "var(--color-bg-muted)", color: "var(--color-text-secondary)", fontSize: "0.75rem", fontWeight: 600, padding: "0.2rem 0.65rem", borderRadius: "var(--radius-full)", fontFamily: "var(--font-sans)", letterSpacing: "0.01em" }}>
            {SIZE_LABELS[animal.size]}
          </span>
          <span title={SEX_LABELS[animal.sex]} style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--color-text-secondary)", fontFamily: "var(--font-sans)", background: "var(--color-bg-muted)", padding: "0.2rem 0.5rem", borderRadius: "var(--radius-full)" }}>
            {SEX_LABELS[animal.sex]}
          </span>
        </div>
        {animal.isContacted && (
          <div style={{ marginTop: "0.75rem", fontSize: "0.78rem", color: "var(--color-secondary-dark)", fontFamily: "var(--font-sans)", display: "flex", alignItems: "center", gap: "0.35rem" }}>
            <HeartIcon size={12} />
            Qualcuno è interessato
          </div>
        )}
      </div>
    </Link>
  );
}
