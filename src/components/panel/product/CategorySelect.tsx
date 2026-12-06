"use client";

import { useEffect, useState } from "react";
import Modal from "@/components/panel/Modal";
import { useFeedback } from "@/components/panel/feedback";
import { inputClass } from "@/components/auth/AuthShell";
import { createCategory, getCategories, type Category } from "@/lib/products";

const NEW = "__new__";

/** Select de categorías; la última opción abre una ventana pequeña para crear una nueva sin salir del formulario. */
export default function CategorySelect({ value, onChange, className = "" }: { value: string; onChange: (id: string) => void; className?: string }) {
  const { toast } = useFeedback();
  const [categories, setCategories] = useState<Category[] | null>(null);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => { getCategories().then(setCategories).catch(() => setCategories([])); }, []);

  async function create() {
    const n = name.trim();
    if (!n || saving) return;
    setSaving(true);
    try {
      const cat = await createCategory(n);
      setCategories((prev) => [...(prev ?? []), cat]);
      onChange(cat.id);
      toast.success(`Categoría "${cat.name}" creada`);
      setOpen(false);
      setName("");
    } catch (e) { toast.error((e as Error).message); }
    finally { setSaving(false); }
  }

  return (
    <>
      <label className={`block text-sm font-medium text-gray-700 ${className}`}>Categoría
        <select className={`${inputClass} mt-1 font-normal`} value={value} disabled={categories === null}
          onChange={(e) => (e.target.value === NEW ? setOpen(true) : onChange(e.target.value))}>
          <option value="">{categories === null ? "Cargando…" : "Selecciona una categoría"}</option>
          {categories?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          <option value={NEW}>+ Agregar categoría…</option>
        </select>
      </label>

      {open && (
        <Modal title="Nueva categoría" onClose={() => !saving && setOpen(false)}>
          {/* Sin <form>: este modal vive dentro del formulario del producto. */}
          <label className="block text-sm font-medium text-gray-700">Nombre de la categoría
            <input autoFocus className={`${inputClass} mt-1 font-normal`} value={name} maxLength={60} placeholder="Ej.: Camisetas"
              onChange={(e) => setName(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); create(); } }} />
          </label>
          <div className="mt-6 flex justify-end gap-3">
            <button type="button" disabled={saving} onClick={() => setOpen(false)} className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50">Cancelar</button>
            <button type="button" disabled={saving || !name.trim()} onClick={create} className="rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50">{saving ? "Creando…" : "Crear categoría"}</button>
          </div>
        </Modal>
      )}
    </>
  );
}
