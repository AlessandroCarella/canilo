import { useState } from "react";
import type { CSSProperties } from "react";
import { Link } from "react-router-dom";
import type { Animal } from "../../../shared/types";
import { STATUS_LABELS } from "../../../shared/constants";
import { InstagramGenerator } from "../../components/InstagramGenerator";
import { useIsWide } from "../../hooks/useIsWide";
import { Toast } from "../../components/ui";
import { useDogs } from "./manage/useDogs";
import { type DeleteConfirm } from "./manage/_shared";
import DogsTableDesktop from "./manage/DogsTableDesktop";
import DogsListMobile from "./manage/DogsListMobile";

const STATUS_ORDER: Record<Animal["status"], number> = { riservato: 0, disponibile: 1, adottato: 2 };

function SummaryChip({ label, count, color }: { label: string; count: number; color: string }) {
  return (
    <div style={{ background: "#fff", borderRadius: "0.5rem", padding: "0.75rem 1.25rem", boxShadow: "0 1px 4px rgba(0,0,0,0.08)", borderLeft: `4px solid ${color}`, display: "flex", alignItems: "baseline", gap: "0.5rem" }}>
      <span style={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--color-admin)" }}>{count}</span>
      <span style={{ fontSize: "0.85rem", color: "var(--color-text-muted)" }}>{label}</span>
    </div>
  );
}

/**
 * Admin page listing all animal profiles with status management, inline delete
 * confirmation, edit navigation, and name/status/type filtering.
 */
export default function AdminManageDogsPage() {
  const { dogs, loading, updatingId, handleStatusChange, handleDelete } = useDogs();
  const [statusFilter, setStatusFilter] = useState<"" | Animal["status"]>("");
  const [animalTypeFilter, setAnimalTypeFilter] = useState<"" | "cane" | "gatto">("");
  const [nameSearch, setNameSearch] = useState("");
  const [instagramDog, setInstagramDog] = useState<Animal | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<DeleteConfirm | null>(null);
  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const isDesktop = useIsWide();

  const filtered = dogs
    .filter((d) => statusFilter === "" || d.status === statusFilter)
    .filter((d) => animalTypeFilter === "" || d.animal === animalTypeFilter)
    .filter((d) => {
      const q = nameSearch.trim().toLowerCase();
      return q === "" || d.name.toLowerCase().includes(q);
    })
    .sort((a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status]);

  const disponibili = dogs.filter((d) => d.status === "disponibile").length;
  const riservati   = dogs.filter((d) => d.status === "riservato").length;
  const adottati    = dogs.filter((d) => d.status === "adottato").length;

  const pillBase: CSSProperties = { border: "1px solid #d1d5db", borderRadius: "9999px", padding: "0.35rem 0.9rem", cursor: "pointer", fontSize: "0.85rem", fontWeight: 500, background: "none", whiteSpace: "normal" };
  function pillStyle(active: boolean): CSSProperties {
    return active ? { ...pillBase, background: "var(--color-admin)", color: "#fff", borderColor: "var(--color-admin)" } : { ...pillBase, color: "var(--color-admin)" };
  }

  const onStatus = (id: string, status: Animal["status"]) =>
    handleStatusChange(id, status, (msg) => setToast({ type: "success", message: msg }), (msg) => setToast({ type: "error", message: msg }));

  const onDelete = (id: string) => {
    setDeleteConfirm(null);
    handleDelete(id, (msg) => setToast({ type: "success", message: msg }), (msg) => setToast({ type: "error", message: msg }));
  };

  const listProps = { filtered, updatingId, deleteConfirm, setDeleteConfirm, setInstagramDog, handleStatusChange: onStatus, handleDelete: onDelete };

  return (
    <main style={{ background: "var(--color-bg-base)", minHeight: "100vh" }}>
      <div style={{ background: "var(--color-admin)", padding: "2rem 1.5rem" }}>
        <div style={{ maxWidth: "960px", margin: "0 auto" }}>
          <h1 style={{ color: "#fff", fontWeight: 800, fontSize: "1.75rem", margin: 0 }}>Gestisci animali</h1>
        </div>
      </div>

      <div style={{ maxWidth: "960px", margin: "0 auto", padding: "2rem 1.5rem" }}>
        <div style={{ display: "flex", gap: "1rem", marginBottom: "1.5rem", flexWrap: "wrap" }}>
          <SummaryChip label="disponibili" count={disponibili} color="var(--color-success)" />
          <SummaryChip label="riservati"   count={riservati}   color="var(--color-accent)" />
          <SummaryChip label="adottati"    count={adottati}    color="var(--color-text-muted)" />
        </div>

        {/* Filter bar */}
        <div style={{ background: "#fff", borderRadius: "0.75rem", padding: "1rem 1.5rem", boxShadow: "0 1px 4px rgba(0,0,0,0.08)", marginBottom: "1.5rem", display: "flex", gap: "0.5rem", flexWrap: "wrap", alignItems: "center" }}>
          <span style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--color-text-muted)" }}>Tipo:</span>
          {([["", "Tutti"], ["cane", "Cani"], ["gatto", "Gatti"]] as const).map(([val, label]) => (
            <button key={val} style={pillStyle(animalTypeFilter === val)} onClick={() => setAnimalTypeFilter(val)}>{label}</button>
          ))}
          <span style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--color-text-muted)", marginLeft: "0.5rem" }}>Stato:</span>
          {(["", "disponibile", "riservato", "adottato"] as const).map((s) => (
            <button key={s} style={pillStyle(statusFilter === s)} onClick={() => setStatusFilter(s)}>
              {s === "" ? "Tutti" : STATUS_LABELS[s]}
            </button>
          ))}
          <input
            type="text"
            placeholder="Cerca per nome…"
            value={nameSearch}
            onChange={(e) => setNameSearch(e.target.value)}
            style={{ marginLeft: isDesktop ? "auto" : 0, width: isDesktop ? undefined : "100%", border: "1px solid #d1d5db", borderRadius: "0.5rem", padding: "0.4rem 0.75rem", fontSize: "0.875rem", color: "var(--color-admin)", outline: "none", minWidth: isDesktop ? "180px" : 0, boxSizing: "border-box" as const }}
          />
        </div>

        {loading && <div style={{ textAlign: "center", padding: "3rem", color: "var(--color-text-muted)" }}>Caricamento…</div>}

        {!loading && dogs.length === 0 && (
          <div style={{ background: "#fff", borderRadius: "0.75rem", padding: "3rem", textAlign: "center", boxShadow: "0 1px 4px rgba(0,0,0,0.08)" }}>
            <p style={{ color: "var(--color-text-muted)", marginBottom: "1.25rem" }}>Nessun animale presente. Inizia aggiungendo il primo!</p>
            <Link to="/admin/aggiungi" style={{ background: "var(--color-admin)", color: "#fff", borderRadius: "0.5rem", padding: "0.5rem 1.25rem", textDecoration: "none", fontWeight: 600, fontSize: "0.9rem" }}>Aggiungi animale</Link>
          </div>
        )}

        {!loading && dogs.length > 0 && filtered.length === 0 && (
          <div style={{ background: "#fff", borderRadius: "0.75rem", padding: "2rem", textAlign: "center", boxShadow: "0 1px 4px rgba(0,0,0,0.08)", color: "var(--color-text-muted)" }}>
            Nessun animale trovato con i filtri selezionati.
          </div>
        )}

        {!loading && filtered.length > 0 && (
          isDesktop
            ? <DogsTableDesktop {...listProps} />
            : <DogsListMobile  {...listProps} />
        )}
      </div>

      <Toast toast={toast} onDismiss={() => setToast(null)} />
      {instagramDog && <InstagramGenerator dog={instagramDog} onClose={() => setInstagramDog(null)} />}
    </main>
  );
}
