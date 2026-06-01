import { ShelterMap } from "../../../components/ShelterMap";

export default function Map() {
  return (
    <div style={{ background: "var(--color-bg-base)", paddingTop: "2rem" }}>
      <ShelterMap
        height={340}
        iframeStyle={{
          borderRadius: "var(--radius-lg)",
          maxWidth: "1200px",
          margin: "0 auto",
          boxShadow: "var(--shadow-md)",
        }}
      />
    </div>
  );
}
