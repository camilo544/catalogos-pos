"use client";

import { useState } from "react";
import Link from "next/link";
import { inputClass } from "@/components/auth/AuthShell";
import { useFeedback } from "@/components/panel/feedback";
import FlystockLoader from "@/components/ui/FlystockLoader";
import { savePublicInfo, type BodegaBrand } from "@/lib/panel";

/** Datos públicos de la tienda: los ven tus clientes en la cabecera de cada catálogo. */
export default function InfoTab({ brand, onChange }: { brand: BodegaBrand | null; onChange: (b: BodegaBrand) => void }) {
  if (!brand) return <FlystockLoader size="medium" label="Cargando tu información…" />;
  return <InfoForm key={brand.name} brand={brand} onChange={onChange} />;
}

function InfoForm({ brand, onChange }: { brand: BodegaBrand; onChange: (b: BodegaBrand) => void }) {
  const { toast } = useFeedback();
  const initial = { publicName: brand.publicName ?? "", phone: brand.phone ?? "", description: brand.description ?? "" };
  const [v, setV] = useState(initial);
  const [saving, setSaving] = useState(false);
  const dirty = v.publicName !== initial.publicName || v.phone !== initial.phone || v.description !== initial.description;
  const label = "block text-sm font-medium text-gray-700";

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const data = { publicName: v.publicName.trim(), phone: v.phone.replace(/\s/g, ""), description: v.description.trim() };
    setSaving(true);
    try { await savePublicInfo(data); onChange({ ...brand, ...data }); toast.success("Información guardada"); }
    catch (err) { toast.error((err as Error).message); } finally { setSaving(false); }
  }

  return (
    <form onSubmit={save} className="max-w-2xl space-y-5 rounded-xl border border-gray-200 bg-white p-5 sm:p-6">
      <div>
        <h2 className="font-semibold text-ink">Información de tu tienda</h2>
        <p className="mt-1 text-sm text-gray-600">Es lo que ven tus clientes en la cabecera de tus catálogos.</p>
      </div>
      <label className={label}>Nombre público
        <input className={`${inputClass} mt-1 font-normal`} value={v.publicName} maxLength={120} placeholder="Ej.: Distribuidora Urbano" onChange={(e) => setV({ ...v, publicName: e.target.value })} />
      </label>
      <label className={label}>WhatsApp de tu tienda
        <input className={`${inputClass} mt-1 font-normal`} inputMode="tel" maxLength={20} placeholder="+573001234567" value={v.phone} onChange={(e) => setV({ ...v, phone: e.target.value })} />
        <span className="mt-1 block text-xs font-normal text-gray-600">
          A este número llegan los pedidos de los catálogos que no tengan uno propio. Cada catálogo puede usar otro número: se cambia en <Link href="/catalogos" className="font-medium text-brand-700 underline">Catálogos → Editar</Link>.
        </span>
      </label>
      <label className={label}>Descripción <span className="font-normal text-gray-500">(opcional)</span>
        <textarea className={`${inputClass} mt-1 font-normal`} rows={4} value={v.description} placeholder="Cuenta a qué se dedica tu negocio" onChange={(e) => setV({ ...v, description: e.target.value })} />
      </label>
      <button type="submit" disabled={!dirty || saving} className="rounded-lg bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50">{saving ? "Guardando…" : "Guardar información"}</button>
    </form>
  );
}
