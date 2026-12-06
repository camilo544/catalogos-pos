"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { LuPlus, LuSearch, LuTag } from "react-icons/lu";
import { inputClass } from "@/components/auth/AuthShell";
import PageHeader, { EmptyState, primaryBtn } from "@/components/panel/PageHeader";
import CreateOrderModal from "@/components/panel/orders/CreateOrderModal";
import LabelsModal from "@/components/panel/orders/LabelsModal";
import OrderDetailModal from "@/components/panel/orders/OrderDetailModal";
import { LabelChip, StatusPill } from "@/components/panel/orders/badges";
import FlystockLoader from "@/components/ui/FlystockLoader";
import { useAsync } from "@/hooks/useAsync";
import { listCatalogs } from "@/lib/catalogs";
import { cop, listLabels, listOrders, originOf, STATUS_META, STATUS_ORDER, type Order, type OrderLabel, type OrderPage, type OrderStatus } from "@/lib/orders";
import { getChannelGroups, getStats } from "@/lib/panel";

const filterCls = "rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-100";
const LIMIT = 20;
const fmt = (d: string) => new Date(d).toLocaleDateString("es-CO", { day: "numeric", month: "short", year: "numeric" });

function Ordenes() {
  const params = useSearchParams();
  const initial = params.get("estado") as OrderStatus | null;
  const [status, setStatus] = useState<OrderStatus | "">(initial && STATUS_ORDER.includes(initial) ? initial : "");
  const [search, setSearch] = useState("");
  const [q, setQ] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [origin, setOrigin] = useState("");
  const [labelId, setLabelId] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<OrderPage | null>(null);
  const [error, setError] = useState("");
  const [labels, setLabels] = useState<OrderLabel[]>([]);
  const [origins, setOrigins] = useState<{ catalogs: { id: string; name: string }[]; affiliates: { id: string; name: string }[] }>({ catalogs: [], affiliates: [] });
  const [detail, setDetail] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [managing, setManaging] = useState(false);
  const [statsVersion, setStatsVersion] = useState(0);
  const stats = useAsync(getStats, statsVersion);

  const loadLabels = useCallback(() => listLabels().then(setLabels).catch(() => {}), []);
  useEffect(() => { loadLabels(); }, [loadLabels]);
  useEffect(() => {
    Promise.all([listCatalogs().catch(() => []), getChannelGroups().catch(() => [])]).then(([c, g]) =>
      setOrigins({ catalogs: c.map((x) => ({ id: x.id, name: x.publicName || x.name })), affiliates: g.flatMap((x) => x.channels.map((ch) => ({ id: ch.id, name: ch.name }))) }));
  }, []);
  useEffect(() => { const t = setTimeout(() => { setQ(search.trim()); setPage(1); }, 350); return () => clearTimeout(t); }, [search]);

  const load = useCallback(() =>
    listOrders({ status, search: q, dateFrom: from, dateTo: to, catalogId: origin, labelId, page, limit: LIMIT })
      .then((d) => { setError(""); setData(d); })
      .catch((e: Error) => { setData({ data: [], total: 0, page: 1, limit: LIMIT, totalPages: 1 }); setError(e.message); }),
  [status, q, from, to, origin, labelId, page]);
  useEffect(() => { load(); }, [load]);

  const s = stats.data?.orders;
  const counts: Partial<Record<OrderStatus | "", number>> = s ? { "": s.total, pending: s.pending, confirmed: s.confirmed, delivered: s.delivered, canceled: s.canceled } : {};
  const tabs: [OrderStatus | "", string][] = [["", "Todas"], ...STATUS_ORDER.map((k) => [k, STATUS_META[k].plural] as [OrderStatus, string])];
  const filtered = !!(status || q || from || to || origin || labelId);
  const pick = (v: OrderStatus | "") => { setStatus(v); setPage(1); };

  const newBtn = <button onClick={() => setCreating(true)} className={primaryBtn}><LuPlus className="h-4 w-4" /> Nueva orden</button>;
  const refresh = () => { load(); setStatsVersion((v) => v + 1); };

  return (
    <main className="w-full px-5 py-8 sm:px-8 lg:py-10 2xl:px-12">
      <PageHeader title="Órdenes" description={data ? `${data.total} ${data.total === 1 ? "orden" : "órdenes"}${filtered ? " con estos filtros" : ""}` : "Los pedidos de tus catálogos."} action={newBtn} />

      <div role="tablist" aria-label="Estado" className="mb-5 flex gap-1 overflow-x-auto overflow-y-hidden border-b border-gray-200 text-sm">
        {tabs.map(([k, label]) => (
          <button key={k || "all"} role="tab" aria-selected={status === k} onClick={() => pick(k)}
            className={`-mb-px flex shrink-0 items-center gap-2 border-b-2 px-3 pb-3 font-medium ${status === k ? "border-brand-600 text-ink" : "border-transparent text-gray-500 hover:text-ink"}`}>
            {label}{counts[k] !== undefined && <span className={`rounded-full px-2 py-0.5 text-xs ${status === k ? "bg-brand-50 text-brand-700" : "bg-gray-100 text-gray-600"}`}>{counts[k]}</span>}
          </button>
        ))}
      </div>

      <div className="mb-5 flex flex-wrap items-end gap-3">
        <div className="relative min-w-56 flex-1 sm:max-w-xs">
          <LuSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" aria-hidden />
          <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar por nombre o celular" aria-label="Buscar órdenes" className={`${inputClass} py-2 pl-9`} />
        </div>
        <label className="text-xs font-medium text-gray-700">Desde<input type="date" value={from} max={to || undefined} onChange={(e) => { setFrom(e.target.value); setPage(1); }} className={`${filterCls} mt-1 block`} /></label>
        <label className="text-xs font-medium text-gray-700">Hasta<input type="date" value={to} min={from || undefined} onChange={(e) => { setTo(e.target.value); setPage(1); }} className={`${filterCls} mt-1 block`} /></label>
        <select value={origin} onChange={(e) => { setOrigin(e.target.value); setPage(1); }} aria-label="Catálogo o afiliado" className={`${filterCls} max-w-52`}>
          <option value="">Todos los catálogos</option>
          <optgroup label="Catálogos">{origins.catalogs.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</optgroup>
          {origins.affiliates.length > 0 && <optgroup label="Afiliados">{origins.affiliates.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</optgroup>}
        </select>
        <select value={labelId} onChange={(e) => { setLabelId(e.target.value); setPage(1); }} aria-label="Etiqueta" className={filterCls}>
          <option value="">Todas las etiquetas</option>
          {labels.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
        </select>
        <button onClick={() => setManaging(true)} className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-ink hover:bg-gray-50"><LuTag className="h-4 w-4" aria-hidden /> Etiquetas</button>
      </div>

      {error && <p role="alert" className="mb-4 text-sm text-red-700">{error}</p>}

      {data === null ? <FlystockLoader size="large" label="Cargando órdenes…" className="py-24" />
        : !data.data.length && !error ? (filtered ? <EmptyState title="Sin resultados" text="Ninguna orden coincide con tus filtros." /> : <EmptyState title="Aún no has recibido órdenes" text="Cuando un cliente haga un pedido en tus catálogos aparecerá aquí. También puedes crear una orden manual." action={newBtn} />)
        : (
          <>
            <div className="hidden overflow-hidden rounded-xl border border-gray-200 bg-white lg:block">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-gray-200 bg-gray-50 text-xs font-medium text-gray-600">
                  <tr><th className="px-4 py-3">Orden</th><th className="px-4 py-3">Cliente</th><th className="px-4 py-3">Catálogo / afiliado</th><th className="px-4 py-3">Fecha</th><th className="px-4 py-3 text-right">Total</th><th className="px-4 py-3">Estado</th><th className="px-4 py-3">Etiqueta</th></tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {data.data.map((o) => (
                    <tr key={o.id} onClick={() => setDetail(o.id)} className="cursor-pointer hover:bg-brand-50/50">
                      <td className="px-4 py-3 font-semibold text-ink"><button className="text-left" onClick={(e) => { e.stopPropagation(); setDetail(o.id); }} aria-label={`Abrir orden ${o.orderNumber}`}>#{o.orderNumber}</button></td>
                      <td className="px-4 py-3"><p className="font-medium text-ink">{o.customerName || "—"}</p><p className="text-xs text-gray-600">{o.customerPhone}</p></td>
                      <td className="px-4 py-3 text-gray-700">{originOf(o)}{o.catalog?.isReseller && <span className="ml-2 rounded bg-gray-100 px-1.5 py-0.5 text-[11px] text-gray-600">afiliado</span>}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-gray-600">{fmt(o.createdAt)}</td>
                      <td className="px-4 py-3 text-right font-semibold tabular-nums text-ink">{cop.format(o.totalAmount)}</td>
                      <td className="px-4 py-3"><StatusPill status={o.status} /></td>
                      <td className="px-4 py-3"><LabelChip label={o.label} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <ul className="space-y-3 lg:hidden">
              {data.data.map((o: Order) => (
                <li key={o.id}>
                  <button onClick={() => setDetail(o.id)} className="block w-full rounded-xl border border-gray-200 bg-white p-4 text-left">
                    <div className="flex items-start justify-between gap-3"><p className="font-semibold text-ink">#{o.orderNumber} · {o.customerName || "Sin nombre"}</p><StatusPill status={o.status} /></div>
                    <p className="mt-1 text-sm text-gray-600">{originOf(o)} · {fmt(o.createdAt)}</p>
                    <div className="mt-2 flex items-center justify-between gap-3"><LabelChip label={o.label} /><span className="ml-auto font-semibold tabular-nums text-ink">{cop.format(o.totalAmount)}</span></div>
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}

      {data && data.totalPages > 1 && (
        <nav aria-label="Paginación" className="mt-8 flex items-center justify-center gap-4 text-sm">
          <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="rounded-lg border border-gray-300 px-4 py-2 font-medium text-gray-700 hover:bg-white disabled:opacity-40">Anterior</button>
          <span className="text-gray-600">Página {page} de {data.totalPages}</span>
          <button disabled={page >= data.totalPages} onClick={() => setPage((p) => p + 1)} className="rounded-lg border border-gray-300 px-4 py-2 font-medium text-gray-700 hover:bg-white disabled:opacity-40">Siguiente</button>
        </nav>
      )}

      {detail && <OrderDetailModal orderId={detail} labels={labels} onClose={() => setDetail(null)} onChanged={refresh} />}
      {creating && <CreateOrderModal onClose={() => setCreating(false)} onCreated={() => { setCreating(false); setPage(1); refresh(); }} />}
      {managing && <LabelsModal labels={labels} onClose={() => setManaging(false)} onChanged={() => { loadLabels(); load(); }} />}
    </main>
  );
}

export default function OrdenesPage() {
  return <Suspense><Ordenes /></Suspense>;
}
