import { Fragment } from "react";
import type { CSSProperties } from "react";
import { useNavigate } from "react-router-dom";
import type { Dog } from "../../../../shared/types";
import { SIZE_LABELS } from "../../../../shared/constants";
import { formatAge, fmtDate } from "../../../../shared/format";
import { PawIcon } from "../../../components/icons";
import { StatusBadge, AnimalTypeBadge } from "../../../components/ui";
import type { DeleteConfirm } from "./useDogs";

const selectStyle: CSSProperties = {
  border: "1px solid #d1d5db",
  borderRadius: "0.4rem",
  padding: "0.25rem 0.5rem",
  fontSize: "0.8rem",
  color: "var(--color-admin)",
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

function DogThumbnail({ mediaKey, name }: { mediaKey: string; name: string }) {
  const size = 48;
  if (!mediaKey) {
    return (
      <div style={{ width: size, height: size, background: "var(--color-warning-bg)", borderRadius: "0.4rem", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        <PawIcon size={Math.round(size * 0.6)} color="var(--color-warning)" />
      </div>
    );
  }
  return <img src={`/r2/${mediaKey}`} alt={name} style={{ width: size, height: size, borderRadius: "0.4rem", objectFit: "cover", flexShrink: 0 }} />;
}

function ConfirmDialog({ dogName, onConfirm, onCancel }: { dogName: string; onConfirm: () => void; onCancel: () => void }) {
  return (
    <div style={{ background: "#fff", borderLeft: "4px solid #dc2626", borderRadius: "0.5rem", padding: "0.85rem 1rem", marginTop: "0.5rem", boxShadow: "0 1px 4px rgba(0,0,0,0.1)" }}>
      <p style={{ margin: "0 0 0.75rem", color: "var(--color-admin)", fontSize: "0.875rem" }}>
        Sei sicuro di voler rimuovere <strong>{dogName}</strong>? Questa azione è irreversibile.
      </p>
      <div style={{ display: "flex", gap: "0.5rem" }}>
        <button onClick={onCancel} style={{ background: "none", border: "1px solid #d1d5db", borderRadius: "0.5rem", padding: "0.35rem 0.75rem", cursor: "pointer", color: "var(--color-text-muted)", fontSize: "0.8rem" }}>Annulla</button>
        <button onClick={onConfirm} style={{ background: "var(--color-danger)", border: "none", borderRadius: "0.5rem", padding: "0.35rem 0.75rem", cursor: "pointer", color: "#fff", fontSize: "0.8rem", fontWeight: 600 }}>Elimina</button>
      </div>
    </div>
  );
}

interface Props {
  filtered: Dog[];
  updatingId: string | null;
  deleteConfirm: DeleteConfirm | null;
  setDeleteConfirm: (c: DeleteConfirm | null) => void;
  setInstagramDog: (dog: Dog | null) => void;
  handleStatusChange: (id: string, status: Dog["status"]) => Promise<void>;
  handleDelete: (id: string) => Promise<void>;
}

export default function DogsTableDesktop({ filtered, updatingId, deleteConfirm, setDeleteConfirm, setInstagramDog, handleStatusChange, handleDelete }: Props) {
  const navigate = useNavigate();

  return (
    <div style={{ background: "#fff", borderRadius: "0.75rem", boxShadow: "0 1px 4px rgba(0,0,0,0.08)", overflow: "hidden" }}>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.875rem" }}>
        <thead>
          <tr style={{ background: "var(--color-bg-surface)", borderBottom: "1px solid #e5e7eb" }}>
            {["", "Nome", "Tipo", "Età", "Taglia", "Stato", "", "Aggiunto", "Azioni"].map((h, i) => (
              <th key={i} style={{ padding: "0.75rem 1rem", textAlign: "left", fontWeight: 600, color: "var(--color-text-muted)", fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: "0.04em", whiteSpace: "nowrap" }}>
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
                  <div style={{ fontWeight: 700, color: "var(--color-admin)" }}>{dog.name}</div>
                  <div style={{ color: "var(--color-text-muted)", fontSize: "0.8rem" }}>{dog.breed || "—"}</div>
                </td>
                <td style={{ padding: "0.75rem 1rem" }}><AnimalTypeBadge animal={dog.animal} /></td>
                <td style={{ padding: "0.75rem 1rem", color: "var(--color-text-primary)", whiteSpace: "nowrap" }}>{formatAge(dog.ageYears, dog.ageMonths)}</td>
                <td style={{ padding: "0.75rem 1rem", color: "var(--color-text-primary)" }}>{SIZE_LABELS[dog.size]}</td>
                <td style={{ padding: "0.75rem 1rem" }}><StatusBadge status={dog.status} /></td>
                <td style={{ padding: "0.75rem 0.5rem", textAlign: "center" }}>{dog.isContacted ? "•" : ""}</td>
                <td style={{ padding: "0.75rem 1rem", color: "var(--color-text-muted)", fontSize: "0.8rem", whiteSpace: "nowrap" }}>{fmtDate(dog.arrivalDate)}</td>
                <td style={{ padding: "0.75rem 1rem" }}>
                  <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap", alignItems: "center" }}>
                    <select value={dog.status} disabled={updatingId === dog.id} onChange={(e) => handleStatusChange(dog.id, e.target.value as Dog["status"])} style={selectStyle}>
                      <option value="disponibile">Disponibile</option>
                      <option value="riservato">Riservato</option>
                      <option value="adottato">Adottato</option>
                    </select>
                    <button onClick={() => navigate(`/admin/modifica/${dog.id}`)} style={{ ...actionBtn, background: "var(--color-info-bg)", color: "var(--color-admin)" }}>Modifica</button>
                    <button onClick={() => setInstagramDog(dog)} style={{ ...actionBtn, background: "var(--color-warning-bg)", color: "var(--color-warning)" }}>Instagram</button>
                    <button onClick={() => setDeleteConfirm(deleteConfirm?.id === dog.id ? null : { id: dog.id, name: dog.name })} style={{ ...actionBtn, background: "var(--color-danger-bg)", color: "var(--color-danger)" }}>Elimina</button>
                  </div>
                </td>
              </tr>
              {deleteConfirm?.id === dog.id && (
                <tr>
                  <td colSpan={9} style={{ padding: "0 1rem 0.75rem" }}>
                    <ConfirmDialog dogName={dog.name} onConfirm={() => handleDelete(dog.id)} onCancel={() => setDeleteConfirm(null)} />
                  </td>
                </tr>
              )}
            </Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
}
