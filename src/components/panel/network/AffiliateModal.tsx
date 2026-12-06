"use client";

import { useState } from "react";
import Modal from "@/components/panel/Modal";
import { useFeedback } from "@/components/panel/feedback";
import { inputClass } from "@/components/auth/AuthShell";
import type { Catalog } from "@/lib/catalogs";
import { createChannel, updateChannel, type Channel } from "@/lib/panel";

interface Props { parents: Catalog[]; parentId?: string; channel?: Channel; onClose: () => void; onSaved: () => void }

/** Crear o editar un afiliado: solo tiene nombre y WhatsApp propios; lo demás lo hereda del catálogo base. */
export default function AffiliateModal({ parents, parentId, channel, onClose, onSaved }: Props) {
  const { toast, confirm } = useFeedback();
  const [name, setName] = useState(channel?.name ?? "");
  const [phone, setPhone] = useState(channel?.whatsappNumber ?? "");
  const [parent, setParent] = useState(parentId ?? parents[0]?.id ?? "");
  const [saving, setSaving] = useState(false);
  const dirty = channel ? name !== channel.name || phone !== channel.whatsappNumber : !!(name || phone);
  const phoneOk = /^\+?[0-9]{7,15}$/.test(phone.replace(/\s/g, ""));

  async function close() {
    if (dirty && !(await confirm({ title: "Cambios sin guardar", message: "Si cierras ahora se perderán.", confirmText: "Cerrar sin guardar", cancelText: "Seguir editando", danger: true }))) return;
    onClose();
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const data = { name: name.trim(), whatsappNumber: phone.replace(/\s/g, "") };
    try {
      if (channel) await updateChannel(channel.id, data); else await createChannel(parent, data);
      toast.success(channel ? "Afiliado actualizado" : "Afiliado agregado");
      onSaved();
    } catch (err) { toast.error((err as Error).message); setSaving(false); }
  }

  return (
    <Modal title={channel ? "Editar afiliado" : "Nuevo afiliado"} onClose={close}>
      <form onSubmit={save} className="space-y-4">
        {!channel && parents.length > 1 && (
          <label className="block text-sm font-medium text-gray-700">Catálogo base
            <select className={`${inputClass} mt-1 font-normal`} value={parent} onChange={(e) => setParent(e.target.value)}>
              {parents.map((p) => <option key={p.id} value={p.id}>{p.publicName || p.name}</option>)}
            </select>
          </label>
        )}
        <label className="block text-sm font-medium text-gray-700">Nombre del afiliado
          <input className={`${inputClass} mt-1 font-normal`} value={name} maxLength={255} onChange={(e) => setName(e.target.value)} />
        </label>
        <label className="block text-sm font-medium text-gray-700">WhatsApp
          <input className={`${inputClass} mt-1 font-normal`} inputMode="tel" placeholder="+573001234567" value={phone} onChange={(e) => setPhone(e.target.value)} />
          <span className="mt-1 block text-xs font-normal text-gray-600">Los pedidos de sus clientes le llegarán a este número.</span>
        </label>
        <div className="flex justify-end pt-2">
          <button type="submit" disabled={saving || !dirty || !name.trim() || !phoneOk} className="rounded-lg bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50">{saving ? "Guardando…" : channel ? "Guardar cambios" : "Agregar afiliado"}</button>
        </div>
      </form>
    </Modal>
  );
}
