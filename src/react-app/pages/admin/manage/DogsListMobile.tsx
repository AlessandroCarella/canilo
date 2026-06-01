import { useNavigate } from "react-router-dom";
import type { Animal } from "../../../../shared/types";
import { SIZE_LABELS } from "../../../../shared/constants";
import { formatAge, fmtDate } from "../../../../shared/format";
import { StatusBadge, AnimalTypeBadge } from "../../../components/ui";
import type { DeleteConfirm } from "./useDogs";
import { selectStyle, actionBtn, DogThumbnail, ConfirmDialog } from "./_shared";

interface Props {
  filtered: Animal[];
  updatingId: string | null;
  deleteConfirm: DeleteConfirm | null;
  setDeleteConfirm: (c: DeleteConfirm | null) => void;
  setInstagramDog: (dog: Animal | null) => void;
  handleStatusChange: (id: string, status: Animal["status"]) => Promise<void>;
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
            <select value={dog.status} disabled={updatingId === dog.id} onChange={(e) => handleStatusChange(dog.id, e.target.value as Animal["status"])} style={selectStyle}>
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
