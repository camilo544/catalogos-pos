"use client";

import { useState } from "react";
import { useFeedback } from "@/components/panel/feedback";
import type { ProductItem } from "@/lib/products";
import StatusTab from "./StatusTab";
import PhotosTab from "./PhotosTab";
import InfoTab from "./InfoTab";
import PriceTab from "./PriceTab";
import VariantsTab from "./VariantsTab";

const TABS = [
  { id: "estado", label: "Estado" },
  { id: "fotos", label: "Fotos" },
  { id: "info", label: "Información" },
  { id: "variantes", label: "Variantes" },
  { id: "precio", label: "Precio" },
] as const;

export interface TabProps { product: ProductItem; onSaved: (p: ProductItem) => void; onDirty: (dirty: boolean) => void }

/** Cada pestaña guarda por separado, solo lo que ese grupo de datos cambia. */
export default function ProductEditor({ product, dirty, onChange, onDirty }: {
  product: ProductItem; dirty: boolean; onChange: (p: ProductItem) => void; onDirty: (d: boolean) => void;
}) {
  const { confirm } = useFeedback();
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("estado");
  const props: TabProps = { product, onSaved: (p) => onChange({ ...product, ...p }), onDirty };

  async function go(next: typeof tab) {
    if (next === tab) return;
    if (dirty && !(await confirm({ title: "Cambios sin guardar", message: "Si cambias de pestaña perderás lo que editaste y no guardaste.", confirmText: "Descartar cambios", danger: true }))) return;
    onDirty(false);
    setTab(next);
  }

  return (
    <div>
      <div role="tablist" aria-label="Secciones del producto" className="flex gap-6 overflow-x-auto overflow-y-hidden border-b border-gray-200 text-sm">
        {TABS.map((t) => (
          <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => go(t.id)}
            className={`-mb-px whitespace-nowrap border-b-2 pb-3 font-medium ${tab === t.id ? "border-brand-600 text-ink" : "border-transparent text-gray-500 hover:text-ink"}`}>
            {t.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" className="pt-5">
        {tab === "estado" && <StatusTab {...props} />}
        {tab === "fotos" && <PhotosTab {...props} />}
        {tab === "info" && <InfoTab {...props} />}
        {tab === "variantes" && <VariantsTab {...props} />}
        {tab === "precio" && <PriceTab {...props} />}
      </div>
    </div>
  );
}
