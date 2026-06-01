import { Fragment } from "react";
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
                  <DogThumbnail mediaKey={dog.primaryMediaKey} name={dog.name} size={48} />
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
                    <select value={dog.status} disabled={updatingId === dog.id} onChange={(e) => handleStatusChange(dog.id, e.target.value as Animal["status"])} style={selectStyle}>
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
