import { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { listUsers, createUser, changePassword, deleteAdminUser } from "../../../lib/api";

function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div
      style={{
        background: "#fff",
        border: "1px solid #e5e7eb",
        borderRadius: "0.75rem",
        padding: "1.75rem",
        marginBottom: "1.5rem",
      }}
    >
      <h2
        style={{
          fontFamily: "var(--font-display)",
          fontWeight: 700,
          fontSize: "1.125rem",
          color: "#1e3a5f",
          margin: "0 0 1.25rem",
        }}
      >
        {title}
      </h2>
      {children}
    </div>
  );
}

function FieldGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: "1rem" }}>
      <label
        style={{
          display: "block",
          fontSize: "0.8125rem",
          fontWeight: 600,
          color: "#374151",
          marginBottom: "0.375rem",
          fontFamily: "var(--font-sans)",
        }}
      >
        {label}
      </label>
      {children}
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "0.5rem 0.75rem",
  border: "1px solid #d1d5db",
  borderRadius: "0.5rem",
  fontSize: "0.9rem",
  boxSizing: "border-box",
  fontFamily: "var(--font-sans)",
};

export default function AdminUsersPage() {
  const { username, isAdmin } = useAuth();

  // Change password state
  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [pwMsg, setPwMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [pwLoading, setPwLoading] = useState(false);

  // Create user state (admin only)
  const [newUsername, setNewUsername] = useState("");
  const [newUserPw, setNewUserPw] = useState("");
  const [createMsg, setCreateMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [createLoading, setCreateLoading] = useState(false);

  // User list (admin only)
  const [users, setUsers] = useState<string[]>([]);
  const [deletingUser, setDeletingUser] = useState<string | null>(null);

  useEffect(() => {
    if (isAdmin) {
      listUsers().then(setUsers).catch(() => {});
    }
  }, [isAdmin]);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPw !== confirmPw) {
      setPwMsg({ type: "err", text: "Le nuove password non coincidono" });
      return;
    }
    if (newPw.length < 4) {
      setPwMsg({ type: "err", text: "La password deve essere di almeno 4 caratteri" });
      return;
    }
    setPwLoading(true);
    setPwMsg(null);
    try {
      await changePassword(username!, currentPw, newPw);
      setPwMsg({ type: "ok", text: "Password aggiornata con successo" });
      setCurrentPw("");
      setNewPw("");
      setConfirmPw("");
    } catch (err) {
      setPwMsg({ type: "err", text: err instanceof Error ? err.message : "Errore" });
    } finally {
      setPwLoading(false);
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newUserPw.length < 4) {
      setCreateMsg({ type: "err", text: "La password deve essere di almeno 4 caratteri" });
      return;
    }
    setCreateLoading(true);
    setCreateMsg(null);
    try {
      await createUser(newUsername, newUserPw);
      setCreateMsg({ type: "ok", text: `Utente "${newUsername}" creato` });
      setNewUsername("");
      setNewUserPw("");
      const updated = await listUsers();
      setUsers(updated);
    } catch (err) {
      setCreateMsg({ type: "err", text: err instanceof Error ? err.message : "Errore" });
    } finally {
      setCreateLoading(false);
    }
  };

  const handleDeleteUser = async (target: string) => {
    if (!confirm(`Eliminare l'utente "${target}"? L'operazione non è reversibile.`)) return;
    setDeletingUser(target);
    try {
      await deleteAdminUser(target);
      setUsers((prev) => prev.filter((u) => u !== target));
    } catch (err) {
      alert(err instanceof Error ? err.message : "Errore durante l'eliminazione");
    } finally {
      setDeletingUser(null);
    }
  };

  const msgStyle = (type: "ok" | "err"): React.CSSProperties => ({
    fontSize: "0.875rem",
    padding: "0.625rem 0.875rem",
    borderRadius: "0.5rem",
    margin: "0.75rem 0 0",
    fontFamily: "var(--font-sans)",
    background: type === "ok" ? "#f0fdf4" : "#fef2f2",
    color: type === "ok" ? "#15803d" : "#dc2626",
    border: `1px solid ${type === "ok" ? "#bbf7d0" : "#fecaca"}`,
  });

  return (
    <div style={{ maxWidth: "640px" }}>
      <h1
        style={{
          fontFamily: "var(--font-display)",
          color: "#1e3a5f",
          fontWeight: 700,
          fontSize: "1.625rem",
          margin: "0 0 1.75rem",
        }}
      >
        Gestione utenti
      </h1>

      <SectionCard title="Cambia la tua password">
        <form onSubmit={handleChangePassword}>
          <FieldGroup label="Password attuale">
            <input
              type="password"
              value={currentPw}
              onChange={(e) => setCurrentPw(e.target.value)}
              required
              autoComplete="current-password"
              style={inputStyle}
            />
          </FieldGroup>
          <FieldGroup label="Nuova password">
            <input
              type="password"
              value={newPw}
              onChange={(e) => setNewPw(e.target.value)}
              required
              autoComplete="new-password"
              style={inputStyle}
            />
          </FieldGroup>
          <FieldGroup label="Conferma nuova password">
            <input
              type="password"
              value={confirmPw}
              onChange={(e) => setConfirmPw(e.target.value)}
              required
              autoComplete="new-password"
              style={inputStyle}
            />
          </FieldGroup>
          {pwMsg && <p style={msgStyle(pwMsg.type)}>{pwMsg.text}</p>}
          <button
            type="submit"
            disabled={pwLoading}
            style={{
              marginTop: "1rem",
              background: "#1e3a5f",
              color: "#fff",
              fontWeight: 600,
              fontSize: "0.875rem",
              padding: "0.625rem 1.5rem",
              borderRadius: "0.5rem",
              border: "none",
              cursor: pwLoading ? "not-allowed" : "pointer",
              opacity: pwLoading ? 0.7 : 1,
              fontFamily: "var(--font-sans)",
            }}
          >
            {pwLoading ? "Salvataggio…" : "Aggiorna password"}
          </button>
        </form>
      </SectionCard>

      {isAdmin && (
        <>
          <SectionCard title="Utenti registrati">
            {users.length === 0 ? (
              <p style={{ color: "#6b7280", fontSize: "0.875rem", fontFamily: "var(--font-sans)" }}>
                Nessun utente trovato.
              </p>
            ) : (
              <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                {users.map((u) => (
                  <li
                    key={u}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "0.625rem 0.875rem",
                      background: "#f9fafb",
                      borderRadius: "0.5rem",
                      border: "1px solid #e5e7eb",
                    }}
                  >
                    <span
                      style={{
                        fontFamily: "var(--font-sans)",
                        fontWeight: u === "admin" ? 700 : 400,
                        fontSize: "0.9rem",
                        color: "#111827",
                      }}
                    >
                      {u}
                      {u === "admin" && (
                        <span style={{ marginLeft: "0.5rem", fontSize: "0.75rem", color: "#6b7280", fontWeight: 400 }}>
                          (superadmin)
                        </span>
                      )}
                    </span>
                    {u !== "admin" && u !== username && (
                      <button
                        onClick={() => handleDeleteUser(u)}
                        disabled={deletingUser === u}
                        style={{
                          background: "transparent",
                          color: "#dc2626",
                          border: "1px solid #fecaca",
                          borderRadius: "0.375rem",
                          padding: "0.25rem 0.75rem",
                          fontSize: "0.8125rem",
                          fontWeight: 600,
                          cursor: deletingUser === u ? "not-allowed" : "pointer",
                          opacity: deletingUser === u ? 0.5 : 1,
                          fontFamily: "var(--font-sans)",
                        }}
                      >
                        {deletingUser === u ? "…" : "Elimina"}
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </SectionCard>

          <SectionCard title="Crea nuovo utente">
            <form onSubmit={handleCreateUser}>
              <FieldGroup label="Username">
                <input
                  type="text"
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value.toLowerCase().replace(/\s/g, ""))}
                  required
                  pattern="[a-z0-9_-]+"
                  title="Solo lettere minuscole, numeri, trattini e underscore"
                  style={inputStyle}
                />
              </FieldGroup>
              <FieldGroup label="Password">
                <input
                  type="password"
                  value={newUserPw}
                  onChange={(e) => setNewUserPw(e.target.value)}
                  required
                  autoComplete="new-password"
                  style={inputStyle}
                />
              </FieldGroup>
              {createMsg && <p style={msgStyle(createMsg.type)}>{createMsg.text}</p>}
              <button
                type="submit"
                disabled={createLoading}
                style={{
                  marginTop: "1rem",
                  background: "#2563eb",
                  color: "#fff",
                  fontWeight: 600,
                  fontSize: "0.875rem",
                  padding: "0.625rem 1.5rem",
                  borderRadius: "0.5rem",
                  border: "none",
                  cursor: createLoading ? "not-allowed" : "pointer",
                  opacity: createLoading ? 0.7 : 1,
                  fontFamily: "var(--font-sans)",
                }}
              >
                {createLoading ? "Creazione…" : "Crea utente"}
              </button>
            </form>
          </SectionCard>
        </>
      )}
    </div>
  );
}
