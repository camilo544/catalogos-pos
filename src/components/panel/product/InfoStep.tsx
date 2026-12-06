"use client";

import { useMemo } from "react";
import CategorySelect from "./CategorySelect";
import { inputClass } from "@/components/auth/AuthShell";

export interface InfoValues {
  name: string;
  description: string;
  categoryId: string;
  price: string;
}

interface Props {
  values: InfoValues;
  onChange: (v: InfoValues) => void;
  cover?: File;
}

export default function InfoStep({ values, onChange, cover }: Props) {
  const coverUrl = useMemo(() => (cover ? URL.createObjectURL(cover) : ""), [cover]);
  // Sin revocar el blob: en modo estricto el cleanup lo invalidaría antes de pintar la imagen (una foto, se libera al recargar).
  const set = (patch: Partial<InfoValues>) => onChange({ ...values, ...patch });

  const label = "block text-sm font-medium text-gray-700";
  return (
    <div>
      <div className="mb-5 flex items-center gap-3">
        {coverUrl && (
          // eslint-disable-next-line @next/next/no-img-element -- vista previa local (blob:)
          <img src={coverUrl} alt="Portada" className="h-14 w-14 rounded-lg border border-gray-200 object-cover" />
        )}
        <h2 className="font-semibold text-ink">Datos del producto</h2>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className={`${label} sm:col-span-2`}>Nombre
          <input className={`${inputClass} mt-1 font-normal`} value={values.name} maxLength={120}
            onChange={(e) => set({ name: e.target.value })} />
        </label>
        <label className={label}>Precio
          <input className={`${inputClass} mt-1 font-normal`} inputMode="numeric" placeholder="Ej.: 25000"
            value={values.price} onChange={(e) => set({ price: e.target.value.replace(/\D/g, "") })} />
        </label>
        <CategorySelect value={values.categoryId} onChange={(id) => set({ categoryId: id })} />
        <label className={`${label} sm:col-span-2`}>Descripción <span className="font-normal text-gray-500">(opcional)</span>
          <textarea className={`${inputClass} mt-1 font-normal`} rows={3} value={values.description}
            onChange={(e) => set({ description: e.target.value })} />
        </label>
      </div>
    </div>
  );
}
