"use client";

import { useEffect, useState } from "react";
import { LuMinus, LuPlus, LuSearch, LuX } from "react-icons/lu";
import { inputClass } from "@/components/auth/AuthShell";
import Modal from "@/components/panel/Modal";
import { useFeedback } from "@/components/panel/feedback";
import { offerDates, offerHeadline, simulate } from "@/lib/offers";
import { cop } from "@/lib/orders";
import { createPromotion, updatePromotion, type Promotion, type PromotionInput, type Tier } from "@/lib/panel";
import { getCategories, listProducts, type Category, type ProductItem } from "@/lib/products";

type Scope = "all" | "category" | "product";
const label = "block text-sm font-medium text-gray-700";
const chip = "rounded-full border px-3 py-1 text-sm transition";

export default function OfferModal({ promo, productNames, onClose, onSaved }: { promo?: Promotion; productNames: Record<string, string>; onClose: () => void; onSaved: () => void }) {
  const { toast, confirm } = useFeedback();
  const [name, setName] = useState(promo?.name ?? "");
  const [type, setType] = useState<Promotion["type"]>(promo?.type ?? "quantity");
  const [valueType, setValueType] = useState<Promotion["valueType"]>(promo?.valueType ?? "percentage");
  const [value, setValue] = useState(String(promo?.value ?? ""));
  const [tiers, setTiers] = useState<{ minQty: string; value: string }[]>(promo?.tiers?.map((t) => ({ minQty: String(t.minQty), value: String(t.value) })) ?? [{ minQty: "", value: "" }]);
  const [scope, setScope] = useState<Scope>((promo?.scope as Scope) ?? "all");
  const [scopeIds, setScopeIds] = useState<string[]>(promo?.scopeIds ?? []);
  const [start, setStart] = useState(promo?.startDate?.slice(0, 10) ?? "");
  const [end, setEnd] = useState(promo?.endDate?.slice(0, 10) ?? "");
  const [active, setActive] = useState(promo?.isActive ?? true);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState("");
  const [found, setFound] = useState<ProductItem[]>([]);
  const [names, setNames] = useState<Record<string, string>>(productNames);
  const [simPrice, setSimPrice] = useState("50000");
  const [simQty, setSimQty] = useState("3");
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const touch = <T,>(set: (v: T) => void) => (v: T) => { set(v); setDirty(true); };

  useEffect(() => { if (scope === "category" && !categories.length) getCategories().then(setCategories).catch(() => {}); }, [scope, categories.length]);
  useEffect(() => {
    if (scope !== "product") return;
    const t = setTimeout(() => listProducts({ search: search.trim(), status: "active", limit: 6 }).then((r) => setFound(r.data)).catch(() => setFound([])), 300);
    return () => clearTimeout(t);
  }, [scope, search]);

  const parsedTiers: Tier[] = tiers.filter((t) => Number(t.minQty) >= 1 && Number(t.value) > 0).map((t) => ({ minQty: Number(t.minQty), value: Number(t.value) })).sort((a, b) => a.minQty - b.minQty);
  const num = Number(value);
  const draft = { type, valueType, value: type === "season" ? num : null, tiers: type === "quantity" ? parsedTiers : null };

  const problem =
    !name.trim() ? "Ponle un nombre a la oferta"
    : type === "season" && !(num > 0) ? "Indica cuánto descuento da la oferta"
    : type === "quantity" && !parsedTiers.length ? "Agrega al menos un nivel de cantidad"
    : type === "quantity" && new Set(parsedTiers.map((t) => t.minQty)).size !== parsedTiers.length ? "Hay dos niveles con la misma cantidad"
    : valueType === "percentage" && (type === "season" ? num > 100 : parsedTiers.some((t) => t.value > 100)) ? "Un porcentaje no puede pasar de 100"
    : scope !== "all" && !scopeIds.length ? (scope === "category" ? "Elige al menos una categoría" : "Elige al menos un producto")
    : start && end && end < start ? "La fecha de fin debe ser después de la de inicio"
    : "";

  async function close() {
    if (dirty && !(await confirm({ title: "Cambios sin guardar", message: "Si cierras ahora se perderá lo que escribiste.", confirmText: "Cerrar sin guardar", cancelText: "Seguir editando", danger: true }))) return;
    onClose();
  }

  async function save() {
    const body: PromotionInput = {
      name: name.trim(), type, valueType, scope, scopeIds: scope === "all" ? [] : scopeIds,
      ...(type === "season" ? { value: num } : { tiers: parsedTiers }),
      startDate: start || undefined, endDate: end || undefined, isActive: active,
    };
    setSaving(true);
    try { await (promo ? updatePromotion(promo.id, body) : createPromotion(body)); toast.success(promo ? "Oferta actualizada" : "Oferta creada"); onSaved(); }
    catch (e) { toast.error((e as Error).message); setSaving(false); }
  }

  const setTier = (i: number, k: "minQty" | "value", v: string) => touch(setTiers)(tiers.map((t, j) => (j === i ? { ...t, [k]: v } : t)));
  const sim = simulate(draft, Number(simPrice) || 0, Number(simQty) || 0);
  const scopeText = scope === "all" ? "todos tus productos" : scope === "category" ? `${scopeIds.length} ${scopeIds.length === 1 ? "categoría" : "categorías"}` : `${scopeIds.length} ${scopeIds.length === 1 ? "producto" : "productos"}`;

  return (
    <Modal title={promo ? `Editar: ${promo.name}` : "Nueva oferta"} onClose={close} size="xl">
      <div className="grid gap-8 lg:grid-cols-[1.3fr_1fr]">
        <div className="space-y-6">
          <label className={label}>Nombre de la oferta
            <input className={`${inputClass} mt-1 font-normal`} value={name} maxLength={120} placeholder="Ej.: Lleva 3 y ahorra" onChange={(e) => touch(setName)(e.target.value)} />
          </label>

          <fieldset>
            <legend className={label}>¿Cómo funciona?</legend>
            <div className="mt-2 grid gap-3 sm:grid-cols-2">
              {([["quantity", "Por cantidad", "Mientras más lleven, más descuento."], ["season", "De temporada", "Un mismo descuento durante unas fechas."]] as const).map(([k, t, d]) => (
                <label key={k} className={`cursor-pointer rounded-lg border p-3 text-sm ${type === k ? "border-brand-600 bg-brand-50" : "border-gray-300 hover:border-brand-600"}`}>
                  <input type="radio" className="sr-only" checked={type === k} onChange={() => touch(setType)(k)} />
                  <span className="block font-semibold text-ink">{t}</span><span className="text-gray-600">{d}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className={label}>El descuento es en</legend>
            <div className="mt-2 flex gap-2">
              {([["percentage", "Porcentaje (%)"], ["fixed", "Pesos ($)"]] as const).map(([k, t]) => (
                <button key={k} type="button" aria-pressed={valueType === k} onClick={() => touch(setValueType)(k)} className={`${chip} ${valueType === k ? "border-brand-600 bg-brand-600 text-white" : "border-gray-300 text-gray-700 hover:border-brand-600"}`}>{t}</button>
              ))}
            </div>
            {valueType === "fixed" && <p className="mt-2 text-xs text-gray-600">El valor en pesos se descuenta del total de lo que cubre la oferta, no de cada unidad.</p>}
          </fieldset>

          {type === "season" ? (
            <label className={label}>Valor del descuento {valueType === "percentage" ? "(%)" : "($)"}
              <input type="number" min={0} step="any" className={`${inputClass} mt-1 font-normal`} value={value} onChange={(e) => touch(setValue)(e.target.value)} />
            </label>
          ) : (
            <fieldset className="space-y-2">
              <legend className={label}>Niveles de cantidad</legend>
              {tiers.map((t, i) => (
                <div key={i} className="flex items-center gap-2 text-sm text-gray-700">
                  <span className="shrink-0">Desde</span>
                  <input type="number" min={1} aria-label="Unidades" className={`${inputClass} py-2`} value={t.minQty} onChange={(e) => setTier(i, "minQty", e.target.value)} />
                  <span className="shrink-0">unidades,</span>
                  <input type="number" min={0} step="any" aria-label="Descuento" className={`${inputClass} py-2`} value={t.value} onChange={(e) => setTier(i, "value", e.target.value)} />
                  <span className="shrink-0">{valueType === "percentage" ? "%" : "$"}</span>
                  {tiers.length > 1 && <button type="button" aria-label="Quitar nivel" onClick={() => touch(setTiers)(tiers.filter((_, j) => j !== i))} className="shrink-0 rounded-md p-1.5 text-gray-500 hover:bg-red-50 hover:text-red-700"><LuX className="h-4 w-4" aria-hidden /></button>}
                </div>
              ))}
              <button type="button" onClick={() => touch(setTiers)([...tiers, { minQty: "", value: "" }])} className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-700 hover:underline"><LuPlus className="h-4 w-4" aria-hidden /> Agregar nivel</button>
            </fieldset>
          )}

          <fieldset>
            <legend className={label}>¿A qué productos aplica?</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {([["all", "Todos"], ["category", "Por categoría"], ["product", "Productos específicos"]] as const).map(([k, t]) => (
                <button key={k} type="button" aria-pressed={scope === k} onClick={() => { touch(setScope)(k); setScopeIds([]); }} className={`${chip} ${scope === k ? "border-brand-600 bg-brand-600 text-white" : "border-gray-300 text-gray-700 hover:border-brand-600"}`}>{t}</button>
              ))}
            </div>
            {scope === "category" && (
              <div className="mt-3 flex flex-wrap gap-2">
                {categories.map((c) => { const on = scopeIds.includes(c.id); return <button key={c.id} type="button" aria-pressed={on} onClick={() => touch(setScopeIds)(on ? scopeIds.filter((x) => x !== c.id) : [...scopeIds, c.id])} className={`${chip} ${on ? "border-brand-600 bg-brand-50 font-medium text-brand-700" : "border-gray-300 text-gray-700 hover:border-brand-600"}`}>{c.name}</button>; })}
                {!categories.length && <p className="text-sm text-gray-500">Cargando categorías…</p>}
              </div>
            )}
            {scope === "product" && (
              <div className="mt-3 space-y-3">
                {scopeIds.length > 0 && <div className="flex flex-wrap gap-2">{scopeIds.map((id) => <span key={id} className="inline-flex items-center gap-1.5 rounded-full border border-brand-600 bg-brand-50 py-1 pl-3 pr-1.5 text-sm text-brand-700">{names[id] ?? "Producto"}<button type="button" aria-label="Quitar" onClick={() => touch(setScopeIds)(scopeIds.filter((x) => x !== id))} className="rounded-full p-0.5 hover:bg-brand-100"><LuX className="h-3.5 w-3.5" aria-hidden /></button></span>)}</div>}
                <div className="relative"><LuSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" aria-hidden /><input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar producto por nombre" aria-label="Buscar producto" className={`${inputClass} py-2 pl-9`} /></div>
                <ul className="max-h-44 divide-y divide-gray-100 overflow-y-auto rounded-lg border border-gray-200">
                  {found.map((p) => { const on = scopeIds.includes(p.id); return (
                    <li key={p.id} className="flex items-center justify-between gap-3 p-2 text-sm"><span className="min-w-0 truncate">{p.name}</span>
                      <button type="button" onClick={() => { if (!on) { touch(setScopeIds)([...scopeIds, p.id]); setNames((n) => ({ ...n, [p.id]: p.name })); } }} disabled={on} className="shrink-0 rounded-md border border-brand-600 px-3 py-1 text-xs font-medium text-brand-700 hover:bg-brand-50 disabled:border-gray-300 disabled:text-gray-500">{on ? "Agregado" : "Agregar"}</button></li>); })}
                  {!found.length && <li className="p-3 text-sm text-gray-500">Sin resultados.</li>}
                </ul>
              </div>
            )}
          </fieldset>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className={label}>Empieza <span className="font-normal text-gray-500">(opcional)</span><input type="date" className={`${inputClass} mt-1 font-normal`} value={start} onChange={(e) => touch(setStart)(e.target.value)} /></label>
            <label className={label}>Termina <span className="font-normal text-gray-500">(opcional)</span><input type="date" min={start || undefined} className={`${inputClass} mt-1 font-normal`} value={end} onChange={(e) => touch(setEnd)(e.target.value)} /></label>
          </div>
          <label className="flex cursor-pointer items-center gap-3 text-sm text-gray-700"><input type="checkbox" checked={active} onChange={(e) => touch(setActive)(e.target.checked)} className="h-4 w-4 accent-brand-600" />Oferta activa (se aplica sola en cuanto empiece su fecha)</label>
        </div>

        <aside className="space-y-5 lg:sticky lg:top-0 lg:self-start" aria-label="Resumen de la oferta">
          <div className="rounded-xl border border-gray-200 bg-gray-50 p-5">
            <p className="text-xs font-medium text-gray-600">Así se aplica</p>
            <p className="mt-1 text-lg font-semibold text-ink">{name.trim() || "Tu oferta"}</p>
            <p className="mt-2 text-sm text-ink">{(type === "season" ? num > 0 : parsedTiers.length > 0) ? offerHeadline(draft as Promotion) : "Completa el descuento para ver el resumen."}</p>
            <p className="mt-1 text-sm text-gray-600">En {scopeText}. {offerDates({ startDate: start || null, endDate: end || null })}.</p>
          </div>
          <div className="rounded-xl border border-gray-200 p-5">
            <p className="text-sm font-semibold text-ink">Pruébala</p>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <label className="text-xs font-medium text-gray-700">Precio de cada unidad<input type="number" min={0} className={`${inputClass} mt-1 py-2 font-normal`} value={simPrice} onChange={(e) => setSimPrice(e.target.value)} /></label>
              <label className="text-xs font-medium text-gray-700">Unidades
                <div className="mt-1 flex items-center gap-1.5"><button type="button" aria-label="Menos" onClick={() => setSimQty(String(Math.max(1, (Number(simQty) || 1) - 1)))} className="rounded-md border border-gray-300 p-2"><LuMinus className="h-3.5 w-3.5" aria-hidden /></button><input type="number" min={1} className={`${inputClass} py-2 text-center font-normal`} value={simQty} onChange={(e) => setSimQty(e.target.value)} /><button type="button" aria-label="Más" onClick={() => setSimQty(String((Number(simQty) || 0) + 1))} className="rounded-md border border-gray-300 p-2"><LuPlus className="h-3.5 w-3.5" aria-hidden /></button></div>
              </label>
            </div>
            <dl className="mt-4 space-y-1 text-sm">
              <div className="flex justify-between"><dt className="text-gray-600">Subtotal</dt><dd className="tabular-nums">{cop.format(sim.subtotal)}</dd></div>
              <div className="flex justify-between"><dt className="text-gray-600">Descuento</dt><dd className="tabular-nums text-green-800">-{cop.format(sim.discount)}</dd></div>
              <div className="flex justify-between border-t border-gray-200 pt-2 text-base font-semibold text-ink"><dt>Total</dt><dd className="tabular-nums">{cop.format(sim.total)}</dd></div>
            </dl>
            <p className="mt-3 text-xs text-gray-600">Cálculo de referencia: el servidor lo recalcula al hacer el pedido. Si varias ofertas coinciden, se aplica la que más descuenta.</p>
          </div>
        </aside>
      </div>
      <div className="mt-8 flex items-center justify-end gap-4 border-t border-gray-200 pt-5">
        {problem && <p className="mr-auto text-sm text-gray-600">{problem}</p>}
        <button type="button" disabled={saving || !!problem} onClick={save} className="rounded-lg bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50">{saving ? "Guardando…" : promo ? "Guardar cambios" : "Crear oferta"}</button>
      </div>
    </Modal>
  );
}
