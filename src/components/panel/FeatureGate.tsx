"use client";

import type { ReactNode } from "react";
import { useAsync } from "@/hooks/useAsync";
import { getFeatures, type Features } from "@/lib/panel";
import { EmptyState } from "./PageHeader";

/** Muestra `children` solo si el plan incluye la función; si no, invita a consultar al asesor. */
export default function FeatureGate({ flag, title, children }: { flag: keyof Features; title: string; children: ReactNode }) {
  const { data, error, loading } = useAsync(getFeatures);
  if (loading) return <div className="h-40 animate-pulse rounded-xl bg-gray-200/60" />;
  if (error) return <p role="alert" className="text-sm text-red-700">{error}</p>;
  if (!data?.[flag]) return <EmptyState title={`${title} no está en tu plan`} text="Consulta con tu asesor para habilitarla." />;
  return <>{children}</>;
}
