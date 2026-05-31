import { useState } from "react";
import { downloadBackup } from "../../../lib/client/api";

export default function AdminBackupPage() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function handleBackup() {
    setBusy(true);
    setError(null);
    setDone(false);
    try {
      const blob = await downloadBackup();
      const filename = `canilo-backup-${new Date().toISOString().slice(0, 10)}.zip`;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setDone(true);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main style={{ maxWidth: "640px", margin: "0 auto", padding: "2rem 1rem" }}>
      <h1 style={{ color: "#1e3a5f", fontWeight: 800, fontSize: "1.5rem", marginTop: 0, marginBottom: "0.5rem" }}>
        Backup
      </h1>
      <p style={{ color: "#6b7280", fontSize: "0.9375rem", marginBottom: "2rem" }}>
        Scarica un archivio ZIP con tutti i dati del rifugio: profili degli
        animali, foto e statistiche.
      </p>

      <div
        style={{
          background: "#fff",
          borderRadius: "12px",
          padding: "1.5rem",
          boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
          marginBottom: "1.5rem",
        }}
      >
        <h2 style={{ color: "#1e3a5f", fontWeight: 700, fontSize: "1rem", marginTop: 0, marginBottom: "1rem" }}>
          Contenuto dell'archivio
        </h2>
        <ul style={{ margin: 0, paddingLeft: "1.25rem", color: "#374151", fontSize: "0.9rem", lineHeight: 1.8 }}>
          <li><code>animals/dogs/dogs.json</code> — profili di tutti i cani</li>
          <li><code>animals/dogs/{"{nome}"}/</code> — foto di ogni cane</li>
          <li><code>animals/cats/cats.json</code> — profili di tutti i gatti</li>
          <li><code>animals/cats/{"{nome}"}/</code> — foto di ogni gatto</li>
          <li><code>statistiche.xlsx</code> — statistiche complete (dall'inizio ad oggi)</li>
        </ul>
      </div>

      <div style={{ textAlign: "center" }}>
        <button
          onClick={handleBackup}
          disabled={busy}
          style={{
            padding: "0.75rem 2.5rem",
            background: busy ? "#94a3b8" : "#1e3a5f",
            color: "#fff",
            fontWeight: 700,
            fontSize: "1rem",
            borderRadius: "9999px",
            border: "none",
            cursor: busy ? "not-allowed" : "pointer",
            boxShadow: "0 2px 8px rgba(30,58,95,0.25)",
          }}
        >
          {busy ? "Generazione backup…" : "Scarica backup"}
        </button>

        {done && !error && (
          <p style={{ color: "#16a34a", fontSize: "0.875rem", marginTop: "0.75rem" }}>
            Backup scaricato correttamente.
          </p>
        )}
        {error && (
          <p style={{ color: "#dc2626", fontSize: "0.875rem", marginTop: "0.75rem" }}>{error}</p>
        )}
      </div>
    </main>
  );
}
