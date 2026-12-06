"use client";

import { useEffect, useState } from "react";
import { LuMinus, LuPlus, LuSearch, LuX } from "react-icons/lu";
import { inputClass } from "@/components/auth/AuthShell";
import Modal from "@/components/panel/Modal";
import { useFeedback } from "@/components/panel/feedback";
import { listCatalogs, type Catalog } from "@/lib/catalogs";
import { cop, createOrder, type NewOrderInput, type Order } from "@/lib/orders";
import { getProduct, listProducts, type ProductItem } from "@/lib/products";

interface Line { key: string; productId: string; combinationId?: string; name: string; image?: string; variants: { variantName: string; optionValue: string }[]; price: number; qty: number }

/** Orden creada por el dueño (por ejemplo, un pedido que llegó por chat). El servidor recalcula precios y ofertas igual que en el catálogo. */
export default function CreateOrderModal({ onClose, onCreated }: { onClose: () => void; onCreated: (o: Order) => void }) {
  const { toast, confirm } = useFeedback();
  const [catalogs, setCatalogs] = useState<Catalog[]>([]);
  const [catalogId, setCatalogId] = useState("");
  const [c, setC] = useState({ customerName: "", customerPhone: "", customerEmail: "", customerAddress: "", customerNeighborhood: "", customerCity: "", customerDepartment: "", notes: "" });
  const [lines, setLines] = useState<Line[]>([]);
  const [search, setSearch] = useState("");
  const [results, setResults] = useState<ProductItem[] | null>(null);
  const [options, setOptions] = useState<{ product: ProductItem; rows: Line[] } | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => { listCatalogs().then((l) => setCatalogs(l.filter((x) => x.isActive))).catch(() => {}); }, []);
  useEffect(() => {
    const t = setTimeout(() => { listProducts({ search: search.trim(), status: "active", limit: 8 }).then((p) => setResults(p.data)).catch(() => setResults([])); }, 300);
    return () => clearTimeout(t);
  }, [search]);

  const dirty = lines.length > 0 || Object.values(c).some(Boolean);
  const total = lines.reduce((s, l) => s + l.price * l.qty, 0);
  const upd = (patch: Partial<typeof c>) => setC((x) => ({ ...x, ...patch }));

  async function close() {
    if (dirty && !(await confirm({ title: "Descartar orden", message: "Aún no la has creado. Si cierras ahora se perderán los datos.", confirmText: "Descartar", cancelText: "Seguir editando", danger: true }))) return;
    onClose();
  }

  const addLine = (l: Line) => setLines((cur) => {
    const same = cur.find((x) => x.key === l.key);
    return same ? cur.map((x) => (x.key === l.key ? { ...x, qty: x.qty + 1 } : x)) : [...cur, l];
  });

  async function pick(p: ProductItem) {
    const base: Line = { key: p.id, productId: p.id, name: p.name, image: p.imageUrl, variants: [], price: p.price ?? 0, qty: 1 };
    try {
      const full = await getProduct(p.id);
      if (!full.hasVariants || !full.combinations?.length) return addLine(base);
      const names = new Map((full.productVariants ?? []).map((v) => [v.variantId, v.variant?.name ?? "Variante"]));
      setOptions({
        product: p,
        rows: full.combinations.map((combo) => ({
          ...base, key: `${p.id}:${combo.id}`, combinationId: combo.id, price: combo.price,
          variants: combo.variantOptions.map((o) => ({ variantName: names.get(o.variantId) ?? "Variante", optionValue: o.value })),
        })),
      });
    } catch (e) { toast.error((e as Error).message); }
  }

  async function save() {
    setSaving(true);
    const input: NewOrderInput = {
      ...(catalogId ? { catalogId } : {}),
      ...Object.fromEntries(Object.entries(c).filter(([, v]) => v.trim()).map(([k, v]) => [k, v.trim()])),
      items: lines.map((l) => ({
        productId: l.productId, ...(l.combinationId ? { combinationId: l.combinationId } : {}), productName: l.name,
        ...(l.image ? { productImageUrl: l.image } : {}), ...(l.variants.length ? { variantOptions: l.variants } : {}),
        quantity: l.qty, unitPrice: l.price, totalPrice: l.price * l.qty,
      })),
    };
    try { const o = await createOrder(input); toast.success(`Orden #${o.orderNumber} creada`); onCreated(o); }
    catch (e) { toast.error((e as Error).message); setSaving(false); }
  }

  const f = "block text-sm font-medium text-gray-700";
  return (
    <Modal title="Nueva orden" onClose={close} size="xl">
      <div className="grid gap-8 lg:grid-cols-2">
        <section aria-label="Cliente" className="space-y-3">
          <h3 className="text-sm font-semibold text-ink">Cliente</h3>
          <label className={f}>Catálogo <span className="font-normal text-gray-500">(opcional)</span>
            <select className={`${inputClass} mt-1 py-2 font-normal`} value={catalogId} onChange={(e) => setCatalogId(e.target.value)}>
              <option value="">Sin catálogo</option>
              {catalogs.map((x) => <option key={x.id} value={x.id}>{x.publicName || x.name}</option>)}
            </select>
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            {([["customerName", "Nombre"], ["customerPhone", "WhatsApp"], ["customerEmail", "Correo"], ["customerAddress", "Dirección"], ["customerNeighborhood", "Barrio"], ["customerCity", "Ciudad"], ["customerDepartment", "Departamento"]] as const).map(([k, label]) => (
              <label key={k} className={f}>{label}<input className={`${inputClass} mt-1 py-2 font-normal`} value={c[k]} onChange={(e) => upd({ [k]: e.target.value })} /></label>
            ))}
          </div>
          <label className={f}>Notas<textarea rows={2} className={`${inputClass} mt-1 font-normal`} value={c.notes} onChange={(e) => upd({ notes: e.target.value })} /></label>
        </section>

        <section aria-label="Productos" className="space-y-3">
          <h3 className="text-sm font-semibold text-ink">Productos</h3>
          <div className="relative">
            <LuSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" aria-hidden />
            <input type="search" value={search} onChange={(e) => { setSearch(e.target.value); setOptions(null); }} placeholder="Buscar producto por nombre" aria-label="Buscar producto" className={`${inputClass} py-2 pl-9`} />
          </div>

          {options ? (
            <div className="rounded-lg border border-gray-200 p-3">
              <p className="mb-2 flex items-center justify-between text-sm font-medium text-ink">{options.product.name}<button type="button" onClick={() => setOptions(null)} className="text-xs font-normal text-brand-700 hover:underline">Volver</button></p>
              <ul className="max-h-48 divide-y divide-gray-100 overflow-y-auto">
                {options.rows.map((r) => (
                  <li key={r.key} className="flex items-center justify-between gap-3 py-2 text-sm">
                    <span className="min-w-0 truncate">{r.variants.map((v) => `${v.variantName}: ${v.optionValue}`).join(" · ")} <span className="text-gray-500">— {cop.format(r.price)}</span></span>
                    <button type="button" onClick={() => { addLine(r); setOptions(null); }} className="shrink-0 rounded-md border border-brand-600 px-3 py-1 text-xs font-medium text-brand-700 hover:bg-brand-50">Agregar</button>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <ul className="max-h-48 divide-y divide-gray-100 overflow-y-auto rounded-lg border border-gray-200">
              {results === null && <li className="p-3 text-sm text-gray-500">Buscando…</li>}
              {results?.length === 0 && <li className="p-3 text-sm text-gray-500">Sin resultados.</li>}
              {results?.map((p) => (
                <li key={p.id} className="flex items-center gap-3 p-2 text-sm">
                  <div className="h-9 w-9 shrink-0 overflow-hidden rounded bg-gray-100">{/* eslint-disable-next-line @next/next/no-img-element */}{p.imageUrl && <img src={p.imageUrl} alt="" loading="lazy" className="h-full w-full object-cover" />}</div>
                  <span className="min-w-0 flex-1 truncate">{p.name}</span>
                  <span className="shrink-0 text-gray-600">{p.price ? cop.format(p.price) : ""}</span>
                  <button type="button" onClick={() => pick(p)} className="shrink-0 rounded-md border border-brand-600 px-3 py-1 text-xs font-medium text-brand-700 hover:bg-brand-50">Agregar</button>
                </li>
              ))}
            </ul>
          )}

          <ul aria-label="Productos de la orden" className="divide-y divide-gray-100 rounded-lg border border-gray-200">
            {!lines.length && <li className="p-3 text-sm text-gray-500">Aún no agregas productos.</li>}
            {lines.map((l) => (
              <li key={l.key} className="flex items-center gap-2 p-2 text-sm">
                <div className="min-w-0 flex-1"><p className="truncate font-medium text-ink">{l.name}</p>{!!l.variants.length && <p className="truncate text-xs text-gray-600">{l.variants.map((v) => v.optionValue).join(" · ")}</p>}</div>
                <button type="button" aria-label="Menos" disabled={l.qty <= 1} onClick={() => setLines((cur) => cur.map((x) => (x.key === l.key ? { ...x, qty: x.qty - 1 } : x)))} className="rounded-md border border-gray-300 p-1.5 disabled:opacity-40"><LuMinus className="h-3.5 w-3.5" aria-hidden /></button>
                <span className="w-7 text-center tabular-nums">{l.qty}</span>
                <button type="button" aria-label="Más" onClick={() => setLines((cur) => cur.map((x) => (x.key === l.key ? { ...x, qty: x.qty + 1 } : x)))} className="rounded-md border border-gray-300 p-1.5"><LuPlus className="h-3.5 w-3.5" aria-hidden /></button>
                <span className="w-24 text-right font-semibold tabular-nums">{cop.format(l.price * l.qty)}</span>
                <button type="button" aria-label={`Quitar ${l.name}`} onClick={() => setLines((cur) => cur.filter((x) => x.key !== l.key))} className="rounded-md p-1.5 text-gray-500 hover:bg-red-50 hover:text-red-700"><LuX className="h-4 w-4" aria-hidden /></button>
              </li>
            ))}
          </ul>
          <p className="flex justify-between text-base font-semibold text-ink"><span>Total estimado</span><span className="tabular-nums">{cop.format(total)}</span></p>
          <p className="text-xs text-gray-600">Al crear la orden, el sistema aplica los precios y ofertas vigentes; el total final puede variar.</p>
        </section>
      </div>
      <div className="mt-6 flex justify-end border-t border-gray-200 pt-5">
        <button type="button" disabled={saving || !lines.length || !(c.customerName.trim() || c.customerPhone.trim())} onClick={save} className="rounded-lg bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50">{saving ? "Creando…" : "Crear orden"}</button>
      </div>
    </Modal>
  );
}
