"use client";

import { useCallback, useEffect, useState } from "react";
import { listVariants, type VariantType } from "@/lib/variants";

export function useVariantTypes(bodegaId: string) {
  const [types, setTypes] = useState<VariantType[] | null>(null);
  const [error, setError] = useState("");
  const reload = useCallback(
    () => listVariants(bodegaId).then((t) => { setError(""); setTypes(t); }).catch((e: Error) => { setTypes([]); setError(e.message); }),
    [bodegaId],
  );
  useEffect(() => { reload(); }, [reload]);
  return { types, error, reload };
}
