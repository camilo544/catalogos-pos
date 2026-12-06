"use client";

import { useState } from "react";
import { LuX } from "react-icons/lu";
import { useFeedback } from "@/components/panel/feedback";
import { inputClass } from "@/components/auth/AuthShell";
import { MAX_COMBINATIONS, addVariantOptions, combinationCount, createVariant, type Selection, type VariantType } from "@/lib/variants";

interface Props {
  bodegaId: string;
  types: VariantType[];
  selection: Selection[];
  onChange: (s: Selection[]) => void;
  /** Recarga los tipos de variante después de crear uno nuevo o agregar opciones. */
  reload: () => Promise<unknown>;
}

const chip = "rounded-full border px-3 py-1 text-sm transition";

/** Tipos de variante propios del usuario (talla, color, sabor…) y las opciones que usa este producto. */
export default function VariantsPicker({ bodegaId, types, selection, onChange, reload }: Props) {
  const { toast } = useFeedback();
  const [newName, setNewName] = useState("");
  const [newValues, setNewValues] = useState("");
  const [creating, setCreating] = useState(false);
  const [adding, setAdding] = useState<Record<string, string>>({});
  const used = new Set(selection.map((s) => s.variantId));
  const count = combinationCount(selection);
  const splitValues = (v: string) => [...new Set(v.split(",").map((x) => x.trim()).filter(Boolean))];

  const toggleType = (id: string) => onChange(used.has(id) ? selection.filter((s) => s.variantId !== id) : [...selection, { variantId: id, optionIds: [] }]);
  const toggleOption = (variantId: string, optionId: string) =>
    onChange(selection.map((s) => s.variantId !== variantId ? s : { ...s, optionIds: s.optionIds.includes(optionId) ? s.optionIds.filter((o) => o !== optionId) : [...s.optionIds, optionId] }));

  async function createType() {
    const values = splitValues(newValues);
    if (!newName.trim() || !values.length) return;
    setCreating(true);
    try {
      await createVariant(bodegaId, newName, values);
      await reload();
      setNewName(""); setNewValues("");
      toast.success(`Variante "${newName.trim()}" creada`);
    } catch (e) { toast.error((e as Error).message); }
    finally { setCreating(false); }
  }

  async function addOption(type: VariantType) {
    const values = splitValues(adding[type.id] ?? "").filter((v) => !type.options.some((o) => o.value.toLowerCase() === v.toLowerCase()));
    if (!values.length) return;
    try {
      await addVariantOptions(type.id, values);
      setAdding((a) => ({ ...a, [type.id]: "" }));
      await reload();
    } catch (e) { toast.error((e as Error).message); }
  }

  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm font-medium text-gray-700">¿Qué varía en este producto?</p>
        <p className="mt-1 text-sm text-gray-600">Elige las variantes que ya creaste o crea una nueva, como talla, color o sabor.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {types.map((t) => (
            <button key={t.id} type="button" onClick={() => toggleType(t.id)} aria-pressed={used.has(t.id)}
              className={`${chip} ${used.has(t.id) ? "border-brand-600 bg-brand-600 text-white" : "border-gray-300 text-gray-700 hover:border-brand-600"}`}>{t.name}</button>
          ))}
          {!types.length && <p className="text-sm text-gray-500">Aún no tienes variantes. Crea la primera abajo.</p>}
        </div>
      </div>

      {selection.map((s) => {
        const type = types.find((t) => t.id === s.variantId);
        if (!type) return null;
        return (
          <fieldset key={type.id} className="rounded-lg border border-gray-200 p-4">
            <legend className="flex items-center gap-2 px-1 text-sm font-semibold text-ink">
              {type.name}
              <button type="button" onClick={() => toggleType(type.id)} aria-label={`Quitar ${type.name}`} className="rounded p-0.5 text-gray-500 hover:bg-gray-100"><LuX className="h-3.5 w-3.5" aria-hidden /></button>
            </legend>
            <div className="flex flex-wrap gap-2">
              {type.options.map((o) => (
                <button key={o.id} type="button" onClick={() => toggleOption(type.id, o.id)} aria-pressed={s.optionIds.includes(o.id)}
                  className={`${chip} ${s.optionIds.includes(o.id) ? "border-brand-600 bg-brand-50 font-medium text-brand-700" : "border-gray-300 text-gray-700 hover:border-brand-600"}`}>{o.value}</button>
              ))}
            </div>
            <div className="mt-3 flex gap-2">
              <input className={`${inputClass} py-2`} placeholder="Agregar opciones (separadas por coma)" aria-label={`Agregar opciones a ${type.name}`}
                value={adding[type.id] ?? ""} onChange={(e) => setAdding((a) => ({ ...a, [type.id]: e.target.value }))}
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addOption(type); } }} />
              <button type="button" onClick={() => addOption(type)} className="shrink-0 rounded-lg border border-brand-600 px-4 text-sm font-medium text-brand-700 hover:bg-brand-50">Agregar</button>
            </div>
          </fieldset>
        );
      })}

      <fieldset className="rounded-lg border border-dashed border-gray-300 p-4">
        <legend className="px-1 text-sm font-semibold text-ink">Crear una variante nueva</legend>
        <div className="grid gap-3 sm:grid-cols-[1fr_2fr_auto]">
          <input className={`${inputClass} py-2`} placeholder="Nombre (ej.: Talla)" aria-label="Nombre de la variante" value={newName} onChange={(e) => setNewName(e.target.value)} />
          <input className={`${inputClass} py-2`} placeholder="Opciones separadas por coma (ej.: S, M, L)" aria-label="Opciones de la variante" value={newValues} onChange={(e) => setNewValues(e.target.value)} />
          <button type="button" disabled={creating || !newName.trim() || !splitValues(newValues).length} onClick={createType}
            className="rounded-lg border border-brand-600 px-4 py-2 text-sm font-medium text-brand-700 hover:bg-brand-50 disabled:opacity-50">{creating ? "Creando…" : "Crear"}</button>
        </div>
      </fieldset>

      {selection.length > 0 && (
        <p role="status" className={`text-sm ${count > MAX_COMBINATIONS ? "text-red-700" : "text-gray-600"}`}>
          {count === 0 ? "Elige al menos una opción de cada variante."
            : count > MAX_COMBINATIONS ? `Son ${count} combinaciones; el máximo es ${MAX_COMBINATIONS}. Quita algunas opciones.`
            : `Tus clientes podrán elegir entre ${count} ${count === 1 ? "combinación" : "combinaciones"}, todas al mismo precio.`}
        </p>
      )}
    </div>
  );
}

/** Válido para guardar: cada tipo elegido tiene opciones y no se pasa del máximo. */
export const variantsValid = (selection: Selection[]) =>
  selection.length > 0 && selection.every((s) => s.optionIds.length > 0) && combinationCount(selection) <= MAX_COMBINATIONS;
