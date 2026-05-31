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
  const size = 64;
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

export default function DogsListMobile({ filtered, updatingId, deleteConfirm, setDeleteConfirm, setInstagramDog, handleStatusChange, handleDelete }: Props) {
  const navigate = useNavigate();

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
      {filtered.map((dog) => (
        <div key={dog.id} style={{ background: "#fff", borderRadius: "0.75rem", boxShadow: "0 1px 4px rgba(0,0,0,0.08)", overflow: "hidden" }}>
          <div style={{ display: "flex", gap: "1rem", padding: "1rem", alignItems: "flex-start" }}>
            <DogThumbnail mediaKey={dog.primaryMediaKey} name={dog.name} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "0.5rem" }}>
                <div>
                  <div style={{ fontWeight: 700, color: "var(--color-admin)", fontSize: "1rem" }}>{dog.name}</div>
                  <div style={{ color: "var(--color-text-muted)", fontSize: "0.8rem" }}>{dog.breed || "—"}</div>
                </div>
                <StatusBadge status={dog.status} />
              </div>
              <div style={{ marginTop: "0.4rem", display: "flex", gap: "0.5rem", fontSize: "0.8rem", color: "var(--color-text-muted)", flexWrap: "wrap", alignItems: "center" }}>
                <AnimalTypeBadge animal={dog.animal} />
                <span>{formatAge(dog.ageYears, dog.ageMonths)}</span>
                <span>{SIZE_LABELS[dog.size]}</span>
                <span>Aggiunto: {fmtDate(dog.arrivalDate)}</span>
              </div>
            </div>
          </div>
          <div style={{ borderTop: "1px solid #f3f4f6", padding: "0.75rem 1rem", display: "flex", gap: "0.5rem", flexWrap: "wrap", alignItems: "center" }}>
            <select value={dog.status} disabled={updatingId === dog.id} onChange={(e) => handleStatusChange(dog.id, e.target.value as Dog["status"])} style={selectStyle}>
              <option value="disponibile">Disponibile</option>
              <option value="riservato">Riservato</option>
              <option value="adottato">Adottato</option>
            </select>
            <button onClick={() => navigate(`/admin/modifica/${dog.id}`)} style={{ ...actionBtn, background: "var(--color-info-bg)", color: "var(--color-admin)" }}>✏️ Modifica</button>
            <button onClick={() => setInstagramDog(dog)} style={{ ...actionBtn, background: "var(--color-warning-bg)", color: "var(--color-warning)" }}>📸 Instagram</button>
            <button onClick={() => setDeleteConfirm(deleteConfirm?.id === dog.id ? null : { id: dog.id, name: dog.name })} style={{ ...actionBtn, background: "var(--color-danger-bg)", color: "var(--color-danger)" }}>🗑️ Elimina</button>
          </div>
          {deleteConfirm?.id === dog.id && (
            <div style={{ padding: "0 1rem 0.75rem" }}>
              <ConfirmDialog dogName={dog.name} onConfirm={() => handleDelete(dog.id)} onCancel={() => setDeleteConfirm(null)} />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
