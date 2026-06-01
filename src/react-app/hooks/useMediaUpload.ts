import { useState } from "react";
import { uploadMedia } from "../../lib/client/api";
import type { MediaItem } from "../components/admin/DogFormComponents";

export function useMediaUpload(maxItems = 10) {
  const [items, setItems] = useState<MediaItem[]>([]);

  function addFiles(files: FileList, existingCount = 0) {
    const newFiles = Array.from(files).slice(0, maxItems - items.length - existingCount);
    if (newFiles.length === 0) return;
    const newItems: MediaItem[] = newFiles.map((file) => ({
      localId: crypto.randomUUID(),
      file,
      key: null,
      status: "uploading",
      errorMsg: "",
    }));
    setItems((prev) => [...prev, ...newItems]);
    newItems.forEach((item) => {
      uploadMedia(item.file)
        .then(({ key }) =>
          setItems((prev) =>
            prev.map((m) => (m.localId === item.localId ? { ...m, key, status: "done" } : m)),
          ),
        )
        .catch((err: unknown) => {
          const msg = err instanceof Error ? err.message : "Errore sconosciuto";
          setItems((prev) =>
            prev.map((m) => (m.localId === item.localId ? { ...m, status: "error", errorMsg: msg } : m)),
          );
        });
    });
  }

  function move(localId: string, dir: -1 | 1) {
    setItems((prev) => {
      const idx = prev.findIndex((m) => m.localId === localId);
      const next = [...prev];
      const target = idx + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[idx], next[target]] = [next[target], next[idx]];
      return next;
    });
  }

  function remove(localId: string) {
    setItems((prev) => prev.filter((m) => m.localId !== localId));
  }

  return { items, addFiles, move, remove };
}
