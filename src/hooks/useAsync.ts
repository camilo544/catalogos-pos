"use client";

import { useEffect, useState } from "react";

/** Carga una vez al montar. `data` es undefined mientras carga. */
export function useAsync<T>(load: () => Promise<T>, version = 0) {
  const [data, setData] = useState<T>();
  const [error, setError] = useState("");
  useEffect(() => {
    load().then(setData).catch((e: Error) => setError(e.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [version]);
  return { data, error, loading: data === undefined && !error };
}
