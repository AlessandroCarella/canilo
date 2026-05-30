import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import type { Dog } from "../../lib/types";
import { getAllDogs } from "../../lib/api";
import { usePageView } from "../hooks/usePageView";
import { SIZE_LABELS, SEX_LABELS, AGE_CATEGORY_LABELS } from "../../lib/constants";

function formatAge(years: number, months: number): string {
  if (years === 0) return `${months} mes${months === 1 ? "e" : "i"}`;
  if (months === 0) return `${years} ann${years === 1 ? "o" : "i"}`;
  return `${years} ann${years === 1 ? "o" : "i"} e ${months} mes${months === 1 ? "e" : "i"}`;
}

const PawIcon = ({ size = 48, color = "#C4704A" }: { size?: number; color?: string }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill={color}
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <ellipse cx="16" cy="14" rx="6" ry="8" />
    <ellipse cx="30" cy="10" rx="6" ry="8" />
    <ellipse cx="44" cy="14" rx="6" ry="8" />
    <ellipse cx="56" cy="26" rx="6" ry="8" />
    <path d="M32 24c-10 0-22 8-22 18 0 8 6 14 14 14 3 0 6-1 8-3 2 2 5 3 8 3 8 0 14-6 14-14 0-10-12-18-22-18z" />
  </svg>
);

function SkeletonCard() {
  return (
    <div
      style={{
        background: "var(--color-bg-surface)",
        borderRadius: "var(--radius-lg)",
        overflow: "hidden",
        boxShadow: "var(--shadow-sm)",
        border: "1px solid var(--color-border)",
      }}
    >
      <div style={{ height: "200px", background: "var(--color-bg-muted)" }} />
      <div style={{ padding: "1.25rem" }}>
        <div style={{ height: "16px", background: "var(--color-bg-muted)", borderRadius: "var(--radius-sm)", width: "60%", marginBottom: "0.625rem" }} />
        <div style={{ height: "12px", background: "var(--color-bg-muted)", borderRadius: "var(--radius-sm)", width: "80%", marginBottom: "0.5rem" }} />
        <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.75rem" }}>
          <div style={{ height: "22px", width: "60px", background: "var(--color-bg-muted)", borderRadius: "var(--radius-full)" }} />
          <div style={{ height: "22px", width: "40px", background: "var(--color-bg-muted)", borderRadius: "var(--radius-full)" }} />
        </div>
      </div>
    </div>
  );
}

function AnimalCard({ animal }: { animal: Dog }) {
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
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "translateY(-4px)";
        e.currentTarget.style.boxShadow = "var(--shadow-lg)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "translateY(0)";
        e.currentTarget.style.boxShadow = "var(--shadow-sm)";
      }}
    >
      {animal.status === "riservato" && (
        <span
          style={{
            position: "absolute" as const,
            top: "0.75rem",
            right: "0.75rem",
            background: "var(--color-accent)",
            color: "var(--color-text-primary)",
            fontSize: "0.7rem",
            fontWeight: 700,
            padding: "0.25rem 0.6rem",
            borderRadius: "var(--radius-full)",
            fontFamily: "var(--font-sans)",
            zIndex: 1,
          }}
        >
          Riservato
        </span>
      )}
      {animal.status === "disponibile" && (
        <span
          style={{
            position: "absolute" as const,
            top: "0.75rem",
            right: "0.75rem",
            background: "var(--color-secondary)",
            color: "var(--color-text-on-primary)",
            fontSize: "0.7rem",
            fontWeight: 700,
            padding: "0.25rem 0.6rem",
            borderRadius: "var(--radius-full)",
            fontFamily: "var(--font-sans)",
            zIndex: 1,
          }}
        >
          Disponibile
        </span>
      )}

      {animal.primaryMediaKey ? (
        <img
          src={`/r2/${animal.primaryMediaKey}`}
          alt={animal.name}
          style={{
            width: "100%",
            height: "200px",
            objectFit: "cover",
            display: "block",
            borderRadius: "var(--radius-lg) var(--radius-lg) 0 0",
          }}
        />
      ) : (
        <div
          style={{
            height: "200px",
            background: "var(--color-bg-muted)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: "var(--radius-lg) var(--radius-lg) 0 0",
          }}
        >
          <PawIcon size={48} color="var(--color-primary)" />
        </div>
      )}

      <div style={{ padding: "1.25rem" }}>
        <div
          style={{
            fontFamily: "var(--font-display)",
            fontWeight: 600,
            fontSize: "1.1rem",
            color: "var(--color-text-primary)",
            marginBottom: "0.25rem",
          }}
        >
          {animal.name}
        </div>
        <div
          style={{
            fontSize: "0.875rem",
            color: "var(--color-text-secondary)",
            fontFamily: "var(--font-sans)",
          }}
        >
          {animal.breed} · {formatAge(animal.ageYears, animal.ageMonths)}
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
            flexWrap: "wrap" as const,
            marginTop: "0.875rem",
          }}
        >
          <span
            style={{
              background: animal.animal === "gatto" ? "#f0f4ff" : "#fff7ed",
              color: animal.animal === "gatto" ? "#3b5bdb" : "#c2410c",
              fontSize: "0.75rem",
              fontWeight: 700,
              padding: "0.2rem 0.65rem",
              borderRadius: "var(--radius-full)",
              fontFamily: "var(--font-sans)",
              letterSpacing: "0.01em",
            }}
          >
            {animal.animal === "gatto" ? "Gatto" : "Cane"}
          </span>

          <span
            style={{
              background: "var(--color-bg-muted)",
              color: "var(--color-text-secondary)",
              fontSize: "0.75rem",
              fontWeight: 600,
              padding: "0.2rem 0.65rem",
              borderRadius: "var(--radius-full)",
              fontFamily: "var(--font-sans)",
              letterSpacing: "0.01em",
            }}
          >
            {SIZE_LABELS[animal.size]}
          </span>

          <span
            title={SEX_LABELS[animal.sex]}
            style={{
              fontSize: "0.75rem",
              fontWeight: 600,
              color: "var(--color-text-secondary)",
              fontFamily: "var(--font-sans)",
              background: "var(--color-bg-muted)",
              padding: "0.2rem 0.5rem",
              borderRadius: "var(--radius-full)",
            }}
          >
            {animal.sex === "M" ? "Maschio" : "Femmina"}
          </span>
        </div>

        {animal.isContacted && (
          <div
            style={{
              marginTop: "0.75rem",
              fontSize: "0.78rem",
              color: "var(--color-secondary-dark)",
              fontFamily: "var(--font-sans)",
              display: "flex",
              alignItems: "center",
              gap: "0.35rem",
            }}
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
            </svg>
            Qualcuno è interessato
          </div>
        )}
      </div>
    </Link>
  );
}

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
  ["", "Tutti"],
  ["cane", "Cani"],
  ["gatto", "Gatti"],
];

const sizeOptions: Array<["" | Dog["size"], string]> = [
  ["", "Tutti"],
  ["piccolo", "Piccolo"],
  ["medio", "Medio"],
  ["grande", "Grande"],
];

const sexOptions: Array<["" | Dog["sex"], string]> = [
  ["", "Tutti"],
  ["M", "Maschio"],
  ["F", "Femmina"],
];

const ageCategoryOptions: Array<["" | Dog["ageCategory"], string]> = [
  ["", "Tutti"],
  ["cucciolo", AGE_CATEGORY_LABELS.cucciolo],
  ["adulto", AGE_CATEGORY_LABELS.adulto],
  ["anziano", AGE_CATEGORY_LABELS.anziano],
];

interface FilterBarProps {
  animalTypeFilter: "" | "cane" | "gatto";
  setAnimalTypeFilter: (v: "" | "cane" | "gatto") => void;
  sizeFilter: "" | Dog["size"];
  setSizeFilter: (v: "" | Dog["size"]) => void;
  sexFilter: "" | Dog["sex"];
  setSexFilter: (v: "" | Dog["sex"]) => void;
  ageCategoryFilter: "" | Dog["ageCategory"];
  setAgeCategoryFilter: (v: "" | Dog["ageCategory"]) => void;
  query: string;
  setQuery: (v: string) => void;
  isWide: boolean;
  filtersOpen: boolean;
  onToggleFilters: () => void;
}

function FilterGroups({
  animalTypeFilter,
  setAnimalTypeFilter,
  sizeFilter,
  setSizeFilter,
  sexFilter,
  setSexFilter,
  ageCategoryFilter,
  setAgeCategoryFilter,
  query,
  setQuery,
}: Omit<FilterBarProps, "isWide" | "filtersOpen" | "onToggleFilters">) {
  return (
    <>
      <div>
        <p style={labelStyle}>Animale</p>
        <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
          {animalTypeOptions.map(([val, label]) => (
            <button key={val} style={pillStyle(animalTypeFilter === val)} onClick={() => setAnimalTypeFilter(val)}>
              {label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p style={labelStyle}>Taglia</p>
        <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
          {sizeOptions.map(([val, label]) => (
            <button key={val} style={pillStyle(sizeFilter === val)} onClick={() => setSizeFilter(val)}>
              {label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p style={labelStyle}>Sesso</p>
        <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
          {sexOptions.map(([val, label]) => (
            <button key={val} style={pillStyle(sexFilter === val)} onClick={() => setSexFilter(val)}>
              {label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p style={labelStyle}>Età</p>
        <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
          {ageCategoryOptions.map(([val, label]) => (
            <button key={val} style={pillStyle(ageCategoryFilter === val)} onClick={() => setAgeCategoryFilter(val)}>
              {label}
            </button>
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
            width: "100%",
            padding: "0.5rem 0.85rem",
            borderRadius: "var(--radius-md)",
            border: "1px solid var(--color-border-strong)",
            fontSize: "0.9rem",
            background: "var(--color-bg-surface)",
            color: "var(--color-text-primary)",
            fontFamily: "var(--font-sans)",
            boxSizing: "border-box" as const,
            outline: "none",
            transition: "border-color var(--duration-base) ease-out",
          }}
          onFocus={(e) => (e.currentTarget.style.borderColor = "var(--color-border-focus)")}
          onBlur={(e) => (e.currentTarget.style.borderColor = "var(--color-border-strong)")}
        />
      </div>
    </>
  );
}

function FilterBar(props: FilterBarProps) {
  const { isWide, filtersOpen, onToggleFilters, ...groupProps } = props;

  if (isWide) {
    return (
      <div
        style={{
          background: "var(--color-bg-surface)",
          borderRadius: "var(--radius-lg)",
          padding: "1.5rem",
          boxShadow: "var(--shadow-sm)",
          border: "1px solid var(--color-border)",
          display: "flex",
          flexDirection: "column",
          gap: "1.5rem",
          minWidth: 0,
        }}
      >
        <FilterGroups {...groupProps} />
      </div>
    );
  }

  return (
    <div
      style={{
        position: "sticky",
        top: "var(--navbar-height)",
        zIndex: 10,
        background: "var(--color-bg-surface)",
        borderBottom: "1px solid var(--color-border)",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "0.75rem 1rem",
        }}
      >
        <span
          style={{
            fontWeight: 600,
            fontSize: "0.9rem",
            color: "var(--color-text-primary)",
            fontFamily: "var(--font-sans)",
          }}
        >
          Filtri
        </span>
        <button
          onClick={onToggleFilters}
          style={{
            background: "none",
            border: "1px solid var(--color-border-strong)",
            borderRadius: "var(--radius-full)",
            padding: "0.3rem 0.85rem",
            fontSize: "0.85rem",
            cursor: "pointer",
            color: "var(--color-text-secondary)",
            fontFamily: "var(--font-sans)",
            fontWeight: 500,
            display: "flex",
            alignItems: "center",
            gap: "0.35rem",
            transition: "all var(--duration-base) ease-out",
          }}
        >
          {filtersOpen ? "Nascondi ▲" : "Mostra filtri ▼"}
        </button>
      </div>

      {filtersOpen && (
        <div
          style={{
            padding: "0 1rem 1rem",
            display: "flex",
            flexDirection: "column",
            gap: "1rem",
            borderTop: "1px solid var(--color-border)",
          }}
        >
          <FilterGroups {...groupProps} />
        </div>
      )}
    </div>
  );
}

export default function AnimaliListPage() {
  const [allAnimals, setAllAnimals] = useState<Dog[]>([]);
  const [loading, setLoading] = useState(true);
  const [isWide, setIsWide] = useState(() => window.innerWidth >= 768);
  const [animalTypeFilter, setAnimalTypeFilter] = useState<"" | "cane" | "gatto">("");
  const [sizeFilter, setSizeFilter] = useState<"" | Dog["size"]>("");
  const [sexFilter, setSexFilter] = useState<"" | Dog["sex"]>("");
  const [ageCategoryFilter, setAgeCategoryFilter] = useState<"" | Dog["ageCategory"]>("");
  const [query, setQuery] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);

  usePageView("/adotta");

  useEffect(() => {
    getAllDogs()
      .then((animals) => setAllAnimals(animals))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const handler = () => setIsWide(window.innerWidth >= 768);
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler);
  }, []);

  const statusOrder: Record<Dog["status"], number> = { disponibile: 0, riservato: 1, adottato: 2 };

  const visibleAnimals = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    return allAnimals
      .filter((a) => a.status !== "adottato")
      .filter((a) => animalTypeFilter === "" || a.animal === animalTypeFilter)
      .filter((a) => sizeFilter === "" || a.size === sizeFilter)
      .filter((a) => sexFilter === "" || a.sex === sexFilter)
      .filter((a) => ageCategoryFilter === "" || a.ageCategory === ageCategoryFilter)
      .filter((a) => {
        if (!trimmed) return true;
        return a.name.toLowerCase().includes(trimmed) || a.breed.toLowerCase().includes(trimmed);
      })
      .sort((a, b) => {
        const statusDiff = statusOrder[a.status] - statusOrder[b.status];
        if (statusDiff !== 0) return statusDiff;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }, [allAnimals, animalTypeFilter, sizeFilter, sexFilter, ageCategoryFilter, query]);

  const filterBarProps: FilterBarProps = {
    animalTypeFilter,
    setAnimalTypeFilter,
    sizeFilter,
    setSizeFilter,
    sexFilter,
    setSexFilter,
    ageCategoryFilter,
    setAgeCategoryFilter,
    query,
    setQuery,
    isWide,
    filtersOpen,
    onToggleFilters: () => setFiltersOpen((o) => !o),
  };

  const grid = (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: isWide ? "repeat(3, 1fr)" : "repeat(2, 1fr)",
        gap: "1.25rem",
      }}
    >
      {loading
        ? Array.from({ length: 6 }, (_, i) => <SkeletonCard key={i} />)
        : visibleAnimals.map((a) => <AnimalCard key={a.id} animal={a} />)}
    </div>
  );

  const emptyState = (
    <div style={{ textAlign: "center", padding: "4rem 1rem" }}>
      <PawIcon size={56} color="var(--color-text-muted)" />
      <p
        style={{
          fontFamily: "var(--font-display)",
          fontSize: "1.25rem",
          fontWeight: 600,
          color: "var(--color-text-primary)",
          margin: "1rem 0 0.5rem",
        }}
      >
        Nessun cane o gatto trovato
      </p>
      <p
        style={{
          color: "var(--color-text-secondary)",
          fontSize: "0.95rem",
          margin: 0,
          fontFamily: "var(--font-sans)",
        }}
      >
        Prova a modificare i filtri o torna più tardi.
      </p>
    </div>
  );

  const content = !loading && visibleAnimals.length === 0 ? emptyState : grid;

  return (
    <main style={{ background: "var(--color-bg-base)", minHeight: "calc(100vh - 128px)", width: "100%" }}>
      <div style={{ background: "var(--color-primary)", padding: "3rem 1.5rem 2rem" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
          <h1
            style={{
              fontFamily: "var(--font-display)",
              color: "var(--color-text-on-primary)",
              fontWeight: 700,
              fontSize: "clamp(1.75rem, 1rem + 2.5vw, 2.5rem)",
              margin: 0,
            }}
          >
            Cani e gatti in cerca di casa
          </h1>
          <p
            style={{
              color: "rgba(253, 247, 237, 0.85)",
              marginTop: "0.5rem",
              marginBottom: 0,
              fontFamily: "var(--font-sans)",
            }}
          >
            Trova il tuo compagno di vita
          </p>
        </div>
      </div>

      {isWide ? (
        <div
          style={{
            display: "flex",
            gap: "1.5rem",
            maxWidth: "1200px",
            margin: "0 auto",
            padding: "2rem 1.5rem",
            alignItems: "flex-start",
          }}
        >
          <div
            style={{
              width: "220px",
              flexShrink: 0,
              position: "sticky",
              top: "calc(var(--navbar-height) + 1rem)",
              alignSelf: "flex-start",
            }}
          >
            <FilterBar {...filterBarProps} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>{content}</div>
        </div>
      ) : (
        <>
          <FilterBar {...filterBarProps} />
          <div style={{ padding: "1rem" }}>{content}</div>
        </>
      )}
    </main>
  );
}
