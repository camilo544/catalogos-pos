"use client";

import { useState } from "react";
import { LuTrash2 } from "react-icons/lu";
import Modal from "@/components/panel/Modal";
import { useFeedback } from "@/components/panel/feedback";
import { inputClass } from "@/components/auth/AuthShell";
import { createLabel, deleteLabel, updateLabel, type OrderLabel } from "@/lib/orders";

const COLORS = ["#6b7280", "#ef4444", "#f59e0b", "#10b981", "#3b82f6", "#8b5cf6", "#ec4899", "#14b8a6"];

function Swatches({ value, onPick }: { value: string; onPick: (c: string) => void }) {
  return (
    <div role="radiogroup" aria-label="Color" className="flex gap-1.5">
      {COLORS.map((c) => (
        <button key={c} type="button" role="radio" aria-checked={value === c} aria-label={c} onClick={() => onPick(c)}
          className={`h-6 w-6 rounded-full border-2 ${value === c ? "border-ink" : "border-transparent"}`} style={{ background: c }} />
      ))}
    </div>
  );
}

/** Crea, renombra, recolorea y elimina las etiquetas de órdenes. Cada cambio se guarda al instante. */
export default function LabelsModal({ labels, onClose, onChanged }: { labels: OrderLabel[]; onClose: () => void; onChanged: () => void }) {
  const { toast, confirm } = useFeedback();
  const [name, setName] = useState("");
  const [color, setColor] = useState(COLORS[3]);
  const [busy, setBusy] = useState(false);

  async function run(fn: () => Promise<unknown>, ok?: string) {
    setBusy(true);
    try { await fn(); if (ok) toast.success(ok); onChanged(); } catch (e) { toast.error((e as Error).message); } finally { setBusy(false); }
  }
  async function remove(l: OrderLabel) {
    if (await confirm({ title: "Eliminar etiqueta", message: <>¿Deseas eliminar <strong>{l.name}</strong>? Las órdenes que la tengan quedarán sin etiqueta.</>, confirmText: "Eliminar", danger: true })) await run(() => deleteLabel(l.id), "Etiqueta eliminada");
  }

  return (
    <Modal title="Etiquetas de órdenes" onClose={onClose}>
      <p className="text-sm text-gray-600">Úsalas para organizar tus órdenes, por ejemplo “Pagada” o “Por despachar”.</p>
      <ul className="mt-4 space-y-3">
        {labels.map((l) => (
          <li key={l.id} className="space-y-2 rounded-lg border border-gray-200 p-3">
            <input defaultValue={l.name} maxLength={60} aria-label={`Nombre de la etiqueta ${l.name}`} disabled={busy} className={`${inputClass} py-2`}
              onBlur={(e) => { const v = e.target.value.trim(); if (v && v !== l.name) run(() => updateLabel(l.id, { name: v })); else e.target.value = l.name; }} />
            <div className="flex items-center justify-between gap-3">
              <Swatches value={l.color} onPick={(c) => run(() => updateLabel(l.id, { color: c }))} />
              <button type="button" onClick={() => remove(l)} aria-label={`Eliminar ${l.name}`} className="rounded-lg p-2 text-gray-500 hover:bg-red-50 hover:text-red-700"><LuTrash2 className="h-4 w-4" aria-hidden /></button>
            </div>
          </li>
        ))}
        {!labels.length && <li className="text-sm text-gray-500">Aún no tienes etiquetas.</li>}
      </ul>
      <form className="mt-6 space-y-3 border-t border-gray-200 pt-5" onSubmit={(e) => { e.preventDefault(); const n = name.trim(); if (n) run(async () => { await createLabel(n, color); setName(""); }, "Etiqueta creada"); }}>
        <p className="text-sm font-medium text-ink">Nueva etiqueta</p>
        <div className="flex flex-wrap items-center gap-3">
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} placeholder="Nombre" aria-label="Nombre de la nueva etiqueta" className={`${inputClass} min-w-0 flex-1 py-2`} />
          <Swatches value={color} onPick={setColor} />
          <button type="submit" disabled={busy || !name.trim()} className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50">Crear</button>
        </div>
      </form>
    </Modal>
  );
}
