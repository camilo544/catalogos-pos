"use client";

import Link from "next/link";
import { LuPlus } from "react-icons/lu";
import { useOwner } from "@/components/auth/AuthProvider";
import PageHeader, { primaryBtn } from "@/components/panel/PageHeader";
import { useAsync } from "@/hooks/useAsync";
import { getOrdersByDay, getStats, getTopCatalogs, type DayStat } from "@/lib/panel";

const cop = new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });
const dayFmt = new Intl.DateTimeFormat("es-CO", { day: "numeric", month: "short" });
const pulse = <span className="inline-block h-7 w-20 animate-pulse rounded bg-gray-100 align-middle" />;
const card = "rounded-xl border border-gray-200 bg-white";

/** Rellena con 0 los días sin pedidos para que el gráfico muestre siempre `days` columnas. */
function fillDays(data: DayStat[], days = 30) {
  const byDate = new Map(data.map((d) => [d.date, d]));
  return Array.from({ length: days }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (days - 1 - i));
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    return { date: d, orders: byDate.get(key)?.orders ?? 0 };
  });
}

export default function InicioPage() {
  const owner = useOwner();
  const stats = useAsync(getStats);
  const days = useAsync(() => getOrdersByDay(30));
  const top = useAsync(getTopCatalogs);
  const s = stats.data;

  const kpis = [
    { label: "Pedidos pendientes", value: s?.orders.pending, note: s && `${s.orders.total} pedidos en total`, href: "/ordenes?estado=pending" },
    { label: "Ventas últimos 30 días", value: s && cop.format(s.revenue.last30Days), note: s && `${cop.format(s.revenue.total)} en total` },
    { label: "Pedidos entregados", value: s?.orders.delivered, note: s && `${s.orders.canceled} cancelados`, href: "/ordenes?estado=delivered" },
    { label: "Catálogos activos", value: s && `${s.catalogs.active} de ${s.catalogs.total}`, note: undefined },
  ];
  const status = s && [
    ["Pendientes", s.orders.pending],
    ["Confirmados", s.orders.confirmed],
    ["Entregados", s.orders.delivered],
    ["Cancelados", s.orders.canceled],
  ] as const;

  const chart = days.data && fillDays(days.data);
  const max = chart ? Math.max(1, ...chart.map((d) => d.orders)) : 1;
  const topMax = Math.max(1, ...(top.data ?? []).map((c) => c.orderCount)); // el ranking del backend ordena por pedidos

  return (
    <main className="w-full px-5 py-8 sm:px-8 lg:py-10 2xl:px-12">
      <PageHeader
        title={`Hola, ${owner.name}`}
        description="Esto es lo que está pasando en tu tienda."
        action={<Link href="/productos?nuevo=1" className={primaryBtn}><LuPlus className="h-4 w-4" /> Nuevo producto</Link>}
      />
      {stats.error && <p role="alert" className="mb-4 text-sm text-red-700">{stats.error}</p>}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((k) => {
          const inner = (
            <>
              <p className="text-sm text-gray-600">{k.label}</p>
              <p className="mt-1 text-3xl font-semibold tracking-tight text-ink 2xl:text-4xl">{k.value ?? (stats.error ? "—" : pulse)}</p>
              {k.note && <p className="mt-1 text-xs text-gray-500">{k.note}</p>}
            </>
          );
          return k.href
            ? <Link key={k.label} href={k.href} className={`${card} block p-5 transition hover:border-brand-600/50`}>{inner}</Link>
            : <div key={k.label} className={`${card} p-5`}>{inner}</div>;
        })}
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <section className={`${card} p-5 xl:col-span-2`}>
          <h2 className="font-semibold text-ink">Pedidos por día</h2>
          <p className="text-xs text-gray-500">Últimos 30 días</p>
          {days.loading || !chart ? <div className="mt-5 h-[clamp(11rem,30vh,28rem)] animate-pulse rounded-lg bg-gray-100" />
            : days.error ? <p className="mt-5 text-sm text-red-700">{days.error}</p>
            : max === 1 && chart.every((d) => !d.orders) ? <p className="mt-5 flex h-[clamp(11rem,30vh,28rem)] items-center justify-center text-sm text-gray-600">Sin pedidos en los últimos 30 días.</p>
            : (
              <>
                <div className="mt-5 flex h-[clamp(11rem,30vh,28rem)] items-end gap-1" role="img" aria-label={`Pedidos de los últimos 30 días, máximo ${max} en un día`}>
                  {chart.map((d) => (
                    <div key={d.date.toISOString()} className="flex h-full flex-1 flex-col justify-end" title={`${dayFmt.format(d.date)}: ${d.orders} pedidos`}>
                      <div className={`w-full rounded-t ${d.orders ? "bg-brand-600" : "bg-gray-200"}`} style={{ height: d.orders ? `${(d.orders / max) * 100}%` : "2px" }} />
                    </div>
                  ))}
                </div>
                <div className="mt-2 flex justify-between text-xs text-gray-500">
                  <span>{dayFmt.format(chart[0].date)}</span>
                  <span>Hoy</span>
                </div>
              </>
            )}
        </section>

        <section className={`${card} p-5`}>
          <h2 className="font-semibold text-ink">Estado de los pedidos</h2>
          <ul className="mt-4 divide-y divide-gray-100">
            {(status ?? [["Pendientes"], ["Confirmados"], ["Entregados"], ["Cancelados"]] as const).map(([label, n]) => (
              <li key={label} className="flex items-center justify-between py-3 text-sm">
                <span className="text-gray-700">{label}</span>
                <span className="font-semibold tabular-nums text-ink">{n ?? pulse}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className={`${card} mt-4 p-5`}>
        <h2 className="font-semibold text-ink">Catálogos que más venden</h2>
        {top.loading ? <div className="mt-4 h-32 animate-pulse rounded-lg bg-gray-100" />
          : !top.data?.length ? <p className="mt-3 text-sm text-gray-600">Aún no hay pedidos en tus catálogos.</p>
          : (
            <ul className="mt-4 grid gap-x-12 gap-y-4 xl:grid-cols-2 2xl:grid-cols-3">
              {top.data.map((c) => (
                <li key={c.id}>
                  <div className="flex items-baseline justify-between gap-4 text-sm">
                    <span className="truncate font-medium text-ink">{c.name}</span>
                    <span className="shrink-0 tabular-nums text-gray-600">{c.orderCount} pedidos · <span className="font-semibold text-ink">{cop.format(c.revenue)}</span></span>
                  </div>
                  <div className="mt-1.5 h-1.5 rounded-full bg-gray-100">
                    <div className="h-full rounded-full bg-brand-600" style={{ width: `${Math.max(3, (c.orderCount / topMax) * 100)}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          )}
      </section>
    </main>
  );
}
