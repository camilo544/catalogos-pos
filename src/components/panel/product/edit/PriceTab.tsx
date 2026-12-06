"use client";

import { useEffect, useState } from "react";
import { buttonClass, inputClass } from "@/components/auth/AuthShell";
import { updateProduct } from "@/lib/products";
import { useSave } from "./useSave";
import type { TabProps } from "./ProductEditor";

export default function PriceTab({ product, onSaved, onDirty }: TabProps) {
  const [price, setPrice] = useState(String(product.price ?? ""));
  const { saving, run, message, reset } = useSave();
  const value = Number(price);
  const dirty = price !== String(product.price ?? "");
  useEffect(() => onDirty(dirty), [dirty, onDirty]);

  return (
    <form onSubmit={(e) => { e.preventDefault(); run(async () => onSaved(await updateProduct(product.id, product.hasVariants
        // Un solo precio: las combinaciones (talla, color…) se actualizan con el mismo valor.
        ? { price: value, basePrice: value, combinations: (product.combinations ?? []).map((c) => ({ id: c.id, price: value, variantOptions: c.variantOptions })) }
        : { price: value })), "Precio actualizado"); }} className="max-w-sm space-y-4">
      <label className="block text-sm font-medium text-gray-700">Precio
        <input className={`${inputClass} mt-1 font-normal`} inputMode="numeric" placeholder="Ej.: 25000" value={price}
          onChange={(e) => { setPrice(e.target.value.replace(/\D/g, "")); reset(); }} />
      </label>
      {message}
      <button type="submit" disabled={saving || !(value > 0)} className={`${buttonClass} sm:w-auto sm:px-8`}>{saving ? "Guardando…" : "Guardar precio"}</button>
    </form>
  );
}
