import { useState, useEffect, Fragment } from "react";
import type { CSSProperties } from "react";
import { Link, useNavigate } from "react-router-dom";
import type { Dog } from "../../../lib/types";
import { getAllDogs, updateDogStatus, removeDog } from "../../../lib/api";
import { SIZE_LABELS, STATUS_LABELS } from "../../../lib/constants";
import { InstagramGenerator } from "../../components/InstagramGenerator";

// ---- Types ----

interface DeleteConfirm {
  id: string;
  name: string;
}

// ---- Helpers ----

function fmtDate(iso: string): string {
  const [y, m, d] = iso.split("-");
  return `${d}-${m}-${y}`;
}

function formatAge(years: number, months: number): string {
  if (years === 0) return `${months} mes${months === 1 ? "e" : "i"}`;
  if (months === 0) return `${years} ann${years === 1 ? "o" : "i"}`;
  return `${years}a ${months}m`;
}

// ---- Sub-components ----

/** Dog thumbnail with fallback paw placeholder on missing/broken image. */
function DogThumbnail({ mediaKey, name, size = 48 }: { mediaKey: string; name: string; size?: number }) {
  const [error, setError] = useState(false);

  if (!mediaKey || error) {
    return (
      <div
        style={{
          width: size,
          height: size,
          background: "#fde68a",
          borderRadius: "0.4rem",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: size * 0.45,
          flexShrink: 0,
        }}
      >
        <svg width={size * 0.6} height={size * 0.6} viewBox="0 0 64 64" fill="#a16207" aria-hidden="true">
          <ellipse cx="16" cy="14" rx="6" ry="8" />
          <ellipse cx="30" cy="10" rx="6" ry="8" />
          <ellipse cx="44" cy="14" rx="6" ry="8" />
          <ellipse cx="56" cy="26" rx="6" ry="8" />
          <path d="M32 24c-10 0-22 8-22 18 0 8 6 14 14 14 3 0 6-1 8-3 2 2 5 3 8 3 8 0 14-6 14-14 0-10-12-18-22-22z" />
        </svg>
      </div>
    );
  }

  return (
    <img
      src={`/r2/${mediaKey}`}
      alt={name}
      onError={() => setError(true)}
      style={{ width: size, height: size, borderRadius: "0.4rem", objectFit: "cover", flexShrink: 0 }}
    />
  );
}

/** Pill badge showing the dog's adoption status with color coding. */
function StatusBadge({ status }: { status: Dog["status"] }) {
  const colors: Record<Dog["status"], string> = {
    disponibile: "#16a34a",
    riservato: "#f59e0b",
    adottato: "#6b7280",
  };

  return (
    <span
      style={{
        background: colors[status],
        color: "#fff",
        borderRadius: "9999px",
        padding: "0.2rem 0.65rem",
        fontSize: "0.75rem",
        fontWeight: 600,
        whiteSpace: "nowrap",
      }}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}

/** White chip showing a count and label with a color-coded left border. */
function SummaryChip({ label, count, color }: { label: string; count: number; color: string }) {
  return (
    <div
      style={{
        background: "#fff",
        borderRadius: "0.5rem",
        padding: "0.75rem 1.25rem",
        boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
        borderLeft: `4px solid ${color}`,
        display: "flex",
        alignItems: "baseline",
        gap: "0.5rem",
      }}
    >
      <span style={{ fontSize: "1.5rem", fontWeight: 700, color: "#1e3a5f" }}>{count}</span>
      <span style={{ fontSize: "0.85rem", color: "#6b7280" }}>{label}</span>
    </div>
  );
}

/** Fixed bottom-right toast notification with 3-second auto-dismiss. */
function Toast({
  toast,
  onDismiss,
}: {
  toast: { type: "success" | "error"; message: string } | null;
  onDismiss: () => void;
}) {
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(onDismiss, 3000);
    return () => clearTimeout(t);
  }, [toast, onDismiss]);

  if (!toast) return null;

  return (
    <div
      style={{
        position: "fixed",
        bottom: "1.5rem",
        right: "1.5rem",
        zIndex: 200,
        background: "#fff",
        borderRadius: "0.75rem",
        boxShadow: "0 4px 16px rgba(0,0,0,0.15)",
        padding: "1rem 1.25rem",
        maxWidth: "360px",
        borderLeft: `4px solid ${toast.type === "success" ? "#16a34a" : "#dc2626"}`,
      }}
    >
      <p style={{ margin: 0, color: "#1e3a5f", fontWeight: 500 }}>{toast.message}</p>
    </div>
  );
}

/** Inline confirmation card shown before a destructive delete action. */
function ConfirmDialog({
  dogName,
  onConfirm,
  onCancel,
}: {
  dogName: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <div
      style={{
        background: "#fff",
        borderLeft: "4px solid #dc2626",
        borderRadius: "0.5rem",
        padding: "0.85rem 1rem",
        marginTop: "0.5rem",
        boxShadow: "0 1px 4px rgba(0,0,0,0.1)",
      }}
    >
      <p style={{ margin: "0 0 0.75rem", color: "#1e3a5f", fontSize: "0.875rem" }}>
        Sei sicuro di voler rimuovere <strong>{dogName}</strong>? Questa azione è irreversibile.
      </p>
      <div style={{ display: "flex", gap: "0.5rem" }}>
        <button
          onClick={onCancel}
          style={{
            background: "none",
            border: "1px solid #d1d5db",
            borderRadius: "0.5rem",
            padding: "0.35rem 0.75rem",
            cursor: "pointer",
            color: "#6b7280",
            fontSize: "0.8rem",
          }}
        >
          Annulla
        </button>
        <button
          onClick={onConfirm}
          style={{
            background: "#dc2626",
            border: "none",
            borderRadius: "0.5rem",
            padding: "0.35rem 0.75rem",
            cursor: "pointer",
            color: "#fff",
            fontSize: "0.8rem",
            fontWeight: 600,
          }}
        >
          Elimina
        </button>
      </div>
    </div>
  );
}

// ---- Main Component ----

/**
 * Admin page listing all animal profiles with status management, inline delete
 * confirmation, edit navigation, and name/status/type filtering.
 */
export default function AdminManageDogsPage() {
  const navigate = useNavigate();
  const [dogs, setDogs] = useState<Dog[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<"" | Dog["status"]>("");
  const [animalTypeFilter, setAnimalTypeFilter] = useState<"" | "cane" | "gatto">("");
  const [nameSearch, setNameSearch] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<DeleteConfirm | null>(null);
  const [instagramDog, setInstagramDog] = useState<Dog | null>(null);
  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [isDesktop, setIsDesktop] = useState(window.innerWidth >= 768);

  useEffect(() => {
    getAllDogs()
      .then(setDogs)
      .catch((err: unknown) => {
        const msg = err instanceof Error ? err.message : "Errore sconosciuto";
        setToast({ type: "error", message: msg });
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const handler = () => setIsDesktop(window.innerWidth >= 768);
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler);
  }, []);

  const STATUS_ORDER: Record<Dog["status"], number> = { riservato: 0, disponibile: 1, adottato: 2 };

  const filtered = dogs
    .filter((d) => statusFilter === "" || d.status === statusFilter)
    .filter((d) => animalTypeFilter === "" || d.animal === animalTypeFilter)
    .filter((d) => {
      const q = nameSearch.trim().toLowerCase();
      return q === "" || d.name.toLowerCase().includes(q);
    })
    .sort((a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status]);

  const disponibili = dogs.filter((d) => d.status === "disponibile").length;
  const riservati = dogs.filter((d) => d.status === "riservato").length;
  const adottati = dogs.filter((d) => d.status === "adottato").length;

  async function handleStatusChange(id: string, status: Dog["status"]) {
    setUpdatingId(id);
    try {
      const updated = await updateDogStatus(id, status);
      setDogs((prev) => prev.map((d) => (d.id === id ? updated : d)));
      setToast({ type: "success", message: "Stato aggiornato" });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Errore aggiornamento";
      setToast({ type: "error", message: msg });
    } finally {
      setUpdatingId(null);
    }
  }

  async function handleDelete(id: string) {
    const prevDogs = dogs;
    setDeleteConfirm(null);
    setDogs((prev) => prev.filter((d) => d.id !== id));
    try {
      await removeDog(id);
      setToast({ type: "success", message: "Cane rimosso con successo" });
    } catch (err) {
      setDogs(prevDogs);
      const msg = err instanceof Error ? err.message : "Errore eliminazione";
      setToast({ type: "error", message: msg });
    }
  }

  const pillBase: CSSProperties = {
    border: "1px solid #d1d5db",
    borderRadius: "9999px",
    padding: "0.35rem 0.9rem",
    cursor: "pointer",
    fontSize: "0.85rem",
    fontWeight: 500,
    background: "none",
    whiteSpace: "normal",
  };

  function pillStyle(active: boolean): CSSProperties {
    return active
      ? { ...pillBase, background: "#1e3a5f", color: "#fff", borderColor: "#1e3a5f" }
      : { ...pillBase, color: "#1e3a5f" };
  }

  const selectStyle: CSSProperties = {
    border: "1px solid #d1d5db",
    borderRadius: "0.4rem",
    padding: "0.25rem 0.5rem",
    fontSize: "0.8rem",
    color: "#1e3a5f",
    cursor: "pointer",
    background: "#fff",
  };

  const actionBtn: CSSProperties = {
    border: "none",
    borderRadius: "0.4rem",
    padding: "0.3rem 0.65rem",
    cursor: "pointer",
    fontSize: "0.78rem",
    fontWeight: 500,
  };

  return (
    <main style={{ background: "#f5f0eb", minHeight: "100vh" }}>
      {/* Header */}
      <div style={{ background: "#1e3a5f", padding: "2rem 1.5rem" }}>
        <div style={{ maxWidth: "960px", margin: "0 auto" }}>
          <h1 style={{ color: "#fff", fontWeight: 800, fontSize: "1.75rem", margin: 0 }}>
            Gestisci animali
          </h1>
        </div>
      </div>

      <div style={{ maxWidth: "960px", margin: "0 auto", padding: "2rem 1.5rem" }}>
        {/* Summary strip */}
        <div style={{ display: "flex", gap: "1rem", marginBottom: "1.5rem", flexWrap: "wrap" }}>
          <SummaryChip label="disponibili" count={disponibili} color="#16a34a" />
          <SummaryChip label="riservati" count={riservati} color="#f59e0b" />
          <SummaryChip label="adottati" count={adottati} color="#6b7280" />
        </div>

        {/* Filter bar */}
        <div
          style={{
            background: "#fff",
            borderRadius: "0.75rem",
            padding: "1rem 1.5rem",
            boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
            marginBottom: "1.5rem",
            display: "flex",
            gap: "0.5rem",
            flexWrap: "wrap",
            alignItems: "center",
          }}
        >
          <span style={{ fontSize: "0.8rem", fontWeight: 600, color: "#6b7280" }}>Tipo:</span>
          {([["", "Tutti"], ["cane", "Cani"], ["gatto", "Gatti"]] as const).map(([val, label]) => (
            <button key={val} style={pillStyle(animalTypeFilter === val)} onClick={() => setAnimalTypeFilter(val)}>
              {label}
            </button>
          ))}
          <span style={{ fontSize: "0.8rem", fontWeight: 600, color: "#6b7280", marginLeft: "0.5rem" }}>Stato:</span>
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
            style={{
              marginLeft: isDesktop ? "auto" : 0,
              width: isDesktop ? undefined : "100%",
              border: "1px solid #d1d5db",
              borderRadius: "0.5rem",
              padding: "0.4rem 0.75rem",
              fontSize: "0.875rem",
              color: "#1e3a5f",
              outline: "none",
              minWidth: isDesktop ? "180px" : 0,
              boxSizing: "border-box" as const,
            }}
          />
        </div>

        {/* Loading */}
        {loading && (
          <div style={{ textAlign: "center", padding: "3rem", color: "#6b7280" }}>
            Caricamento…
          </div>
        )}

        {/* Empty — no animals at all */}
        {!loading && dogs.length === 0 && (
          <div
            style={{
              background: "#fff",
              borderRadius: "0.75rem",
              padding: "3rem",
              textAlign: "center",
              boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
            }}
          >
            <p style={{ color: "#6b7280", marginBottom: "1.25rem" }}>
              Nessun animale presente. Inizia aggiungendo il primo!
            </p>
            <Link
              to="/admin/aggiungi"
              style={{
                background: "#1e3a5f",
                color: "#fff",
                borderRadius: "0.5rem",
                padding: "0.5rem 1.25rem",
                textDecoration: "none",
                fontWeight: 600,
                fontSize: "0.9rem",
              }}
            >
              Aggiungi animale
            </Link>
          </div>
        )}

        {/* Empty — filter match */}
        {!loading && dogs.length > 0 && filtered.length === 0 && (
          <div
            style={{
              background: "#fff",
              borderRadius: "0.75rem",
              padding: "2rem",
              textAlign: "center",
              boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
              color: "#6b7280",
            }}
          >
            Nessun animale trovato con i filtri selezionati.
          </div>
        )}

        {/* Desktop table */}
        {!loading && isDesktop && filtered.length > 0 && (
          <div
            style={{
              background: "#fff",
              borderRadius: "0.75rem",
              boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
              overflow: "hidden",
            }}
          >
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.875rem" }}>
              <thead>
                <tr style={{ background: "#f9fafb", borderBottom: "1px solid #e5e7eb" }}>
                  {["", "Nome", "Tipo", "Età", "Taglia", "Stato", "", "Aggiunto", "Azioni"].map((h, i) => (
                    <th
                      key={i}
                      style={{
                        padding: "0.75rem 1rem",
                        textAlign: "left",
                        fontWeight: 600,
                        color: "#6b7280",
                        fontSize: "0.75rem",
                        textTransform: "uppercase",
                        letterSpacing: "0.04em",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((dog) => (
                  <Fragment key={dog.id}>
                    <tr style={{ borderBottom: "1px solid #f3f4f6" }}>
                      <td style={{ padding: "0.75rem 1rem", width: "60px" }}>
                        <DogThumbnail mediaKey={dog.primaryMediaKey} name={dog.name} />
                      </td>
                      <td style={{ padding: "0.75rem 1rem" }}>
                        <div style={{ fontWeight: 700, color: "#1e3a5f" }}>{dog.name}</div>
                        <div style={{ color: "#6b7280", fontSize: "0.8rem" }}>{dog.breed || "—"}</div>
                      </td>
                      <td style={{ padding: "0.75rem 1rem" }}>
                        <span style={{
                          background: dog.animal === "gatto" ? "#f0f4ff" : "#fff7ed",
                          color: dog.animal === "gatto" ? "#3b5bdb" : "#c2410c",
                          borderRadius: "9999px",
                          padding: "0.15rem 0.55rem",
                          fontSize: "0.75rem",
                          fontWeight: 600,
                          whiteSpace: "nowrap" as const,
                        }}>
                          {dog.animal === "gatto" ? "Gatto" : "Cane"}
                        </span>
                      </td>
                      <td style={{ padding: "0.75rem 1rem", color: "#374151", whiteSpace: "nowrap" }}>
                        {formatAge(dog.ageYears, dog.ageMonths)}
                      </td>
                      <td style={{ padding: "0.75rem 1rem", color: "#374151" }}>
                        {SIZE_LABELS[dog.size]}
                      </td>
                      <td style={{ padding: "0.75rem 1rem" }}>
                        <StatusBadge status={dog.status} />
                      </td>
                      <td style={{ padding: "0.75rem 0.5rem", textAlign: "center" }}>
                        {dog.isContacted ? "•" : ""}
                      </td>
                      <td style={{ padding: "0.75rem 1rem", color: "#6b7280", fontSize: "0.8rem", whiteSpace: "nowrap" }}>
                        {fmtDate(dog.arrivalDate)}
                      </td>
                      <td style={{ padding: "0.75rem 1rem" }}>
                        <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap", alignItems: "center" }}>
                          <select
                            value={dog.status}
                            disabled={updatingId === dog.id}
                            onChange={(e) =>
                              handleStatusChange(dog.id, e.target.value as Dog["status"])
                            }
                            style={selectStyle}
                          >
                            <option value="disponibile">Disponibile</option>
                            <option value="riservato">Riservato</option>
                            <option value="adottato">Adottato</option>
                          </select>
                          <button
                            onClick={() => navigate(`/admin/modifica/${dog.id}`)}
                            style={{ ...actionBtn, background: "#eff6ff", color: "#1e3a5f" }}
                          >
                            Modifica
                          </button>
                          <button
                            onClick={() => setInstagramDog(dog)}
                            style={{ ...actionBtn, background: "#fef9c3", color: "#92400e" }}
                          >
                            Instagram
                          </button>
                          <button
                            onClick={() =>
                              setDeleteConfirm(
                                deleteConfirm?.id === dog.id ? null : { id: dog.id, name: dog.name }
                              )
                            }
                            style={{ ...actionBtn, background: "#fee2e2", color: "#dc2626" }}
                          >
                            Elimina
                          </button>
                        </div>
                      </td>
                    </tr>
                    {deleteConfirm?.id === dog.id && (
                      <tr>
                        <td colSpan={9} style={{ padding: "0 1rem 0.75rem" }}>
                          <ConfirmDialog
                            dogName={dog.name}
                            onConfirm={() => handleDelete(dog.id)}
                            onCancel={() => setDeleteConfirm(null)}
                          />
                        </td>
                      </tr>
                    )}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Mobile card list */}
        {!loading && !isDesktop && filtered.length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            {filtered.map((dog) => (
              <div
                key={dog.id}
                style={{
                  background: "#fff",
                  borderRadius: "0.75rem",
                  boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
                  overflow: "hidden",
                }}
              >
                <div style={{ display: "flex", gap: "1rem", padding: "1rem", alignItems: "flex-start" }}>
                  <DogThumbnail mediaKey={dog.primaryMediaKey} name={dog.name} size={64} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "0.5rem" }}>
                      <div>
                        <div style={{ fontWeight: 700, color: "#1e3a5f", fontSize: "1rem" }}>
                          {dog.name}
                        </div>
                        <div style={{ color: "#6b7280", fontSize: "0.8rem" }}>{dog.breed || "—"}</div>
                      </div>
                      <StatusBadge status={dog.status} />
                    </div>
                    <div
                      style={{
                        marginTop: "0.4rem",
                        display: "flex",
                        gap: "0.5rem",
                        fontSize: "0.8rem",
                        color: "#6b7280",
                        flexWrap: "wrap",
                        alignItems: "center",
                      }}
                    >
                      <span style={{
                        background: dog.animal === "gatto" ? "#f0f4ff" : "#fff7ed",
                        color: dog.animal === "gatto" ? "#3b5bdb" : "#c2410c",
                        borderRadius: "9999px",
                        padding: "0.1rem 0.45rem",
                        fontSize: "0.72rem",
                        fontWeight: 600,
                      }}>
                        {dog.animal === "gatto" ? "Gatto" : "Cane"}
                      </span>
                      <span>{formatAge(dog.ageYears, dog.ageMonths)}</span>
                      <span>{SIZE_LABELS[dog.size]}</span>
                      <span>Aggiunto: {fmtDate(dog.arrivalDate)}</span>
                    </div>
                  </div>
                </div>
                <div
                  style={{
                    borderTop: "1px solid #f3f4f6",
                    padding: "0.75rem 1rem",
                    display: "flex",
                    gap: "0.5rem",
                    flexWrap: "wrap",
                    alignItems: "center",
                  }}
                >
                  <select
                    value={dog.status}
                    disabled={updatingId === dog.id}
                    onChange={(e) =>
                      handleStatusChange(dog.id, e.target.value as Dog["status"])
                    }
                    style={selectStyle}
                  >
                    <option value="disponibile">Disponibile</option>
                    <option value="riservato">Riservato</option>
                    <option value="adottato">Adottato</option>
                  </select>
                  <button
                    onClick={() => navigate(`/admin/modifica/${dog.id}`)}
                    style={{ ...actionBtn, background: "#eff6ff", color: "#1e3a5f" }}
                  >
                    ✏️ Modifica
                  </button>
                  <button
                    onClick={() => setInstagramDog(dog)}
                    style={{ ...actionBtn, background: "#fef9c3", color: "#92400e" }}
                  >
                    📸 Instagram
                  </button>
                  <button
                    onClick={() =>
                      setDeleteConfirm(
                        deleteConfirm?.id === dog.id ? null : { id: dog.id, name: dog.name }
                      )
                    }
                    style={{ ...actionBtn, background: "#fee2e2", color: "#dc2626" }}
                  >
                    🗑️ Elimina
                  </button>
                </div>
                {deleteConfirm?.id === dog.id && (
                  <div style={{ padding: "0 1rem 0.75rem" }}>
                    <ConfirmDialog
                      dogName={dog.name}
                      onConfirm={() => handleDelete(dog.id)}
                      onCancel={() => setDeleteConfirm(null)}
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <Toast toast={toast} onDismiss={() => setToast(null)} />

      {instagramDog && (
        <InstagramGenerator dog={instagramDog} onClose={() => setInstagramDog(null)} />
      )}
    </main>
  );
}
