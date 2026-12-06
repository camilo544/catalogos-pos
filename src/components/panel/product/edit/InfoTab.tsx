"use client";

import { useEffect, useState } from "react";
import { buttonClass, inputClass } from "@/components/auth/AuthShell";
import { getProduct, updateProduct } from "@/lib/products";
import CategorySelect from "../CategorySelect";
import { useSave } from "./useSave";
import type { TabProps } from "./ProductEditor";

export default function InfoTab({ product, onSaved, onDirty }: TabProps) {
  const [name, setName] = useState(product.name);
  const [description, setDescription] = useState(product.description ?? "");
  const [categoryId, setCategoryId] = useState(product.category?.id ?? "");
  const { saving, run, message, reset } = useSave();

  const dirty = name !== product.name || description !== (product.description ?? "") || categoryId !== (product.category?.id ?? "");
  useEffect(() => onDirty(dirty), [dirty, onDirty]);
  const label = "block text-sm font-medium text-gray-700";
  const edit = (fn: (v: string) => void) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => { fn(e.target.value); reset(); };

  return (
    <form onSubmit={(e) => { e.preventDefault(); run(async () => {
      await updateProduct(product.id, { name: name.trim(), description: description.trim(), categoryId });
      onSaved(await getProduct(product.id)); // vuelve a leer: trae el nombre de la categoría ya actualizado
    }, "Información actualizada"); }} className="max-w-xl space-y-4">
      <label className={label}>Nombre
        <input className={`${inputClass} mt-1 font-normal`} value={name} maxLength={120} onChange={edit(setName)} />
      </label>
      <CategorySelect value={categoryId} onChange={(id) => { setCategoryId(id); reset(); }} />
      <label className={label}>Descripción <span className="font-normal text-gray-500">(opcional)</span>
        <textarea className={`${inputClass} mt-1 font-normal`} rows={4} value={description} onChange={edit(setDescription)} />
      </label>
      {message}
      <button type="submit" disabled={saving || !name.trim() || !categoryId} className={`${buttonClass} sm:w-auto sm:px-8`}>{saving ? "Guardando…" : "Guardar información"}</button>
    </form>
  );
}
