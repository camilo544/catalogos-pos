"use client";

import { useEffect, useMemo, useState } from "react";
import { useOwner } from "@/components/auth/AuthProvider";
import { buttonClass } from "@/components/auth/AuthShell";
import { useFeedback } from "@/components/panel/feedback";
import { useVariantTypes } from "@/hooks/useVariantTypes";
import { updateProduct } from "@/lib/products";
import { buildCombinations, type Selection } from "@/lib/variants";
import VariantsPicker, { variantsValid } from "../VariantsPicker";
import { useSave } from "./useSave";
import type { TabProps } from "./ProductEditor";

export default function VariantsTab({ product, onSaved, onDirty }: TabProps) {
  const owner = useOwner();
  const { confirm } = useFeedback();
  const { types, reload } = useVariantTypes(owner.bodegaId);
  const initialSel = useMemo<Selection[]>(
    () => (product.hasVariants ? (product.productVariants ?? []).map((v) => ({ variantId: v.variantId, optionIds: v.selectedOptionIds })) : []),
    [product],
  );
  const [enabled, setEnabled] = useState(!!product.hasVariants);
  const [selection, setSelection] = useState<Selection[]>(initialSel);
  const { saving, run, message } = useSave();

  const dirty = enabled !== !!product.hasVariants || (enabled && JSON.stringify(selection) !== JSON.stringify(initialSel));
  useEffect(() => onDirty(dirty), [dirty, onDirty]);
  const valid = !enabled || variantsValid(selection);

  async function save() {
    if (!enabled && product.hasVariants && !(await confirm({
      title: "Quitar variantes",
      message: "El producto dejará de tener tallas, colores u otras opciones y se venderá como un solo artículo.",
      confirmText: "Quitar variantes", danger: true,
    }))) return;
    run(async () => {
      if (!enabled) { onSaved(await updateProduct(product.id, { hasVariants: false, productVariants: [], combinations: [] })); return; }
      const price = product.price ?? 0;
      onSaved(await updateProduct(product.id, {
        hasVariants: true,
        basePrice: price,
        productVariants: selection.map((s) => ({ variantId: s.variantId, selectedOptionIds: s.optionIds })),
        combinations: buildCombinations(types ?? [], selection, price, product.combinations),
      }));
    }, "Variantes actualizadas");
  }

  return (
    <div>
      <label className="flex cursor-pointer items-center gap-3 text-sm text-gray-700">
        <input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} className="h-4 w-4 accent-brand-600" />
        Este producto viene en distintas tallas, colores u otras opciones
      </label>
      {enabled && (
        <div className="mt-5">
          {types === null ? <p className="text-sm text-gray-600">Cargando tus variantes…</p>
            : <VariantsPicker bodegaId={owner.bodegaId} types={types} selection={selection} onChange={setSelection} reload={reload} />}
        </div>
      )}
      <div className="mt-4 min-h-5">{message}</div>
      <button type="button" disabled={saving || !dirty || !valid} onClick={save} className={`${buttonClass} mt-2 sm:w-auto sm:px-8`}>{saving ? "Guardando…" : "Guardar variantes"}</button>
    </div>
  );
}
