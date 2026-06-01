import { Link } from "react-router-dom";
import type { Animal } from "../../../../shared/types";
import { formatAge } from "../../../../shared/format";
import { PawIcon, HeartIcon } from "../../../components/icons";

function DogCard({ dog }: { dog: Animal }) {
  return (
    <Link
      key={dog.id}
      to={`/adotta/${dog.id}`}
      className="featured-dog-card"
      style={{
        width: "260px",
        flexShrink: 0,
        borderRadius: "var(--radius-lg)",
        boxShadow: "var(--shadow-sm)",
        overflow: "hidden",
        textDecoration: "none",
        color: "inherit",
        background: "var(--color-bg-surface)",
        display: "block",
        border: "1px solid var(--color-border)",
        transition: "all var(--duration-base) ease-out",
      }}
    >
      {dog.primaryMediaKey ? (
        <img
          src={`/r2/${dog.primaryMediaKey}`}
          alt={dog.name}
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
            fontSize: "1.05rem",
            color: "var(--color-text-primary)",
            marginBottom: "0.25rem",
          }}
        >
          {dog.name}
        </div>
        <div style={{ fontSize: "0.85rem", color: "var(--color-text-secondary)", fontFamily: "var(--font-sans)" }}>
          {dog.breed}
        </div>
        <div style={{ fontSize: "0.8rem", color: "var(--color-text-muted)", marginTop: "0.25rem", fontFamily: "var(--font-sans)" }}>
          {formatAge(dog.ageYears, dog.ageMonths)}
        </div>
        <div
          style={{
            marginTop: "0.875rem",
            display: "inline-flex",
            alignItems: "center",
            gap: "0.3rem",
            background: "var(--color-primary)",
            color: "var(--color-text-on-primary)",
            fontFamily: "var(--font-sans)",
            fontWeight: 700,
            fontSize: "0.8rem",
            padding: "0.35rem 1rem",
            borderRadius: "var(--radius-full)",
          }}
        >
          <HeartIcon size={13} color="var(--color-text-on-primary)" />
          Conosci {dog.name}
        </div>
      </div>
    </Link>
  );
}

export default function FeaturedDogs({ featured, hasAnimals }: { featured: Animal[]; hasAnimals: boolean }) {
  return (
    <section style={{ background: "var(--color-bg-muted)", padding: "5rem 1.5rem" }}>
      <h2
        style={{
          fontFamily: "var(--font-display)",
          fontSize: "clamp(1.75rem, 1rem + 2vw, 2.25rem)",
          fontWeight: 700,
          color: "var(--color-text-primary)",
          marginBottom: "2rem",
          textAlign: "center",
        }}
      >
        Cani e gatti in cerca di casa
      </h2>

      {featured.length === 0 && hasAnimals ? (
        <p style={{ color: "var(--color-text-secondary)", textAlign: "center" }}>
          Nessun animale disponibile al momento.
        </p>
      ) : (
        <div
          style={{
            display: "flex",
            overflowX: "auto" as const,
            gap: "1.25rem",
            paddingBottom: "1rem",
            maxWidth: "1200px",
            margin: "0 auto",
          }}
        >
          {featured.map((dog) => (
            <DogCard key={dog.id} dog={dog} />
          ))}
        </div>
      )}

      <div style={{ textAlign: "center", marginTop: "2.5rem" }}>
        <Link
          to="/adotta"
          className="featured-see-all-btn"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "0.5rem",
            border: "2px solid var(--color-primary)",
            color: "var(--color-primary)",
            fontFamily: "var(--font-sans)",
            fontWeight: 700,
            padding: "0.75rem 2rem",
            borderRadius: "var(--radius-full)",
            textDecoration: "none",
            fontSize: "0.95rem",
            transition: "all var(--duration-base) ease-out",
          }}
        >
          Vedi tutti i cani e gatti
        </Link>
      </div>
    </section>
  );
}
