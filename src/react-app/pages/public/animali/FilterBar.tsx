import type { Animal } from "../../../../shared/types";
import { AGE_CATEGORY_LABELS } from "../../../../shared/constants";

const labelStyle: React.CSSProperties = {
  fontSize: "0.8rem",
  fontWeight: 600,
  color: "var(--color-text-secondary)",
  fontFamily: "var(--font-sans)",
  textTransform: "uppercase",
  letterSpacing: "0.05em",
  margin: "0 0 0.5rem",
};

function pillStyle(active: boolean): React.CSSProperties {
  return {
    borderRadius: "var(--radius-full)",
    padding: "0.3rem 0.85rem",
    fontSize: "0.85rem",
    fontWeight: 600,
    cursor: "pointer",
    border: active ? "1px solid var(--color-primary)" : "1px solid var(--color-border-strong)",
    background: active ? "var(--color-primary)" : "var(--color-bg-surface)",
    color: active ? "var(--color-text-on-primary)" : "var(--color-text-secondary)",
    fontFamily: "var(--font-sans)",
    transition: "all var(--duration-base) ease-out",
    letterSpacing: "0.01em",
  };
}

const animalTypeOptions: Array<["" | "cane" | "gatto", string]> = [
  ["", "Tutti"], ["cane", "Cani"], ["gatto", "Gatti"],
];

const sizeOptions: Array<["" | Animal["size"], string]> = [
  ["", "Tutti"], ["piccolo", "Piccolo"], ["medio", "Medio"], ["grande", "Grande"],
];

const sexOptions: Array<["" | Animal["sex"], string]> = [
  ["", "Tutti"], ["M", "Maschio"], ["F", "Femmina"],
];

const ageCategoryOptions: Array<["" | Animal["ageCategory"], string]> = [
  ["", "Tutti"],
  ["cucciolo", AGE_CATEGORY_LABELS.cucciolo],
  ["adulto", AGE_CATEGORY_LABELS.adulto],
  ["anziano", AGE_CATEGORY_LABELS.anziano],
];

export interface FilterBarProps {
  animalTypeFilter: "" | "cane" | "gatto";
  setAnimalTypeFilter: (v: "" | "cane" | "gatto") => void;
  sizeFilter: "" | Animal["size"];
  setSizeFilter: (v: "" | Animal["size"]) => void;
  sexFilter: "" | Animal["sex"];
  setSexFilter: (v: "" | Animal["sex"]) => void;
  ageCategoryFilter: "" | Animal["ageCategory"];
  setAgeCategoryFilter: (v: "" | Animal["ageCategory"]) => void;
  query: string;
  setQuery: (v: string) => void;
  isWide: boolean;
  filtersOpen: boolean;
  onToggleFilters: () => void;
}

function FilterGroups({
  animalTypeFilter, setAnimalTypeFilter,
  sizeFilter, setSizeFilter,
  sexFilter, setSexFilter,
  ageCategoryFilter, setAgeCategoryFilter,
  query, setQuery,
}: Omit<FilterBarProps, "isWide" | "filtersOpen" | "onToggleFilters">) {
  return (
    <>
      <div>
        <p style={labelStyle}>Animale</p>
        <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
          {animalTypeOptions.map(([val, label]) => (
            <button key={val} style={pillStyle(animalTypeFilter === val)} onClick={() => setAnimalTypeFilter(val)}>{label}</button>
          ))}
        </div>
      </div>
      <div>
        <p style={labelStyle}>Taglia</p>
        <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
          {sizeOptions.map(([val, label]) => (
            <button key={val} style={pillStyle(sizeFilter === val)} onClick={() => setSizeFilter(val)}>{label}</button>
          ))}
        </div>
      </div>
      <div>
        <p style={labelStyle}>Sesso</p>
        <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
          {sexOptions.map(([val, label]) => (
            <button key={val} style={pillStyle(sexFilter === val)} onClick={() => setSexFilter(val)}>{label}</button>
          ))}
        </div>
      </div>
      <div>
        <p style={labelStyle}>Età</p>
        <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
          {ageCategoryOptions.map(([val, label]) => (
            <button key={val} style={pillStyle(ageCategoryFilter === val)} onClick={() => setAgeCategoryFilter(val)}>{label}</button>
          ))}
        </div>
      </div>
      <div>
        <p style={labelStyle}>Cerca</p>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cerca per nome o razza…"
          style={{
            width: "100%", padding: "0.5rem 0.85rem", borderRadius: "var(--radius-md)",
            border: "1px solid var(--color-border-strong)", fontSize: "0.9rem",
            background: "var(--color-bg-surface)", color: "var(--color-text-primary)",
            fontFamily: "var(--font-sans)", boxSizing: "border-box" as const, outline: "none",
            transition: "border-color var(--duration-base) ease-out",
          }}
          onFocus={(e) => (e.currentTarget.style.borderColor = "var(--color-border-focus)")}
          onBlur={(e) => (e.currentTarget.style.borderColor = "var(--color-border-strong)")}
        />
      </div>
    </>
  );
}

export function FilterBar(props: FilterBarProps) {
  const { isWide, filtersOpen, onToggleFilters, ...groupProps } = props;

  if (isWide) {
    return (
      <div style={{ background: "var(--color-bg-surface)", borderRadius: "var(--radius-lg)", padding: "1.5rem", boxShadow: "var(--shadow-sm)", border: "1px solid var(--color-border)", display: "flex", flexDirection: "column", gap: "1.5rem", minWidth: 0 }}>
        <FilterGroups {...groupProps} />
      </div>
    );
  }

  return (
    <div style={{ position: "sticky", top: "var(--navbar-height)", zIndex: 10, background: "var(--color-bg-surface)", borderBottom: "1px solid var(--color-border)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0.75rem 1rem" }}>
        <span style={{ fontWeight: 600, fontSize: "0.9rem", color: "var(--color-text-primary)", fontFamily: "var(--font-sans)" }}>Filtri</span>
        <button
          onClick={onToggleFilters}
          style={{ background: "none", border: "1px solid var(--color-border-strong)", borderRadius: "var(--radius-full)", padding: "0.3rem 0.85rem", fontSize: "0.85rem", cursor: "pointer", color: "var(--color-text-secondary)", fontFamily: "var(--font-sans)", fontWeight: 500, display: "flex", alignItems: "center", gap: "0.35rem", transition: "all var(--duration-base) ease-out" }}
        >
          {filtersOpen ? "Nascondi ▲" : "Mostra filtri ▼"}
        </button>
      </div>
      {filtersOpen && (
        <div style={{ padding: "0 1rem 1rem", display: "flex", flexDirection: "column", gap: "1rem", borderTop: "1px solid var(--color-border)" }}>
          <FilterGroups {...groupProps} />
        </div>
      )}
    </div>
  );
}
