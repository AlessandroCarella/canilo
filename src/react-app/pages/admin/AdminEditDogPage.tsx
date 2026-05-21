import { useParams, useNavigate } from "react-router-dom";

/** Stub for the dog edit page — full pre-populated form planned for a future task. */
export default function AdminEditDogPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  return (
    <main style={{ background: "#f5f0eb", minHeight: "100vh" }}>
      <div style={{ background: "#1e3a5f", padding: "2rem 1.5rem" }}>
        <div style={{ maxWidth: "800px", margin: "0 auto" }}>
          <button
            onClick={() => navigate(-1)}
            style={{
              background: "none",
              border: "none",
              color: "#93c5fd",
              cursor: "pointer",
              fontSize: "0.875rem",
              padding: 0,
              marginBottom: "0.5rem",
              display: "block",
            }}
          >
            ← Gestisci cani
          </button>
          <h1 style={{ color: "#fff", fontWeight: 800, fontSize: "1.75rem", margin: 0 }}>
            Modifica cane
          </h1>
        </div>
      </div>
      <div style={{ maxWidth: "800px", margin: "2rem auto", padding: "0 1.5rem" }}>
        <p style={{ color: "#6b7280" }}>Modifica disponibile prossimamente. (ID: {id})</p>
      </div>
    </main>
  );
}
