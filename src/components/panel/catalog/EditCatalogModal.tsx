"use client";

import { useState } from "react";
import Modal from "@/components/panel/Modal";
import { useFeedback } from "@/components/panel/feedback";
import { inputClass } from "@/components/auth/AuthShell";
import { updateCatalog, type Catalog } from "@/lib/catalogs";

export default function EditCatalogModal({ catalog, onClose, onSaved }: { catalog: Catalog; onClose: () => void; onSaved: () => void }) {
  const { toast, confirm } = useFeedback();
  const [v, setV] = useState({
    name: catalog.name, publicName: catalog.publicName ?? "", description: catalog.description ?? "",
    whatsappNumber: catalog.whatsappNumber ?? "", isActive: catalog.isActive,
  });
  const [saving, setSaving] = useState(false);
  const dirty = v.name !== catalog.name || v.publicName !== (catalog.publicName ?? "") || v.description !== (catalog.description ?? "")
    || v.whatsappNumber !== (catalog.whatsappNumber ?? "") || v.isActive !== catalog.isActive;
  const set = (patch: Partial<typeof v>) => setV((x) => ({ ...x, ...patch }));
  const label = "block text-sm font-medium text-gray-700";

  async function close() {
    if (dirty && !(await confirm({ title: "Cambios sin guardar", message: "Si cierras ahora se perderán los cambios.", confirmText: "Cerrar sin guardar", cancelText: "Seguir editando", danger: true }))) return;
    onClose();
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await updateCatalog(catalog.id, { ...v, name: v.name.trim(), publicName: v.publicName.trim(), description: v.description.trim() });
      toast.success("Catálogo actualizado");
      onSaved();
    } catch (err) { toast.error((err as Error).message); setSaving(false); }
  }

  return (
    <Modal title={`Editar: ${catalog.name}`} onClose={close} size="lg">
      <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
        <label className={label}>Nombre interno
          <input className={`${inputClass} mt-1 font-normal`} value={v.name} maxLength={255} onChange={(e) => set({ name: e.target.value })} />
        </label>
        <label className={label}>Nombre público <span className="font-normal text-gray-500">(el que ven tus clientes)</span>
          <input className={`${inputClass} mt-1 font-normal`} value={v.publicName} maxLength={255} onChange={(e) => set({ publicName: e.target.value })} />
        </label>
        <label className={`${label} sm:col-span-2`}>Descripción <span className="font-normal text-gray-500">(opcional)</span>
          <textarea className={`${inputClass} mt-1 font-normal`} rows={3} value={v.description} onChange={(e) => set({ description: e.target.value })} />
        </label>
        <label className={label}>WhatsApp para pedidos
          <input className={`${inputClass} mt-1 font-normal`} inputMode="tel" placeholder="Ej.: 573101234567" value={v.whatsappNumber}
            onChange={(e) => set({ whatsappNumber: e.target.value.replace(/\D/g, "") })} />
        </label>
        <label className="flex cursor-pointer items-center gap-3 self-end pb-2.5 text-sm text-gray-700">
          <input type="checkbox" checked={v.isActive} onChange={(e) => set({ isActive: e.target.checked })} className="h-4 w-4 accent-brand-600" />
          Catálogo activo (visible para tus clientes)
        </label>
        <div className="flex justify-end sm:col-span-2">
          <button type="submit" disabled={!dirty || saving || !v.name.trim()} className="rounded-lg bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50">{saving ? "Guardando…" : "Guardar cambios"}</button>
        </div>
      </form>
    </Modal>
  );
}
