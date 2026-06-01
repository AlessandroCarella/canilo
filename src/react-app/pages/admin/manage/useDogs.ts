import { useState, useEffect } from "react";
import type { Animal } from "../../../../shared/types";
import { getAllAnimals, updateAnimalStatus, removeAnimal } from "../../../../lib/client/api";

export interface DeleteConfirm { id: string; name: string; }

export function useDogs() {
  const [dogs, setDogs] = useState<Animal[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<DeleteConfirm | null>(null);
  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);

  useEffect(() => {
    getAllAnimals()
      .then(setDogs)
      .catch((err: unknown) => {
        const msg = err instanceof Error ? err.message : "Errore sconosciuto";
        setToast({ type: "error", message: msg });
      })
      .finally(() => setLoading(false));
  }, []);

  async function handleStatusChange(id: string, status: Animal["status"]) {
    setUpdatingId(id);
    try {
      const updated = await updateAnimalStatus(id, status);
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
    const snapshot = dogs;
    setDeleteConfirm(null);
    setDogs((prev) => prev.filter((d) => d.id !== id));
    try {
      await removeAnimal(id);
      setToast({ type: "success", message: "Animale rimosso con successo" });
    } catch (err) {
      setDogs(snapshot);
      const msg = err instanceof Error ? err.message : "Errore eliminazione";
      setToast({ type: "error", message: msg });
    }
  }

  return {
    dogs,
    loading,
    updatingId,
    deleteConfirm,
    setDeleteConfirm,
    toast,
    setToast,
    handleStatusChange,
    handleDelete,
  };
}
