import { useState, useEffect } from "react";
import type { Animal } from "../../../../shared/types";
import { getAllAnimals, updateAnimalStatus, removeAnimal } from "../../../../lib/client/api";

export function useDogs() {
  const [dogs, setDogs] = useState<Animal[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    getAllAnimals()
      .then(setDogs)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  async function handleStatusChange(
    id: string,
    status: Animal["status"],
    onSuccess: (msg: string) => void,
    onError: (msg: string) => void,
  ) {
    setUpdatingId(id);
    try {
      const updated = await updateAnimalStatus(id, status);
      setDogs((prev) => prev.map((d) => (d.id === id ? updated : d)));
      onSuccess("Stato aggiornato");
    } catch (err) {
      onError(err instanceof Error ? err.message : "Errore aggiornamento");
    } finally {
      setUpdatingId(null);
    }
  }

  async function handleDelete(
    id: string,
    onSuccess: (msg: string) => void,
    onError: (msg: string) => void,
  ) {
    const snapshot = dogs;
    setDogs((prev) => prev.filter((d) => d.id !== id));
    try {
      await removeAnimal(id);
      onSuccess("Animale rimosso con successo");
    } catch (err) {
      setDogs(snapshot);
      onError(err instanceof Error ? err.message : "Errore eliminazione");
    }
  }

  return { dogs, loading, updatingId, handleStatusChange, handleDelete };
}
