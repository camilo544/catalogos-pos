"use client";

import { useFeedback } from "@/components/panel/feedback";
import { updateProduct } from "@/lib/products";
import { useSave } from "./useSave";
import type { TabProps } from "./ProductEditor";

export default function StatusTab({ product, onSaved }: TabProps) {
  // Backend nuevo: campo propio showInCatalog (no toca el POS). Backend anterior: se usa status.
  const legacy = product.showInCatalog === undefined;
  const active = legacy ? product.status !== "inactive" : !!product.showInCatalog;
  const { saving, run, message } = useSave();
  const { confirm } = useFeedback();

  async function toggle() {
    if (active && !(await confirm({ title: "Ocultar producto", message: legacy ? "Dejará de mostrarse en tus catálogos públicos. No se borra y puedes volver a activarlo cuando quieras." : "Dejará de mostrarse en tus catálogos públicos. No se borra, sigue activo en tu punto de venta y puedes volver a mostrarlo cuando quieras.", confirmText: "Ocultar" }))) return;
    run(async () => onSaved(await updateProduct(product.id, legacy ? { status: active ? "inactive" : "active" } : { showInCatalog: !active })), active ? "Producto oculto del catálogo" : "Producto visible en el catálogo");
  }

  return (
    <div>
      <div className="flex items-center justify-between gap-6">
        <div>
          <p className="font-medium text-ink">Mostrar en mis catálogos</p>
          <p className="mt-1 text-sm text-gray-600">
            {active ? "El producto se ve en tus catálogos públicos." : "El producto está oculto: no se muestra en ningún catálogo público, pero no se borra."}
          </p>
        </div>
        <button role="switch" aria-checked={active} aria-label="Mostrar en mis catálogos" disabled={saving}
          onClick={toggle}
          className={`relative h-6 w-11 shrink-0 rounded-full transition-colors disabled:opacity-50 ${active ? "bg-brand-600" : "bg-gray-300"}`}>
          <span className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${active ? "translate-x-5" : ""}`} />
        </button>
      </div>
      <div className="mt-4 min-h-5">{message}</div>
    </div>
  );
}
