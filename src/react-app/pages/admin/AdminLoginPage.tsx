import { useState } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

export default function AdminLoginPage() {
  const { auth, login } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (auth.status === "loading") return null;
  if (auth.status === "authenticated") return <Navigate to="/admin" replace />;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(username, password);
      navigate("/admin", { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login fallito");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#f3f4f6",
      }}
    >
      <div
        style={{
          background: "#fff",
          borderRadius: "0.75rem",
          padding: "2.5rem",
          width: "100%",
          maxWidth: "380px",
          boxShadow: "0 4px 32px rgba(0,0,0,0.10)",
          border: "1px solid #e5e7eb",
        }}
      >
        <h1
          style={{
            fontFamily: "var(--font-display)",
            color: "#1e3a5f",
            fontWeight: 700,
            fontSize: "1.625rem",
            margin: "0 0 0.375rem",
          }}
        >
          Area admin
        </h1>
        <p
          style={{
            color: "#6b7280",
            fontSize: "0.875rem",
            margin: "0 0 2rem",
            fontFamily: "var(--font-sans)",
          }}
        >
          Canile Sanitario Bari
        </p>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
          <div>
            <label
              htmlFor="username"
              style={{
                display: "block",
                fontSize: "0.8125rem",
                fontWeight: 600,
                color: "#374151",
                marginBottom: "0.375rem",
                fontFamily: "var(--font-sans)",
              }}
            >
              Username
            </label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              autoComplete="username"
              style={{
                width: "100%",
                padding: "0.625rem 0.875rem",
                border: "1px solid #d1d5db",
                borderRadius: "0.5rem",
                fontSize: "0.9375rem",
                boxSizing: "border-box" as const,
                outline: "none",
                fontFamily: "var(--font-sans)",
              }}
            />
          </div>

          <div>
            <label
              htmlFor="password"
              style={{
                display: "block",
                fontSize: "0.8125rem",
                fontWeight: 600,
                color: "#374151",
                marginBottom: "0.375rem",
                fontFamily: "var(--font-sans)",
              }}
            >
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              style={{
                width: "100%",
                padding: "0.625rem 0.875rem",
                border: "1px solid #d1d5db",
                borderRadius: "0.5rem",
                fontSize: "0.9375rem",
                boxSizing: "border-box" as const,
                outline: "none",
                fontFamily: "var(--font-sans)",
              }}
            />
          </div>

          {error && (
            <p
              style={{
                color: "#dc2626",
                fontSize: "0.875rem",
                margin: 0,
                fontFamily: "var(--font-sans)",
                background: "#fef2f2",
                padding: "0.625rem 0.875rem",
                borderRadius: "0.5rem",
                border: "1px solid #fecaca",
              }}
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            style={{
              background: "#1e3a5f",
              color: "#fff",
              fontWeight: 700,
              fontSize: "0.9375rem",
              padding: "0.75rem",
              borderRadius: "0.5rem",
              border: "none",
              cursor: submitting ? "not-allowed" : "pointer",
              opacity: submitting ? 0.7 : 1,
              fontFamily: "var(--font-sans)",
              letterSpacing: "0.01em",
            }}
          >
            {submitting ? "Accesso in corso…" : "Accedi"}
          </button>
        </form>
      </div>
    </main>
  );
}
