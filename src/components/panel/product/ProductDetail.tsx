"use client";

import { useState } from "react";
import Modal from "@/components/panel/Modal";
import { primaryBtn } from "@/components/panel/PageHeader";
import type { ProductItem } from "@/lib/products";
import { Thumb, cop } from "./ProductCard";

export default function ProductDetail({ product: p, onClose, onEdit }: { product: ProductItem; onClose: () => void; onEdit: () => void }) {
  const photos = Array.from(new Set([p.imageUrl, ...(p.images ?? [])].filter(Boolean))) as string[];
  const [i, setI] = useState(0);
  return (
    <Modal title={p.name} onClose={onClose} wide>
      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-xl bg-gray-100"><Thumb src={photos[i]} alt={p.name} /></div>
          {photos.length > 1 && (
            <ul className="mt-3 grid grid-cols-5 gap-2">
              {photos.map((src, j) => (
                <li key={src}>
                  <button onClick={() => setI(j)} aria-label={`Foto ${j + 1}`} className={`aspect-square w-full overflow-hidden rounded-md border-2 ${j === i ? "border-brand-600" : "border-transparent"}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt="" className="h-full w-full object-cover" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div>
          <p className="text-2xl font-semibold text-ink">{p.price ? cop.format(p.price) : "Sin precio"}</p>
          <dl className="mt-4 space-y-3 text-sm">
            <div><dt className="text-gray-500">Categoría</dt><dd className="font-medium text-ink">{p.category?.name ?? "Sin categoría"}</dd></div>
            <div><dt className="text-gray-500">Estado</dt><dd className="font-medium text-ink">{p.status === "inactive" ? "Inactivo (no se muestra en el catálogo)" : p.showInCatalog === false ? "Oculto en tus catálogos" : "Visible en tus catálogos"}</dd></div>
            {p.description && <div><dt className="text-gray-500">Descripción</dt><dd className="whitespace-pre-line text-gray-700">{p.description}</dd></div>}
          </dl>
          <button onClick={onEdit} className={`${primaryBtn} mt-6`}>Editar producto</button>
        </div>
      </div>
    </Modal>
  );
}
