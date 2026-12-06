"use client";

import { useEffect, useState } from "react";
import { useOwner } from "@/components/auth/AuthProvider";
import { FormMessage, buttonClass } from "@/components/auth/AuthShell";
import { useFeedback } from "@/components/panel/feedback";
import { createProduct, uploadImage } from "@/lib/products";
import { useVariantTypes } from "@/hooks/useVariantTypes";
import type { Selection } from "@/lib/variants";
import VariantsPicker, { variantsValid } from "./VariantsPicker";
import ImagesStep from "./ImagesStep";
import InfoStep, { type InfoValues } from "./InfoStep";

export default function ProductWizard({ onDirty, onCreated }: { onDirty: (d: boolean) => void; onCreated: () => void }) {
  const owner = useOwner();
  const { toast } = useFeedback();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [hasVariants, setHasVariants] = useState(false);
  const [selection, setSelection] = useState<Selection[]>([]);
  const { types, reload } = useVariantTypes(owner.bodegaId);
  const [files, setFiles] = useState<File[]>([]);
  const [info, setInfo] = useState<InfoValues>({ name: "", description: "", categoryId: "", price: "" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const price = Number(info.price);
  const dirty = files.length > 0 || !!(info.name || info.description || info.price);
  useEffect(() => onDirty(dirty), [dirty, onDirty]);
  const infoOk = !!(info.name.trim() && info.categoryId && price > 0);
  const canSave = files.length > 0 && infoOk && (!hasVariants || variantsValid(selection));

  async function save() {
    setSaving(true);
    setError("");
    try {
      const imageUrls = await Promise.all(files.map(uploadImage));
      await createProduct({ bodegaId: owner.bodegaId, ...info, price, imageUrls, variants: hasVariants && types ? { types, selection } : undefined });
      onDirty(false);
      toast.success("Producto creado");
      onCreated();
    } catch (e) {
      setError((e as Error).message);
      toast.error((e as Error).message);
      setSaving(false);
    }
  }

  const steps = ["Fotos", "Datos", "Variantes"];
  return (
    <div>
      <ol className="mb-6 flex gap-6 border-b border-gray-200 text-sm">
        {steps.map((label, i) => (
          <li key={label} aria-current={step === i + 1 ? "step" : undefined}
            className={`-mb-px border-b-2 pb-3 font-medium ${step === i + 1 ? "border-brand-600 text-ink" : "border-transparent text-gray-500"}`}>
            {i + 1}. {label}
          </li>
        ))}
      </ol>

      <div className="rounded-xl border border-gray-200 bg-white p-5 sm:p-6">
        {step === 1 && <ImagesStep files={files} onChange={setFiles} />}
        {step === 2 && <InfoStep values={info} onChange={setInfo} cover={files[0]} />}
        {step === 3 && (
          <div>
            <h2 className="font-semibold text-ink">Variantes <span className="font-normal text-gray-500">(opcional)</span></h2>
            <label className="mt-3 flex cursor-pointer items-center gap-3 text-sm text-gray-700">
              <input type="checkbox" checked={hasVariants} onChange={(e) => setHasVariants(e.target.checked)} className="h-4 w-4 accent-brand-600" />
              Este producto viene en distintas tallas, colores u otras opciones
            </label>
            {hasVariants && (
              <div className="mt-5">
                {types === null ? <p className="text-sm text-gray-600">Cargando tus variantes…</p>
                  : <VariantsPicker bodegaId={owner.bodegaId} types={types} selection={selection} onChange={setSelection} reload={reload} />}
              </div>
            )}
          </div>
        )}
      </div>

      {error && <div className="mt-4"><FormMessage kind="error">{error}</FormMessage></div>}
      <div className="mt-5 flex items-center justify-end gap-3">
        {step === 1 && !files.length && <p className="mr-auto text-sm text-gray-600">Agrega al menos una foto para continuar.</p>}
        {step > 1 && (
          <button type="button" disabled={saving} onClick={() => setStep((step - 1) as 1 | 2)}
            className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-white disabled:opacity-50">Atrás</button>
        )}
        {step < 3 ? (
          <button type="button" className={`${buttonClass} sm:w-auto sm:px-8`} disabled={step === 1 ? !files.length : !infoOk} onClick={() => setStep((step + 1) as 2 | 3)}>Siguiente</button>
        ) : (
          <button type="button" className={`${buttonClass} sm:w-auto sm:px-8`} disabled={!canSave || saving} onClick={save}>
            {saving ? "Guardando…" : "Guardar producto"}
          </button>
        )}
      </div>
    </div>
  );
}
