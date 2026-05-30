import { useState, useEffect, useMemo } from "react";
import type { CSSProperties } from "react";
import { Link } from "react-router-dom";
import * as XLSX from "xlsx";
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

const TODAY = new Date().toISOString().slice(0, 10);

function fmtDate(iso: string): string {
  const [y, m, d] = iso.split("-");
  return `${d}-${m}-${y}`;
}

function daysAgoStr(n: number): string {
  return new Date(Date.now() - n * 86_400_000).toISOString().slice(0, 10);
}

function buildDateRange(from: string, to: string): string[] {
  const dates: string[] = [];
  const cur = new Date(from);
  const end = new Date(to);
  while (cur <= end) {
    dates.push(cur.toISOString().slice(0, 10));
    cur.setUTCDate(cur.getUTCDate() + 1);
  }
  return dates;
}

// ─── Custom hook ──────────────────────────────────────────────────────────────

function useStats(
  from: string,
  to: string
): { dogs: Dog[]; stats: StatsResponse | null; loading: boolean; error: string | null } {
  const [dogs, setDogs] = useState<Dog[]>([]);
  const [stats, setStats] = useState<StatsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    Promise.all([getAllDogs(), adminGetStats(from, to)])
      .then(([d, s]) => {
        setDogs(d);
        setStats(s);
      })
      .catch((err: unknown) =>
        setError(err instanceof Error ? err.message : String(err))
      )
      .finally(() => setLoading(false));
  }, [from, to]);

  return { dogs, stats, loading, error };
}

// ─── Sub-components ───────────────────────────────────────────────────────────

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
      <span
        style={{
          fontSize: "0.75rem",
          color: "#6b7280",
          fontWeight: 600,
          textTransform: "uppercase",
          letterSpacing: "0.05em",
        }}
      >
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
      <h2
        style={{
          color: "#1e3a5f",
          fontWeight: 800,
          fontSize: "1.1rem",
          marginTop: 0,
          marginBottom: "0.5rem",
        }}
      >
        Analytics avanzate
      </h2>
      <p
        style={{
          color: "#6b7280",
          margin: 0,
          fontSize: "0.9375rem",
          lineHeight: 1.6,
        }}
      >
        Per analytics avanzate (traffico, provenienza geografica, dispositivi), accedi alla
        dashboard Cloudflare. Nella sezione <strong>Analytics → Traffic</strong> trovi visitatori
        unici, paesi di origine e dispositivi utilizzati.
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

// ─── Excel export helper ──────────────────────────────────────────────────────

function exportExcel(
  dogs: Dog[],
  stats: StatsResponse | null,
  dogViewTotals: Record<string, number>,
  dailyViews: { date: string; visite: number; visitatori: number }[],
  dateRange: string[],
  fromInput: string,
  toInput: string,
  disponibili: number,
  riservati: number,
  adottati: number,
  totalContacts: number
): void {
  const wb = XLSX.utils.book_new();

  // Sheet 1 — Riepilogo
  const totalVisite = dailyViews.reduce((s, d) => s + d.visite, 0);
  const totalVisitatori = dailyViews.reduce((s, d) => s + d.visitatori, 0);
  const summaryData = [
    ["Periodo", `${fmtDate(fromInput)} → ${fmtDate(toInput)}`],
    ["Giorni", dateRange.length],
    [],
    ["Animali disponibili", disponibili],
    ["Animali riservati", riservati],
    ["Animali adottati", adottati],
    [],
    ["Pagine visitate (totale periodo)", totalVisite],
    ["Visitatori unici (totale periodo)", totalVisitatori],
    ["Clic sul bottone contatta (totale periodo)", totalContacts],
  ];
  const wsRiepilogo = XLSX.utils.aoa_to_sheet(summaryData);
  wsRiepilogo["!cols"] = [{ wch: 42 }, { wch: 24 }];
  XLSX.utils.book_append_sheet(wb, wsRiepilogo, "Riepilogo");

  // Sheet 2 — Visite giornaliere
  const dailyHeaders = ["Data", "Pagine visitate", "Visitatori unici"];
  const dailyRows = dailyViews.map((d) => [d.date, d.visite, d.visitatori]);
  const wsDaily = XLSX.utils.aoa_to_sheet([dailyHeaders, ...dailyRows]);
  wsDaily["!cols"] = [{ wch: 12 }, { wch: 18 }, { wch: 18 }];
  XLSX.utils.book_append_sheet(wb, wsDaily, "Visite giornaliere");

  // Sheets 3 & 4 — Cani / Gatti
  const animalHeaders = [
    "Nome",
    "Razza",
    "Sesso",
    "Anni",
    "Mesi aggiuntivi",
    "Taglia",
    "Fascia d'età",
    "Stato",
    "Vaccinato",
    "Sterilizzato",
    "Microchippato",
    "Tag personalità",
    "Descrizione",
    "Data arrivo",
    "Data creazione",
    "Ultimo aggiornamento",
    "Visite nel periodo",
    "Clic contatta nel periodo",
    "Data ultima prenotazione",
    "Data ultima adozione",
    "Storico stati completo",
  ];
  const animalCols = [
    { wch: 18 }, { wch: 20 }, { wch: 10 }, { wch: 6 },
    { wch: 18 }, { wch: 10 }, { wch: 14 }, { wch: 14 }, { wch: 12 },
    { wch: 14 }, { wch: 14 }, { wch: 30 }, { wch: 40 }, { wch: 14 },
    { wch: 18 }, { wch: 22 }, { wch: 20 }, { wch: 26 },
    { wch: 24 }, { wch: 20 }, { wch: 60 },
  ];
  function animalToRow(dog: Dog) {
    const history = dog.statusHistory ?? [];
    const lastReserved = [...history].reverse().find((e) => e.status === "riservato");
    const lastAdopted = [...history].reverse().find((e) => e.status === "adottato");
    const historyStr = history
      .map((e) => `${e.status} ${fmtDate(e.changedAt.slice(0, 10))} ${e.changedAt.slice(11, 16)}`)
      .join(" → ");
    return [
      dog.name,
      dog.breed,
      dog.sex === "M" ? "Maschio" : "Femmina",
      dog.ageYears,
      dog.ageMonths,
      dog.size,
      dog.ageCategory,
      dog.status,
      dog.isVaccinated ? "Sì" : "No",
      dog.isSterilized ? "Sì" : "No",
      dog.isMicrochipped ? "Sì" : "No",
      dog.personalityTags.join(", "),
      dog.description,
      fmtDate(dog.arrivalDate),
      fmtDate(dog.createdAt.slice(0, 10)),
      fmtDate(dog.updatedAt.slice(0, 10)),
      dogViewTotals[dog.id] ?? 0,
      stats?.contacts[dog.id] ?? 0,
      lastReserved ? fmtDate(lastReserved.changedAt.slice(0, 10)) : "",
      lastAdopted ? fmtDate(lastAdopted.changedAt.slice(0, 10)) : "",
      historyStr,
    ];
  }
  const wsCani = XLSX.utils.aoa_to_sheet([
    animalHeaders,
    ...dogs.filter((d) => d.animal !== "gatto").map(animalToRow),
  ]);
  wsCani["!cols"] = animalCols;
  XLSX.utils.book_append_sheet(wb, wsCani, "Cani");

  const wsGatti = XLSX.utils.aoa_to_sheet([
    animalHeaders,
    ...dogs.filter((d) => d.animal === "gatto").map(animalToRow),
  ]);
  wsGatti["!cols"] = animalCols;
  XLSX.utils.book_append_sheet(wb, wsGatti, "Gatti");

  XLSX.writeFile(wb, "canilo-statistiche.xlsx");
}

// ─── Page component ───────────────────────────────────────────────────────────

const PRESETS: { label: string; days: number }[] = [
  { label: "7 gg", days: 7 },
  { label: "30 gg", days: 30 },
  { label: "90 gg", days: 90 },
];

export default function AdminStatsPage() {
  const defaultFrom = daysAgoStr(29);

  const [fromInput, setFromInput] = useState(defaultFrom);
  const [toInput, setToInput] = useState(TODAY);
  const [activePreset, setActivePreset] = useState<number | null>(30);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler);
  }, []);

  const { dogs, stats, loading, error } = useStats(fromInput, toInput);

  function applyRange(from: string, to: string, preset: number | null = null) {
    setFromInput(from);
    setToInput(to);
    setActivePreset(preset);
  }

  // ── Derived values ──────────────────────────────────────────────────────────

  const disponibili = dogs.filter((d) => d.status === "disponibile").length;
  const riservati = dogs.filter((d) => d.status === "riservato").length;
  const adottati = dogs.filter((d) => d.status === "adottato").length;

  const totalContacts = stats
    ? Object.values(stats.contacts).reduce((s, n) => s + n, 0)
    : 0;

  const dogViewTotals = useMemo<Record<string, number>>(() => {
    const totals: Record<string, number> = {};
    if (!stats) return totals;
    for (const dayViews of Object.values(stats.views)) {
      for (const [page, count] of Object.entries(dayViews)) {
        if (page.startsWith("/adotta/") || page.startsWith("/animali/") || page.startsWith("/cani/")) {
          const id = page.startsWith("/adotta/") ? page.slice(8) : page.startsWith("/animali/") ? page.slice(9) : page.slice(6);
          totals[id] = (totals[id] ?? 0) + count;
        }
      }
    }
    return totals;
  }, [stats]);

  const dogContacts = dogs
    .map((d) => ({ name: d.name, id: d.id, contatti: stats?.contacts[d.id] ?? 0 }))
    .sort((a, b) => b.contatti - a.contatti);

  const top5Contacted = dogContacts.slice(0, 5);

  const top5Viewed = useMemo(
    () =>
      dogs
        .map((d) => ({ name: d.name, visite: dogViewTotals[d.id] ?? 0 }))
        .sort((a, b) => b.visite - a.visite)
        .slice(0, 5),
    [dogs, dogViewTotals]
  );

  const dateRange = useMemo(
    () => buildDateRange(fromInput, toInput),
    [fromInput, toInput]
  );

  const dailyViews = useMemo(
    () =>
      dateRange.map((full) => ({
        date: `${full.slice(8)}-${full.slice(5, 7)}`,
        visite: Object.values(stats?.views[full] ?? {}).reduce((s, n) => s + n, 0),
        visitatori: stats?.uniqueVisitors?.[full] ?? 0,
      })),
    [stats, dateRange]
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
        {/* Filter panel */}
        <div
          style={{
            ...sectionCard,
            marginBottom: "1.5rem",
            padding: "1.25rem 1.5rem",
          }}
        >
          <h2 style={{ ...sectionTitle, marginBottom: "0.75rem" }}>Filtri</h2>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "flex-end",
              gap: "1rem",
            }}
          >
            {/* Date range inputs */}
            <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
              <label style={{ fontSize: "0.75rem", color: "#6b7280", fontWeight: 600 }}>
                Da
              </label>
              <input
                type="date"
                value={fromInput}
                max={toInput}
                onChange={(e) => {
                  setFromInput(e.target.value);
                  setActivePreset(null);
                }}
                style={{
                  padding: "0.45rem 0.75rem",
                  border: "1px solid #d1d5db",
                  borderRadius: "8px",
                  fontSize: "0.875rem",
                  color: "#1e3a5f",
                  background: "#fff",
                }}
              />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
              <label style={{ fontSize: "0.75rem", color: "#6b7280", fontWeight: 600 }}>
                A
              </label>
              <input
                type="date"
                value={toInput}
                min={fromInput}
                max={TODAY}
                onChange={(e) => {
                  setToInput(e.target.value);
                  setActivePreset(null);
                }}
                style={{
                  padding: "0.45rem 0.75rem",
                  border: "1px solid #d1d5db",
                  borderRadius: "8px",
                  fontSize: "0.875rem",
                  color: "#1e3a5f",
                  background: "#fff",
                }}
              />
            </div>
            {/* Preset buttons */}
            <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
              {PRESETS.map(({ label, days }) => (
                <button
                  key={days}
                  onClick={() => applyRange(daysAgoStr(days - 1), TODAY, days)}
                  style={{
                    padding: "0.45rem 1rem",
                    borderRadius: "9999px",
                    border: "none",
                    fontSize: "0.8125rem",
                    fontWeight: 700,
                    cursor: "pointer",
                    background: activePreset === days ? "#1e3a5f" : "#e5e7eb",
                    color: activePreset === days ? "#fff" : "#374151",
                    transition: "background 0.15s",
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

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
              <KpiCard
                label="Hanno cliccato sul bottone contatta"
                value={totalContacts}
              />
            </div>

            {/* 2. Top 5 più visti — horizontal bar chart */}
            <div style={sectionCard}>
              <h2 style={sectionTitle}>Top 5 cani più visti</h2>
              {top5Viewed.every((d) => d.visite === 0) ? (
                <EmptyChart />
              ) : (
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart
                    data={top5Viewed}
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
                    <Bar dataKey="visite" fill="#1e3a5f" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>

            {/* 3. Top 5 contattati — horizontal bar chart */}
            <div style={sectionCard}>
              <h2 style={sectionTitle}>Top 5 cani — hanno cliccato sul bottone contatta</h2>
              {top5Contacted.every((d) => d.contatti === 0) ? (
                <EmptyChart />
              ) : (
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart
                    data={top5Contacted}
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

            {/* 4. Visitatori unici giornalieri — line chart */}
            <div style={sectionCard}>
              <div style={{ display: "flex", flexDirection: isMobile ? "column" : "row", justifyContent: "space-between", alignItems: isMobile ? "flex-start" : "baseline", gap: "0.25rem", marginBottom: "1rem" }}>
                <h2 style={{ ...sectionTitle, marginBottom: 0 }}>
                  Visitatori unici ({fmtDate(fromInput)} → {fmtDate(toInput)})
                </h2>
                <span style={{ fontSize: "1.25rem", fontWeight: 800, color: "#0d7c5f" }}>
                  Totale: {dailyViews.reduce((s, d) => s + d.visitatori, 0)}
                </span>
              </div>
              {dailyViews.every((d) => d.visitatori === 0) ? (
                <EmptyChart />
              ) : (
                <ResponsiveContainer width="100%" height={220}>
                  <LineChart
                    data={dailyViews}
                    margin={{ top: 0, right: 16, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      dataKey="date"
                      tick={{ fontSize: 11, angle: isMobile ? -90 : 0, textAnchor: isMobile ? "end" : "middle" }}
                      interval={Math.max(1, Math.floor(dateRange.length / 10))}
                      height={isMobile ? 60 : 30}
                    />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Line
                      type="monotone"
                      dataKey="visitatori"
                      stroke="#0d7c5f"
                      strokeWidth={2}
                      dot={false}
                      activeDot={{ r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>

            {/* 5. Pagine visitate al giorno — line chart */}
            <div style={sectionCard}>
              <div style={{ display: "flex", flexDirection: isMobile ? "column" : "row", justifyContent: "space-between", alignItems: isMobile ? "flex-start" : "baseline", gap: "0.25rem", marginBottom: "1rem" }}>
                <h2 style={{ ...sectionTitle, marginBottom: 0 }}>
                  Pagine visitate al giorno ({fmtDate(fromInput)} → {fmtDate(toInput)})
                </h2>
                <span style={{ fontSize: "1.25rem", fontWeight: 800, color: "#1e3a5f" }}>
                  Totale: {dailyViews.reduce((s, d) => s + d.visite, 0)}
                </span>
              </div>
              {dailyViews.every((d) => d.visite === 0) ? (
                <EmptyChart />
              ) : (
                <ResponsiveContainer width="100%" height={220}>
                  <LineChart
                    data={dailyViews}
                    margin={{ top: 0, right: 16, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      dataKey="date"
                      tick={{ fontSize: 11, angle: isMobile ? -90 : 0, textAnchor: isMobile ? "end" : "middle" }}
                      interval={Math.max(1, Math.floor(dateRange.length / 10))}
                      height={isMobile ? 60 : 30}
                    />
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

            {/* 6. Cloudflare Analytics */}
            <CloudflareCard />

            {/* 7. Export Excel */}
            <div style={{ textAlign: "center", marginTop: "0.5rem", marginBottom: "2rem" }}>
              <button
                onClick={() =>
                  exportExcel(
                    dogs,
                    stats,
                    dogViewTotals,
                    dailyViews,
                    dateRange,
                    fromInput,
                    toInput,
                    disponibili,
                    riservati,
                    adottati,
                    totalContacts
                  )
                }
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
                Esporta dati Excel
              </button>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
