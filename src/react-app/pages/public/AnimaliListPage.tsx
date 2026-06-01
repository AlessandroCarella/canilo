import { useState, useEffect, useMemo } from "react";
import "./AnimaliListPage.css";
import type { Animal } from "../../../shared/types";
import { getAllAnimals } from "../../../lib/client/api";
import { usePageView } from "../../hooks/usePageView";
import { useIsWide } from "../../hooks/useIsWide";
import { PawIcon } from "../../components/icons";
import { SkeletonCard } from "./animali/SkeletonCard";
import { AnimalCard } from "./animali/AnimalCard";
import { FilterBar, type FilterBarProps } from "./animali/FilterBar";

const STATUS_ORDER: Record<Animal["status"], number> = { disponibile: 0, riservato: 1, adottato: 2 };

interface Filters {
  animalType: "" | "cane" | "gatto";
  size: "" | Animal["size"];
  sex: "" | Animal["sex"];
  ageCategory: "" | Animal["ageCategory"];
  query: string;
  open: boolean;
}

const DEFAULT_FILTERS: Filters = { animalType: "", size: "", sex: "", ageCategory: "", query: "", open: false };

export default function AnimaliListPage() {
  const [allAnimals, setAllAnimals] = useState<Animal[]>([]);
  const [loading, setLoading] = useState(true);
  const { isWide } = useIsWide();
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);

  usePageView("/adotta");

  useEffect(() => {
    getAllAnimals()
      .then((animals) => setAllAnimals(animals))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  function setFilter<K extends keyof Filters>(key: K, value: Filters[K]) {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }

  const visibleAnimals = useMemo(() => {
    const trimmed = filters.query.trim().toLowerCase();
    return allAnimals
      .filter((a) => a.status !== "adottato")
      .filter((a) => filters.animalType === "" || a.animal === filters.animalType)
      .filter((a) => filters.size === "" || a.size === filters.size)
      .filter((a) => filters.sex === "" || a.sex === filters.sex)
      .filter((a) => filters.ageCategory === "" || a.ageCategory === filters.ageCategory)
      .filter((a) => !trimmed || a.name.toLowerCase().includes(trimmed) || a.breed.toLowerCase().includes(trimmed))
      .sort((a, b) => {
        const statusDiff = STATUS_ORDER[a.status] - STATUS_ORDER[b.status];
        if (statusDiff !== 0) return statusDiff;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }, [allAnimals, filters]);

  const filterBarProps: FilterBarProps = {
    animalTypeFilter: filters.animalType,
    setAnimalTypeFilter: (v) => setFilter("animalType", v),
    sizeFilter: filters.size,
    setSizeFilter: (v) => setFilter("size", v),
    sexFilter: filters.sex,
    setSexFilter: (v) => setFilter("sex", v),
    ageCategoryFilter: filters.ageCategory,
    setAgeCategoryFilter: (v) => setFilter("ageCategory", v),
    query: filters.query,
    setQuery: (v) => setFilter("query", v),
    isWide,
    filtersOpen: filters.open,
    onToggleFilters: () => setFilter("open", !filters.open),
  };

  const grid = (
    <div style={{ display: "grid", gridTemplateColumns: isWide ? "repeat(3, 1fr)" : "repeat(2, 1fr)", gap: "1.25rem" }}>
      {loading
        ? Array.from({ length: 6 }, (_, i) => <SkeletonCard key={i} />)
        : visibleAnimals.map((a) => <AnimalCard key={a.id} animal={a} />)}
    </div>
  );

  const emptyState = (
    <div style={{ textAlign: "center", padding: "4rem 1rem" }}>
      <PawIcon size={56} color="var(--color-text-muted)" />
      <p style={{ fontFamily: "var(--font-display)", fontSize: "1.25rem", fontWeight: 600, color: "var(--color-text-primary)", margin: "1rem 0 0.5rem" }}>
        Nessun cane o gatto trovato
      </p>
      <p style={{ color: "var(--color-text-secondary)", fontSize: "0.95rem", margin: 0, fontFamily: "var(--font-sans)" }}>
        Prova a modificare i filtri o torna più tardi.
      </p>
    </div>
  );

  const content = !loading && visibleAnimals.length === 0 ? emptyState : grid;

  return (
    <main style={{ background: "var(--color-bg-base)", minHeight: "calc(100vh - 128px)", width: "100%" }}>
      <div style={{ background: "var(--color-primary)", padding: "3rem 1.5rem 2rem" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
          <h1 style={{ fontFamily: "var(--font-display)", color: "var(--color-text-on-primary)", fontWeight: 700, fontSize: "clamp(1.75rem, 1rem + 2.5vw, 2.5rem)", margin: 0 }}>
            Cani e gatti in cerca di casa
          </h1>
          <p style={{ color: "rgba(253, 247, 237, 0.85)", marginTop: "0.5rem", marginBottom: 0, fontFamily: "var(--font-sans)" }}>
            Trova il tuo compagno di vita
          </p>
        </div>
      </div>

      {isWide ? (
        <div style={{ display: "flex", gap: "1.5rem", maxWidth: "1200px", margin: "0 auto", padding: "2rem 1.5rem", alignItems: "flex-start" }}>
          <div style={{ width: "220px", flexShrink: 0, position: "sticky", top: "calc(var(--navbar-height) + 1rem)", alignSelf: "flex-start" }}>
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
