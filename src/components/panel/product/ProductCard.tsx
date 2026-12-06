"use client";

import { useState } from "react";
import { LuCopy, LuEye, LuImage, LuPencil, LuTrash2 } from "react-icons/lu";
import type { ProductItem } from "@/lib/products";

export const cop = new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });
const act = "flex flex-1 items-center justify-center rounded-md border border-gray-200 py-1.5 text-gray-600 transition hover:bg-gray-50 hover:text-ink";

export function Thumb({ src, alt }: { src?: string; alt: string }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return <LuImage className="h-8 w-8 text-gray-400" aria-hidden />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} className="absolute inset-0 h-full w-full object-cover" />;
}

export default function ProductCard({ product: p, onView, onEdit, onDuplicate, onDelete }: { product: ProductItem; onView: () => void; onEdit: () => void; onDuplicate: () => void; onDelete: () => void }) {
  const hiddenLabel = p.status === "inactive" ? "Inactivo" : p.showInCatalog === false ? "Oculto" : "";
  return (
    <li className="flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white">
      <div className="relative flex aspect-square items-center justify-center bg-gray-100">
        <Thumb src={p.imageUrl} alt={p.name} />
        {hiddenLabel && <span className="absolute inset-0 flex items-center justify-center bg-ink/60 text-sm font-medium text-white">{hiddenLabel}</span>}
      </div>
      <div className="flex flex-1 flex-col p-3">
        <p className="truncate text-sm font-medium text-ink" title={p.name}>{p.name}</p>
        <p className="truncate text-xs text-gray-500">{p.category?.name ?? "Sin categoría"}</p>
        <p className="mt-1 text-sm font-semibold text-brand-700">{p.price ? cop.format(p.price) : "Sin precio"}</p>
        <div className="mt-3 flex gap-1.5">
          <button onClick={onView} className={act} aria-label={`Ver ${p.name}`} title="Ver"><LuEye className="h-4 w-4" aria-hidden /></button>
          <button onClick={onEdit} className={act} aria-label={`Editar ${p.name}`} title="Editar"><LuPencil className="h-4 w-4" aria-hidden /></button>
          <button onClick={onDuplicate} className={act} aria-label={`Duplicar ${p.name}`} title="Duplicar"><LuCopy className="h-4 w-4" aria-hidden /></button>
          <button onClick={onDelete} className={`${act} hover:border-red-200 hover:bg-red-50 hover:text-red-700`} aria-label={`Eliminar ${p.name}`} title="Eliminar"><LuTrash2 className="h-4 w-4" aria-hidden /></button>
        </div>
      </div>
    </li>
  );
}
