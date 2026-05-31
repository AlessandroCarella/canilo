import { useState, useEffect } from "react";
import type { Dog } from "../../../../shared/types";
import type { StatsResponse } from "../../../../lib/client/api";
import { getAllDogs, adminGetStats } from "../../../../lib/client/api";

export function useStats(
  from: string,
  to: string,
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
        setError(err instanceof Error ? err.message : String(err)),
      )
      .finally(() => setLoading(false));
  }, [from, to]);

  return { dogs, stats, loading, error };
}
