"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { LuPlus } from "react-icons/lu";
import { useFeedback } from "@/components/panel/feedback";
import FeatureGate from "@/components/panel/FeatureGate";
import PageHeader, { EmptyState, primaryBtn } from "@/components/panel/PageHeader";
import OfferCard from "@/components/panel/offers/OfferCard";
import OfferModal from "@/components/panel/offers/OfferModal";
import FlystockLoader from "@/components/ui/FlystockLoader";
import { OFFER_STATUS, offerStatus, type OfferStatus } from "@/lib/offers";
import { createPromotion, deletePromotion, listPromotions, updatePromotion, type Promotion } from "@/lib/panel";
import { getCategories, getProduct, type Category } from "@/lib/products";

const FILTERS: [OfferStatus | "", string][] = [["", "Todas"], ["active", "Activas"], ["scheduled", "Programadas"], ["paused", "Pausadas"], ["expired", "Vencidas"]];

function Offers() {
  const { toast, confirm } = useFeedback();
  const [promos, setPromos] = useState<Promotion[] | null>(null);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<OfferStatus | "">("");
  const [editing, setEditing] = useState<Promotion | "new" | null>(null);
  const [busy, setBusy] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Record<string, string>>({});

  const load = useCallback(() => listPromotions().then((p) => { setError(""); setPromos(p); }).catch((e: Error) => { setPromos((c) => c ?? []); setError(e.message); }), []);
  useEffect(() => { load(); }, [load]);
  useEffect(() => { getCategories().then(setCategories).catch(() => {}); }, []);

  // Nombres de los productos a los que aplican las ofertas (la lista de ofertas solo trae sus ids).
  useEffect(() => {
    const ids = [...new Set((promos ?? []).filter((p) => p.scope === "product").flatMap((p) => p.scopeIds ?? []))].filter((id) => !(id in products));
    ids.forEach((id) => getProduct(id).then((p) => setProducts((cur) => ({ ...cur, [id]: p.name }))).catch(() => setProducts((cur) => ({ ...cur, [id]: "Producto" }))));
  }, [promos, products]);

  const scopeLabel = (p: Promotion) => {
    const ids = p.scopeIds ?? [];
    if (p.scope === "category") return ids.length ? ids.map((id) => categories.find((c) => c.id === id)?.name ?? "…").join(", ") : "todas las categorías";
    if (p.scope === "product") return ids.length === 1 ? (products[ids[0]] ?? "1 producto") : `${ids.length} productos`;
    return "todos tus productos";
  };

  const counts = useMemo(() => {
    const c: Record<string, number> = { "": promos?.length ?? 0, active: 0, scheduled: 0, paused: 0, expired: 0 };
    promos?.forEach((p) => { c[offerStatus(p)]++; });
    return c;
  }, [promos]);
  const shown = (promos ?? []).filter((p) => !filter || offerStatus(p) === filter);

  async function run(id: string, fn: () => Promise<unknown>, ok: string) {
    setBusy(id);
    try { await fn(); toast.success(ok); await load(); } catch (e) { toast.error((e as Error).message); } finally { setBusy(""); }
  }
  async function remove(p: Promotion) {
    if (!(await confirm({ title: "Eliminar oferta", message: <>¿Deseas eliminar <strong>{p.name}</strong>? Dejará de aplicarse en tus catálogos.</>, confirmText: "Eliminar", danger: true }))) return;
    run(p.id, () => deletePromotion(p.id), "Oferta eliminada");
  }
  const duplicate = (p: Promotion) => run(p.id, () => createPromotion({
    name: `${p.name} (copia)`.slice(0, 120), type: p.type, valueType: p.valueType, scope: p.scope, scopeIds: p.scopeIds ?? [],
    ...(p.type === "season" ? { value: Number(p.value) } : { tiers: p.tiers ?? [] }),
    startDate: p.startDate?.slice(0, 10) ?? undefined, endDate: p.endDate?.slice(0, 10) ?? undefined, isActive: false,
  }), "Oferta duplicada (queda pausada)");

  const add = <button onClick={() => setEditing("new")} className={primaryBtn}><LuPlus className="h-4 w-4" /> Nueva oferta</button>;
  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div role="tablist" aria-label="Estado" className="flex gap-1 overflow-x-auto overflow-y-hidden border-b border-gray-200 text-sm">
          {FILTERS.map(([k, label]) => (
            <button key={k || "all"} role="tab" aria-selected={filter === k} onClick={() => setFilter(k)}
              className={`-mb-px flex shrink-0 items-center gap-2 border-b-2 px-3 pb-3 font-medium ${filter === k ? "border-brand-600 text-ink" : "border-transparent text-gray-500 hover:text-ink"}`}>
              {label}<span className={`rounded-full px-2 py-0.5 text-xs ${filter === k ? "bg-brand-50 text-brand-700" : "bg-gray-100 text-gray-600"}`}>{counts[k]}</span>
            </button>
          ))}
        </div>
        {add}
      </div>

      <p className="mb-5 max-w-3xl text-sm text-gray-600">Las ofertas se descuentan solas al hacer el pedido en tus catálogos. Aplican al precio normal (no a los catálogos de precio mayorista o distribuidor) y, si coinciden varias, se aplica la que más descuenta.</p>
      {error && <p role="alert" className="mb-4 text-sm text-red-700">{error}</p>}

      {promos === null ? <FlystockLoader size="large" label="Cargando ofertas…" className="py-24" />
        : !promos.length ? <EmptyState title="Aún no tienes ofertas" text="Crea una para dar descuentos por cantidad (“lleva 3 y ahorra”) o de temporada, y se aplicarán solas." action={add} />
        : !shown.length ? <EmptyState title={`No tienes ofertas ${OFFER_STATUS[filter as OfferStatus]?.label.toLowerCase() ?? ""}s`.replace("ss", "s")} text="Cambia de pestaña para ver las demás." />
        : (
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(20rem,1fr))] gap-4">
            {shown.map((p) => (
              <OfferCard key={p.id} promo={p} scopeLabel={scopeLabel(p)} busy={busy === p.id}
                onToggle={() => run(p.id, () => updatePromotion(p.id, { isActive: !p.isActive }), p.isActive ? "Oferta pausada" : "Oferta activada")}
                onEdit={() => setEditing(p)} onDuplicate={() => duplicate(p)} onDelete={() => remove(p)} />
            ))}
          </ul>
        )}

      {editing && <OfferModal promo={editing === "new" ? undefined : editing} productNames={products} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); load(); }} />}
    </>
  );
}

export default function OfertasPage() {
  return (
    <main className="w-full px-5 py-8 sm:px-8 lg:py-10 2xl:px-12">
      <PageHeader title="Ofertas" description="Descuentos por cantidad o de temporada que se aplican solos en tus catálogos." />
      <FeatureGate flag="hasPromotions" title="Ofertas"><Offers /></FeatureGate>
    </main>
  );
}
