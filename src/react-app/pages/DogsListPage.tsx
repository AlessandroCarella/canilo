import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import type { Dog } from "../../lib/types";
import { getAllDogs } from "../../lib/api";
import { usePageView } from "../hooks/usePageView";
import { SIZE_LABELS, SEX_LABELS } from "../../lib/constants";

function formatAge(years: number, months: number): string {
  if (years === 0) return `${months} mes${months === 1 ? "e" : "i"}`;
  if (months === 0) return `${years} ann${years === 1 ? "o" : "i"}`;
  return `${years} ann${years === 1 ? "o" : "i"} e ${months} mes${months === 1 ? "e" : "i"}`;
}

const PawIcon = ({ size = 48, color = "#f59e0b" }: { size?: number; color?: string }) => (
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
        background: "#fff",
        borderRadius: "0.75rem",
        overflow: "hidden",
        boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
      }}
    >
      <div style={{ height: "200px", background: "#f3f4f6" }} />
      <div style={{ padding: "1rem" }}>
        <div
          style={{
            height: "16px",
            background: "#e5e7eb",
            borderRadius: "4px",
            width: "60%",
            marginBottom: "0.625rem",
          }}
        />
        <div
          style={{
            height: "12px",
            background: "#f3f4f6",
            borderRadius: "4px",
            width: "80%",
            marginBottom: "0.5rem",
          }}
        />
        <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.75rem" }}>
          <div
            style={{ height: "22px", width: "60px", background: "#f3f4f6", borderRadius: "9999px" }}
          />
          <div
            style={{ height: "22px", width: "40px", background: "#f3f4f6", borderRadius: "9999px" }}
          />
        </div>
      </div>
    </div>
  );
}

function DogCard({ dog }: { dog: Dog }) {
  return (
    <Link
      to={`/cani/${dog.id}`}
      style={{
        display: "block",
        textDecoration: "none",
        color: "inherit",
        background: "#fff",
        borderRadius: "0.75rem",
        boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
        overflow: "hidden",
        cursor: "pointer",
      }}
    >
      {dog.primaryMediaKey ? (
        <img
          src={`/r2/${dog.primaryMediaKey}`}
          alt={dog.name}
          style={{ width: "100%", height: "200px", objectFit: "cover", display: "block" }}
        />
      ) : (
        <div
          style={{
            height: "200px",
            background: "#fde68a",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <PawIcon size={48} color="#f59e0b" />
        </div>
      )}

      <div style={{ padding: "1rem" }}>
        <div style={{ fontWeight: 700, fontSize: "1.1rem", color: "#1e3a5f", marginBottom: "0.25rem" }}>
          {dog.name}
        </div>
        <div style={{ fontSize: "0.875rem", color: "#6b7280" }}>
          {dog.breed} · {formatAge(dog.ageYears, dog.ageMonths)}
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
            flexWrap: "wrap" as const,
            marginTop: "0.75rem",
          }}
        >
          <span
            style={{
              background: "#f3f4f6",
              color: "#374151",
              fontSize: "0.75rem",
              fontWeight: 600,
              padding: "0.2rem 0.6rem",
              borderRadius: "9999px",
            }}
          >
            {SIZE_LABELS[dog.size]}
          </span>

          <span
            title={SEX_LABELS[dog.sex]}
            style={{ fontSize: "1rem", color: dog.sex === "M" ? "#1e3a5f" : "#f59e0b" }}
          >
            {dog.sex === "M" ? "♂" : "♀"}
          </span>

          {dog.status === "riservato" && (
            <span
              style={{
                background: "#fde68a",
                color: "#92400e",
                fontSize: "0.75rem",
                fontWeight: 600,
                padding: "0.2rem 0.6rem",
                borderRadius: "9999px",
              }}
            >
              Riservato
            </span>
          )}
        </div>

        {dog.isContacted && (
          <div
            style={{
              marginTop: "0.625rem",
              fontSize: "0.78rem",
              color: "#6b7280",
              fontStyle: "italic",
            }}
          >
            Qualcuno è interessato 💬
          </div>
        )}
      </div>
    </Link>
  );
}

const labelStyle: React.CSSProperties = {
  fontSize: "0.8rem",
  fontWeight: 600,
  color: "#6b7280",
  textTransform: "uppercase",
  letterSpacing: "0.05em",
  margin: "0 0 0.5rem",
};

function pillStyle(active: boolean): React.CSSProperties {
  return {
    borderRadius: "9999px",
    padding: "0.3rem 0.85rem",
    fontSize: "0.85rem",
    fontWeight: 500,
    cursor: "pointer",
    border: active ? "1px solid #1e3a5f" : "1px solid #d1d5db",
    background: active ? "#1e3a5f" : "#fff",
    color: active ? "#fff" : "#1e3a5f",
  };
}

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

interface FilterBarProps {
  sizeFilter: "" | Dog["size"];
  setSizeFilter: (v: "" | Dog["size"]) => void;
  sexFilter: "" | Dog["sex"];
  setSexFilter: (v: "" | Dog["sex"]) => void;
  query: string;
  setQuery: (v: string) => void;
  isWide: boolean;
  filtersOpen: boolean;
  onToggleFilters: () => void;
}

function FilterGroups({
  sizeFilter,
  setSizeFilter,
  sexFilter,
  setSexFilter,
  query,
  setQuery,
}: Pick<FilterBarProps, "sizeFilter" | "setSizeFilter" | "sexFilter" | "setSexFilter" | "query" | "setQuery">) {
  return (
    <>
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
        <p style={labelStyle}>Cerca</p>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cerca per nome o razza…"
          style={{
            width: "100%",
            padding: "0.5rem 0.75rem",
            borderRadius: "0.5rem",
            border: "1px solid #d1d5db",
            fontSize: "0.9rem",
            boxSizing: "border-box" as const,
            outline: "none",
          }}
        />
      </div>
    </>
  );
}

function FilterBar({
  sizeFilter,
  setSizeFilter,
  sexFilter,
  setSexFilter,
  query,
  setQuery,
  isWide,
  filtersOpen,
  onToggleFilters,
}: FilterBarProps) {
  const groupProps = { sizeFilter, setSizeFilter, sexFilter, setSexFilter, query, setQuery };

  if (isWide) {
    return (
      <div
        style={{
          background: "#fff",
          borderRadius: "0.75rem",
          padding: "1.25rem",
          boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
          display: "flex",
          flexDirection: "column",
          gap: "1.25rem",
          minWidth: 0,
        }}
      >
        <FilterGroups {...groupProps} />
      </div>
    );
  }

  // Mobile: sticky toggle bar + collapsible vertical filter body
  return (
    <div
      style={{
        position: "sticky",
        top: "var(--navbar-height)",
        zIndex: 10,
        background: "#fff",
        borderBottom: "1px solid #e5e7eb",
      }}
    >
      {/* Toggle row — always visible */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "0.75rem 1rem",
        }}
      >
        <span style={{ fontWeight: 600, fontSize: "0.9rem", color: "#1e3a5f" }}>Filtri</span>
        <button
          onClick={onToggleFilters}
          style={{
            background: "none",
            border: "1px solid #d1d5db",
            borderRadius: "0.5rem",
            padding: "0.3rem 0.75rem",
            fontSize: "0.85rem",
            cursor: "pointer",
            color: "#1e3a5f",
            fontWeight: 500,
            display: "flex",
            alignItems: "center",
            gap: "0.35rem",
          }}
        >
          {filtersOpen ? "Nascondi ▲" : "Mostra filtri ▼"}
        </button>
      </div>

      {/* Collapsible filter body */}
      {filtersOpen && (
        <div
          style={{
            padding: "0 1rem 1rem",
            display: "flex",
            flexDirection: "column",
            gap: "1rem",
            borderTop: "1px solid #f3f4f6",
          }}
        >
          <FilterGroups {...groupProps} />
        </div>
      )}
    </div>
  );
}

/**
 * Public listing page for all shelter dogs available for adoption.
 * Fetches all dogs on mount, excludes adopted dogs, and applies client-side
 * filters for size, sex, and name/breed text search.
 * Shows a sticky collapsible filter bar on mobile and a sidebar layout on desktop (≥768 px).
 * Tracks a page view on mount.
 */
export default function DogsListPage() {
  const [allDogs, setAllDogs] = useState<Dog[]>([]);
  const [loading, setLoading] = useState(true);
  const [isWide, setIsWide] = useState(() => window.innerWidth >= 768);
  const [sizeFilter, setSizeFilter] = useState<"" | Dog["size"]>("");
  const [sexFilter, setSexFilter] = useState<"" | Dog["sex"]>("");
  const [query, setQuery] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);

  usePageView("/cani");

  useEffect(() => {
    getAllDogs()
      .then((dogs) => setAllDogs(dogs))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const handler = () => setIsWide(window.innerWidth >= 768);
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler);
  }, []);

  const visibleDogs = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    return allDogs
      .filter((d) => d.status !== "adottato")
      .filter((d) => sizeFilter === "" || d.size === sizeFilter)
      .filter((d) => sexFilter === "" || d.sex === sexFilter)
      .filter((d) => {
        if (!trimmed) return true;
        return d.name.toLowerCase().includes(trimmed) || d.breed.toLowerCase().includes(trimmed);
      });
  }, [allDogs, sizeFilter, sexFilter, query]);

  const filterBarProps: FilterBarProps = {
    sizeFilter,
    setSizeFilter,
    sexFilter,
    setSexFilter,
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
        : visibleDogs.map((dog) => <DogCard key={dog.id} dog={dog} />)}
    </div>
  );

  const emptyState = (
    <div style={{ textAlign: "center", padding: "4rem 1rem" }}>
      <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>🐾</div>
      <p
        style={{
          fontSize: "1.125rem",
          fontWeight: 600,
          color: "#1e3a5f",
          margin: "0 0 0.5rem",
        }}
      >
        Nessun cane trovato
      </p>
      <p style={{ color: "#6b7280", fontSize: "0.95rem", margin: 0 }}>
        Prova a modificare i filtri o torna più tardi.
      </p>
    </div>
  );

  const content = !loading && visibleDogs.length === 0 ? emptyState : grid;

  return (
    <main style={{ background: "#f5f0eb", minHeight: "calc(100vh - 128px)", width: "100%" }}>
      {/* Header — scrolls away on mobile, revealing the sticky filter bar */}
      <div style={{ background: "#1e3a5f", padding: "2.5rem 1.5rem" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
          <h1 style={{ color: "#fff", fontWeight: 800, fontSize: "2rem", margin: 0 }}>
            Cani in cerca di casa
          </h1>
          <p style={{ color: "#cbd5e1", marginTop: "0.5rem", marginBottom: 0 }}>
            Trova il tuo compagno di vita
          </p>
        </div>
      </div>

      {/* Desktop: sidebar + grid */}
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
        /* Mobile: sticky filter toggle, then card grid below */
        <>
          <FilterBar {...filterBarProps} />
          <div style={{ padding: "1rem" }}>{content}</div>
        </>
      )}
    </main>
  );
}
