import { ShelterMap } from "../../../components/ShelterMap";

export function MapSection() {
  return (
    <div style={{ background: "var(--color-bg-surface)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-lg)", overflow: "hidden", minHeight: "300px", marginBottom: "1.5rem", boxShadow: "var(--shadow-sm)" }}>
      <ShelterMap height={320} />
    </div>
  );
}
