import type { PublicStatsResponse } from "../../../../lib/client/api";

const ANNI_ATTIVITA = 10;

export default function StatsStrip({ stats }: { stats: PublicStatsResponse | null }) {
  const items = [
    { value: stats?.caniDisponibili ?? "…", label: "Cani disponibili" },
    { value: stats?.caniAdottati ?? "…", label: "Cani adottati" },
    { value: stats?.gattiDisponibili ?? "…", label: "Gatti disponibili" },
    { value: stats?.gattiAdottati ?? "…", label: "Gatti adottati" },
    { value: ANNI_ATTIVITA, label: "Anni di attività" },
  ];

  return (
    <section
      style={{
        background: "var(--color-primary)",
        padding: "3rem 1.5rem",
        display: "flex",
        justifyContent: "center",
        gap: "4rem",
        flexWrap: "wrap" as const,
      }}
    >
      <div
        style={{
          width: "100%",
          display: "flex",
          justifyContent: "center",
          gap: "4rem",
          flexWrap: "wrap" as const,
          paddingBottom: "3rem",
        }}
      >
        {items.map(({ value, label }) => (
          <div key={label} style={{ textAlign: "center" }}>
            <div
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "2.75rem",
                fontWeight: 700,
                color: "var(--color-text-on-primary)",
                lineHeight: 1,
              }}
            >
              {value}
            </div>
            <div
              style={{
                marginTop: "0.5rem",
                fontSize: "0.9rem",
                color: "rgba(253, 247, 237, 0.80)",
                fontFamily: "var(--font-sans)",
                fontWeight: 500,
                letterSpacing: "0.01em",
              }}
            >
              {label}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
