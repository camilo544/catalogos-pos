"use client";

import { useEffect, useState } from "react";
import Modal from "@/components/panel/Modal";
import { useFeedback } from "@/components/panel/feedback";
import { inputClass } from "@/components/auth/AuthShell";
import { createCatalog, listCatalogs, type Catalog } from "@/lib/catalogs";
import { addParent } from "@/lib/panel";

/** Crea un catálogo general nuevo para la red, o usa uno que ya existe (debe ser de "todos los productos"). */
export default function AddParentModal({ current, onClose, onDone }: { current: Catalog[]; onClose: () => void; onDone: () => void }) {
  const { toast } = useFeedback();
  const [existing, setExisting] = useState<Catalog[] | null>(null);
  const [mode, setMode] = useState<"new" | "existing">("new");
  const [name, setName] = useState("");
  const [pick, setPick] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    listCatalogs().then((all) => setExisting(all.filter((c) => c.type === "all" && !current.some((p) => p.id === c.id)))).catch(() => setExisting([]));
  }, [current]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const id = mode === "new" ? (await createCatalog({ name, type: "all", categoryIds: [], productIds: [], whatsappNumber: "" })).id : pick;
      await addParent(id);
      toast.success("Catálogo agregado a tu red de ventas");
      onDone();
    } catch (err) { toast.error((err as Error).message); setSaving(false); }
  }

  const ok = mode === "new" ? !!name.trim() : !!pick;
  return (
    <Modal title="Nuevo catálogo para la red" onClose={() => !saving && onClose()}>
      <form onSubmit={save} className="space-y-4">
        <p className="text-sm text-gray-600">Tus afiliados venderán desde este catálogo, con todos tus productos.</p>
        <fieldset className="space-y-2 text-sm text-gray-700">
          <label className="flex items-center gap-2"><input type="radio" checked={mode === "new"} onChange={() => setMode("new")} className="accent-brand-600" /> Crear uno nuevo</label>
          <label className="flex items-center gap-2"><input type="radio" checked={mode === "existing"} onChange={() => setMode("existing")} disabled={!existing?.length} className="accent-brand-600" /> Usar uno que ya tengo {existing && !existing.length && <span className="text-gray-500">(no tienes catálogos generales disponibles)</span>}</label>
        </fieldset>
        {mode === "new"
          ? <label className="block text-sm font-medium text-gray-700">Nombre del catálogo<input className={`${inputClass} mt-1 font-normal`} value={name} maxLength={255} onChange={(e) => setName(e.target.value)} /></label>
          : <select className={inputClass} value={pick} aria-label="Catálogo" onChange={(e) => setPick(e.target.value)}><option value="">Elige un catálogo</option>{existing?.map((c) => <option key={c.id} value={c.id}>{c.publicName || c.name}</option>)}</select>}
        <div className="flex justify-end pt-2"><button type="submit" disabled={!ok || saving} className="rounded-lg bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50">{saving ? "Guardando…" : "Agregar a la red"}</button></div>
      </form>
    </Modal>
  );
}
