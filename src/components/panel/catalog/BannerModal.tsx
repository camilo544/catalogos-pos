"use client";

import { useEffect, useMemo, useState } from "react";
import Modal from "@/components/panel/Modal";
import { useFeedback } from "@/components/panel/feedback";
import { uploadCatalogBanner, type Catalog } from "@/lib/catalogs";

const MAX = 5 * 1024 * 1024; // límite del backend

export default function BannerModal({ catalog, onClose, onSaved }: { catalog: Catalog; onClose: () => void; onSaved: (url: string) => void }) {
  const { toast } = useFeedback();
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const preview = useMemo(() => (file ? URL.createObjectURL(file) : catalog.bannerUrl ?? ""), [file, catalog.bannerUrl]);
  useEffect(() => () => { if (file) URL.revokeObjectURL(preview); }, [file, preview]);

  function pick(f?: File) {
    if (!f) return;
    if (!f.type.startsWith("image/")) return toast.error("Elige una imagen");
    if (f.size > MAX) return toast.error("El banner pesa más de 5 MB");
    setFile(f);
  }

  async function save() {
    if (!file) return;
    setSaving(true);
    try { const url = await uploadCatalogBanner(catalog.id, file); toast.success("Banner actualizado"); onSaved(url); }
    catch (e) { toast.error((e as Error).message); setSaving(false); }
  }

  return (
    <Modal title="Banner del catálogo" onClose={() => !saving && onClose()} size="lg">
      <p className="text-sm text-gray-600">Es la portada de tu catálogo. Se muestra completa, sin recortar. Máximo 5 MB.</p>
      <div className="mt-4 overflow-hidden rounded-lg border border-gray-200 bg-gray-50">
        {preview
          // eslint-disable-next-line @next/next/no-img-element
          ? <img src={preview} alt="Vista previa del banner" className="mx-auto h-auto max-h-[55vh] w-auto max-w-full" />
          : <p className="py-14 text-center text-sm text-gray-500">Este catálogo aún no tiene banner.</p>}
      </div>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <label className="cursor-pointer rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-ink hover:bg-gray-50">
          {file ? "Elegir otra imagen" : "Elegir imagen"}
          <input type="file" accept="image/*" className="hidden" onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ""; }} />
        </label>
        <button type="button" disabled={!file || saving} onClick={save} className="rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50">{saving ? "Subiendo…" : "Guardar banner"}</button>
      </div>
    </Modal>
  );
}
