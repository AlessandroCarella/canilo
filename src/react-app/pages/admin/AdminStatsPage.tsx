import { useState, useEffect, useMemo } from "react";
import type { CSSProperties } from "react";
import { Link } from "react-router-dom";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  LineChart,
  Line,
  ResponsiveContainer,
} from "recharts";
import type { Dog } from "../../../lib/types";
import type { StatsResponse } from "../../../lib/api";
import { getAllDogs, adminGetStats } from "../../../lib/api";

// ─── Module-level constants ───────────────────────────────────────────────────

// Computed once when the module loads so Date.now() never runs during render.
const LAST_30_DAYS: string[] = Array.from({ length: 30 }, (_, i) => {
  const d = new Date();
  d.setDate(d.getDate() - (29 - i));
  return d.toISOString().slice(0, 10);
});

// ─── Custom hook ──────────────────────────────────────────────────────────────

/**
 * Fetches the dog list and admin stats for the last 30 days in parallel.
 * `from` is 29 days before today so the window is exactly 30 days inclusive.
 * Returns loading and error states alongside the resolved data.
 */
function useStats(): {
  dogs: Dog[];
  stats: StatsResponse | null;
  loading: boolean;
  error: string | null;
} {
  const [dogs, setDogs] = useState<Dog[]>([]);
  const [stats, setStats] = useState<StatsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const today = new Date().toISOString().slice(0, 10);
    const from = new Date(Date.now() - 29 * 86_400_000).toISOString().slice(0, 10);
    Promise.all([getAllDogs(), adminGetStats(from, today)])
      .then(([d, s]) => {
        setDogs(d);
        setStats(s);
      })
      .catch((err: unknown) =>
        setError(err instanceof Error ? err.message : String(err))
      )
      .finally(() => setLoading(false));
  }, []);

  return { dogs, stats, loading, error };
}

// ─── Sub-components ───────────────────────────────────────────────────────────

/**
 * Single KPI metric card with a prominent value, a label below, and an optional
 * secondary line (e.g. dog name) in smaller muted text.
 */
function KpiCard({
  label,
  value,
  sub,
}: {
  label: string;
  value: number;
  sub?: string;
}) {
  const cardStyle: CSSProperties = {
    background: "#fff",
    borderRadius: "12px",
    padding: "1.25rem 1rem",
    boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    textAlign: "center",
    gap: "0.25rem",
  };

  return (
    <div style={cardStyle}>
      <span
        style={{
          fontSize: "2rem",
          fontWeight: 800,
          color: "#1e3a5f",
          lineHeight: 1,
        }}
      >
        {value}
      </span>
      <span style={{ fontSize: "0.75rem", color: "#6b7280", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>
        {label}
      </span>
      {sub && (
        <span style={{ fontSize: "0.75rem", color: "#9ca3af", marginTop: "0.1rem" }}>
          {sub}
        </span>
      )}
    </div>
  );
}

/**
 * Empty state placeholder shown inside chart sections when there is no data yet.
 * Displays a centered Italian message in a muted gray box.
 */
function EmptyChart() {
  const style: CSSProperties = {
    minHeight: "220px",
    background: "#f9fafb",
    borderRadius: "0.5rem",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#9ca3af",
    fontSize: "0.9375rem",
  };

  return <div style={style}>Nessun dato disponibile ancora</div>;
}

/**
 * Static card pointing staff to the Cloudflare dashboard for advanced analytics
 * (traffic sources, geographic distribution, device breakdown) that are not
 * available through KV counters alone.
 */
function CloudflareCard() {
  const cardStyle: CSSProperties = {
    background: "#fff",
    borderRadius: "12px",
    padding: "1.5rem",
    boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
    marginBottom: "1.5rem",
  };

  const btnStyle: CSSProperties = {
    display: "inline-block",
    marginTop: "1rem",
    padding: "0.6rem 1.5rem",
    background: "#1e3a5f",
    color: "#fff",
    fontWeight: 700,
    fontSize: "0.9rem",
    borderRadius: "9999px",
    textDecoration: "none",
    border: "none",
    cursor: "pointer",
  };

  return (
    <div style={cardStyle}>
      <h2 style={{ color: "#1e3a5f", fontWeight: 800, fontSize: "1.1rem", marginTop: 0, marginBottom: "0.5rem" }}>
        Analytics avanzate
      </h2>
      <p style={{ color: "#6b7280", margin: 0, fontSize: "0.9375rem", lineHeight: 1.6 }}>
        Per analytics avanzate (traffico, provenienza geografica, dispositivi),
        accedi alla dashboard Cloudflare. Nella sezione <strong>Analytics → Traffic</strong> trovi
        visitatori unici, paesi di origine e dispositivi utilizzati.
      </p>
      <a
        href="https://dash.cloudflare.com"
        target="_blank"
        rel="noopener noreferrer"
        style={btnStyle}
      >
        Apri Cloudflare Dashboard →
      </a>
    </div>
  );
}

// ─── CSV export helper ────────────────────────────────────────────────────────

/**
 * Builds a CSV file client-side from the loaded dog list and stats data,
 * then triggers a browser download. No extra API call is made.
 *
 * Columns: Nome, Razza, Stato, Data aggiunta, Visite, Contatti WhatsApp
 *
 * @param dogs - Full dog list.
 * @param stats - Admin stats response containing views and contacts.
 * @param dogViewTotals - Pre-computed per-dog page-view totals (keyed by dog id).
 */
function exportCSV(
  dogs: Dog[],
  stats: StatsResponse | null,
  dogViewTotals: Record<string, number>
): void {
  const headers = ["Nome", "Razza", "Stato", "Data aggiunta", "Visite", "Contatti WhatsApp"];

  const rows = dogs.map((dog) => [
    dog.name,
    dog.breed,
    dog.status,
    dog.arrivalDate,
    dogViewTotals[dog.id] ?? 0,
    stats?.contacts[dog.id] ?? 0,
  ]);

  const csv = [headers, ...rows]
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
    .join("\n");

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "canilo-statistiche.csv";
  link.click();
  URL.revokeObjectURL(url);
}

// ─── Page component ───────────────────────────────────────────────────────────

/**
 * Admin statistics dashboard (`/admin/statistiche`).
 *
 * Fetches dog list and 30-day stats in parallel on mount. Displays:
 * - 7 KPI cards (status counts, contact/view totals, top dog)
 * - Horizontal bar chart of top 5 most-contacted dogs (recharts)
 * - Line chart of daily page views over the last 30 days (recharts)
 * - Cloudflare Analytics link block
 * - CSV export button
 */
export default function AdminStatsPage() {
  const { dogs, stats, loading, error } = useStats();

  // ── Derived values ──────────────────────────────────────────────────────────

  const disponibili = dogs.filter((d) => d.status === "disponibile").length;
  const riservati   = dogs.filter((d) => d.status === "riservato").length;
  const adottati    = dogs.filter((d) => d.status === "adottato").length;

  const totalContacts = stats
    ? Object.values(stats.contacts).reduce((s, n) => s + n, 0)
    : 0;

  const totalViews = stats
    ? Object.values(stats.views).reduce(
        (sum, day) => sum + Object.values(day).reduce((s, n) => s + n, 0),
        0
      )
    : 0;

  // Per-dog page-view totals — page keys are "/cani/{id}"
  const dogViewTotals: Record<string, number> = {};
  if (stats) {
    for (const dayViews of Object.values(stats.views)) {
      for (const [page, count] of Object.entries(dayViews)) {
        if (page.startsWith("/cani/")) {
          const id = page.slice(6);
          dogViewTotals[id] = (dogViewTotals[id] ?? 0) + count;
        }
      }
    }
  }

  const mostViewedEntry = Object.entries(dogViewTotals).sort((a, b) => b[1] - a[1])[0];
  const mostViewed = mostViewedEntry
    ? {
        name: dogs.find((d) => d.id === mostViewedEntry[0])?.name ?? "—",
        count: mostViewedEntry[1],
      }
    : null;

  // Sorted by WhatsApp contacts (excluding "general" pseudo-entry)
  const dogContacts = dogs
    .map((d) => ({ name: d.name, id: d.id, contatti: stats?.contacts[d.id] ?? 0 }))
    .sort((a, b) => b.contatti - a.contatti);

  const mostContacted = dogContacts[0]?.contatti > 0 ? dogContacts[0] : null;
  const top5 = dogContacts.slice(0, 5);

  // 30-day line chart — fill missing dates with 0, label as MM-DD
  const dailyViews = useMemo(
    () =>
      LAST_30_DAYS.map((full) => ({
        date: full.slice(5),
        visite: Object.values(stats?.views[full] ?? {}).reduce((s, n) => s + n, 0),
      })),
    [stats]
  );

  // ── Styles ──────────────────────────────────────────────────────────────────

  const sectionCard: CSSProperties = {
    background: "#fff",
    borderRadius: "12px",
    padding: "1.5rem",
    marginBottom: "1.5rem",
    boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
  };

  const sectionTitle: CSSProperties = {
    color: "#1e3a5f",
    fontWeight: 800,
    fontSize: "1.1rem",
    marginTop: 0,
    marginBottom: "1rem",
  };

  // ── Render ──────────────────────────────────────────────────────────────────

  return (
    <main style={{ background: "#f5f0eb", minHeight: "100vh" }}>
      {/* Header */}
      <div style={{ background: "#1e3a5f", padding: "2rem 1.5rem" }}>
        <div style={{ maxWidth: "900px", margin: "0 auto" }}>
          <Link
            to="/admin"
            style={{ color: "#93c5fd", fontSize: "0.875rem", textDecoration: "none" }}
          >
            ← Admin
          </Link>
          <h1
            style={{
              color: "#fff",
              fontWeight: 800,
              fontSize: "1.75rem",
              margin: "0.5rem 0 0",
            }}
          >
            Statistiche
          </h1>
        </div>
      </div>

      {/* Content */}
      <div style={{ maxWidth: "900px", margin: "0 auto", padding: "2rem 1.5rem" }}>
        {loading ? (
          <p style={{ textAlign: "center", color: "#6b7280" }}>Caricamento…</p>
        ) : error ? (
          <p style={{ color: "#dc2626", textAlign: "center" }}>{error}</p>
        ) : (
          <>
            {/* 1. KPI strip */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))",
                gap: "1rem",
                marginBottom: "2rem",
              }}
            >
              <KpiCard label="Disponibili" value={disponibili} />
              <KpiCard label="Riservati" value={riservati} />
              <KpiCard label="Adottati" value={adottati} />
              <KpiCard label="Contatti WhatsApp" value={totalContacts} />
              <KpiCard label="Visite (30 gg)" value={totalViews} />
              <KpiCard
                label="Cane più visto"
                value={mostViewed?.count ?? 0}
                sub={mostViewed?.name}
              />
              <KpiCard
                label="Cane più richiesto"
                value={mostContacted?.contatti ?? 0}
                sub={mostContacted?.name}
              />
            </div>

            {/* 2. Top 5 contattati — horizontal bar chart */}
            <div style={sectionCard}>
              <h2 style={sectionTitle}>Top 5 cani più contattati</h2>
              {top5.every((d) => d.contatti === 0) ? (
                <EmptyChart />
              ) : (
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart
                    data={top5}
                    layout="vertical"
                    margin={{ top: 0, right: 16, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                    <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12 }} />
                    <YAxis
                      dataKey="name"
                      type="category"
                      width={90}
                      tick={{ fontSize: 12 }}
                    />
                    <Tooltip />
                    <Bar dataKey="contatti" fill="#25d366" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>

            {/* 3. Visite giornaliere — line chart */}
            <div style={sectionCard}>
              <h2 style={sectionTitle}>Visite giornaliere (ultimi 30 giorni)</h2>
              {dailyViews.every((d) => d.visite === 0) ? (
                <EmptyChart />
              ) : (
                <ResponsiveContainer width="100%" height={220}>
                  <LineChart
                    data={dailyViews}
                    margin={{ top: 0, right: 16, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" tick={{ fontSize: 11 }} interval={4} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Line
                      type="monotone"
                      dataKey="visite"
                      stroke="#1e3a5f"
                      strokeWidth={2}
                      dot={false}
                      activeDot={{ r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>

            {/* 4. Cloudflare Analytics */}
            <CloudflareCard />

            {/* 5. Export CSV */}
            <div style={{ textAlign: "center", marginTop: "0.5rem", marginBottom: "2rem" }}>
              <button
                onClick={() => exportCSV(dogs, stats, dogViewTotals)}
                style={{
                  padding: "0.75rem 2rem",
                  background: "#1e3a5f",
                  color: "#fff",
                  fontWeight: 700,
                  fontSize: "0.9375rem",
                  borderRadius: "9999px",
                  border: "none",
                  cursor: "pointer",
                  boxShadow: "0 2px 8px rgba(30,58,95,0.25)",
                }}
              >
                Esporta dati CSV
              </button>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
