"use client";

import { useEffect, useState } from "react";
import { FaWhatsapp } from "react-icons/fa";
import { LuDownload, LuMinus, LuPencil, LuPlus, LuX } from "react-icons/lu";
import { useOwner } from "@/components/auth/AuthProvider";
import { inputClass } from "@/components/auth/AuthShell";
import Modal from "@/components/panel/Modal";
import { useFeedback } from "@/components/panel/feedback";
import FlystockLoader from "@/components/ui/FlystockLoader";
import { downloadOrderPdf } from "@/lib/orderPdf";
import {
  cop, getOrder, originOf, patchOrder, setOrderStatus, STATUS_META, STATUS_ORDER, updateOrderItems, whatsappDigits,
  type Order, type OrderLabel, type OrderStatus,
} from "@/lib/orders";
import { StatusPill } from "./badges";

const FIELDS = [
  ["customerName", "Nombre"], ["customerPhone", "WhatsApp"], ["customerEmail", "Correo"], ["customerAddress", "Dirección"],
  ["customerNeighborhood", "Barrio"], ["customerCity", "Ciudad"], ["customerDepartment", "Departamento"],
] as const;
type CustomerKey = (typeof FIELDS)[number][0] | "notes";
const small = "rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-ink hover:bg-gray-50 disabled:opacity-50";

interface Props { orderId: string; labels: OrderLabel[]; onClose: () => void; onChanged: () => void }

export default function OrderDetailModal({ orderId, labels, onClose, onChanged }: Props) {
  const owner = useOwner();
  const { toast, confirm } = useFeedback();
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [tracking, setTracking] = useState("");
  const [edit, setEdit] = useState<{ fields: Record<CustomerKey, string>; qtys: Record<string, number> } | null>(null);

  useEffect(() => { getOrder(orderId).then((o) => { setOrder(o); setTracking(o.trackingNumber ?? ""); }).catch((e: Error) => setError(e.message)); }, [orderId]);

  const editable = !!order && !order.convertedToSaleId && ["pending", "confirmed", "processing"].includes(order.status);
  const apply = (o: Order) => { setOrder(o); setTracking(o.trackingNumber ?? ""); onChanged(); };
  async function run(fn: () => Promise<Order>, ok: string) {
    setBusy(true);
    try { apply(await fn()); toast.success(ok); } catch (e) { toast.error((e as Error).message); } finally { setBusy(false); }
  }

  const dirty = (() => {
    if (!edit || !order) return false;
    const fieldsChanged = ([...FIELDS.map((f) => f[0]), "notes"] as CustomerKey[]).some((k) => edit.fields[k] !== (order[k] ?? ""));
    const qtyChanged = order.items.length !== Object.keys(edit.qtys).length || order.items.some((i) => edit.qtys[i.id] !== i.quantity);
    return fieldsChanged || qtyChanged;
  })();

  async function close() {
    if (dirty && !(await confirm({ title: "Cambios sin guardar", message: "Si cierras ahora se perderán los cambios de la orden.", confirmText: "Cerrar sin guardar", cancelText: "Seguir editando", danger: true }))) return;
    onClose();
  }

  async function changeStatus(s: OrderStatus) {
    if (!order || s === order.status) return;
    if (s === "canceled" && !(await confirm({ title: "Cancelar orden", message: <>¿Deseas cancelar la orden <strong>#{order.orderNumber}</strong>?</>, confirmText: "Cancelar orden", cancelText: "Volver", danger: true }))) return;
    run(() => setOrderStatus(order.id, s), `Orden ${STATUS_META[s].label.toLowerCase()}`);
  }

  function startEdit() {
    if (!order) return;
    const fields = Object.fromEntries([...FIELDS.map((f) => f[0]), "notes"].map((k) => [k, (order[k as CustomerKey] as string) ?? ""])) as Record<CustomerKey, string>;
    setEdit({ fields, qtys: Object.fromEntries(order.items.map((i) => [i.id, i.quantity])) });
  }

  async function saveEdit() {
    if (!order || !edit) return;
    setBusy(true);
    try {
      let o = order;
      const keys = ([...FIELDS.map((f) => f[0]), "notes"] as CustomerKey[]).filter((k) => edit.fields[k] !== (order[k] ?? ""));
      if (keys.length) o = await patchOrder(order.id, Object.fromEntries(keys.map((k) => [k, edit.fields[k]])));
      if (order.items.length !== Object.keys(edit.qtys).length || order.items.some((i) => edit.qtys[i.id] !== i.quantity)) {
        o = await updateOrderItems(order.id, Object.entries(edit.qtys).map(([id, quantity]) => ({ id, quantity })));
      }
      apply(o); setEdit(null); toast.success("Orden actualizada");
    } catch (e) { toast.error((e as Error).message); } finally { setBusy(false); }
  }

  async function pdf() {
    if (!order) return;
    setBusy(true);
    try { await downloadOrderPdf(order, owner.name); } catch { toast.error("No se pudo generar el PDF"); } finally { setBusy(false); }
  }

  const title = order ? `Orden #${order.orderNumber}` : "Orden";
  return (
    <Modal title={title} onClose={close} size="lg">
      {error ? <p role="alert" className="py-8 text-center text-sm text-red-700">{error}</p>
        : !order ? <FlystockLoader size="medium" label="Cargando orden…" />
        : (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-gray-600">
              <StatusPill status={order.status} />
              <span>{new Date(order.createdAt).toLocaleString("es-CO", { dateStyle: "medium", timeStyle: "short" })}</span>
              <span>{order.catalog?.isReseller ? "Vendido por" : "Catálogo"}: <strong className="text-ink">{originOf(order)}</strong></span>
              {order.convertedToSaleId && <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs">Convertida a venta en el POS</span>}
            </div>

            {!edit && (
              <div className="flex flex-wrap items-end gap-3">
                <label className="text-xs font-medium text-gray-700">Estado
                  <select value={order.status} disabled={busy || !!order.convertedToSaleId} onChange={(e) => changeStatus(e.target.value as OrderStatus)} className="mt-1 block rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-normal text-ink">
                    {STATUS_ORDER.map((s) => <option key={s} value={s}>{STATUS_META[s].label}</option>)}
                  </select>
                </label>
                <label className="text-xs font-medium text-gray-700">Etiqueta
                  <select value={order.labelId ?? ""} disabled={busy} onChange={(e) => run(() => patchOrder(order.id, { labelId: e.target.value || null }), "Etiqueta actualizada")} className="mt-1 block rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-normal text-ink">
                    <option value="">Sin etiqueta</option>
                    {labels.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
                  </select>
                </label>
                <div className="ml-auto flex flex-wrap gap-2">
                  {order.customerPhone && (
                    <a href={`https://wa.me/${whatsappDigits(order.customerPhone)}?text=${encodeURIComponent(`Hola ${order.customerName ?? ""}, te escribo por tu pedido #${order.orderNumber} de ${owner.name}.`)}`} target="_blank" rel="noreferrer" className={`${small} inline-flex items-center gap-2`}><FaWhatsapp className="h-4 w-4 text-green-600" aria-hidden /> WhatsApp</a>
                  )}
                  <button type="button" disabled={busy} onClick={pdf} className={`${small} inline-flex items-center gap-2`}><LuDownload className="h-4 w-4" aria-hidden /> PDF</button>
                  {editable && <button type="button" disabled={busy} onClick={startEdit} className={`${small} inline-flex items-center gap-2`}><LuPencil className="h-4 w-4" aria-hidden /> Editar</button>}
                </div>
              </div>
            )}

            <section aria-label="Cliente">
              <h3 className="text-sm font-semibold text-ink">Cliente</h3>
              {edit ? (
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {FIELDS.map(([k, label]) => (
                    <label key={k} className="text-sm font-medium text-gray-700">{label}
                      <input className={`${inputClass} mt-1 py-2 font-normal`} value={edit.fields[k]} onChange={(e) => setEdit({ ...edit, fields: { ...edit.fields, [k]: e.target.value } })} />
                    </label>
                  ))}
                  <label className="text-sm font-medium text-gray-700 sm:col-span-2">Notas
                    <textarea rows={2} className={`${inputClass} mt-1 font-normal`} value={edit.fields.notes} onChange={(e) => setEdit({ ...edit, fields: { ...edit.fields, notes: e.target.value } })} />
                  </label>
                </div>
              ) : (
                <dl className="mt-3 grid gap-x-8 gap-y-2 text-sm sm:grid-cols-2">
                  {FIELDS.map(([k, label]) => order[k] ? <div key={k}><dt className="text-gray-500">{label}</dt><dd className="font-medium text-ink">{order[k]}</dd></div> : null)}
                  {order.notes && <div className="sm:col-span-2"><dt className="text-gray-500">Notas</dt><dd className="whitespace-pre-line text-ink">{order.notes}</dd></div>}
                  {!order.customerName && !order.customerPhone && <p className="text-gray-500 sm:col-span-2">Esta orden no trae datos del cliente.</p>}
                </dl>
              )}
            </section>

            <section aria-label="Productos">
              <h3 className="text-sm font-semibold text-ink">Productos</h3>
              <ul className="mt-3 divide-y divide-gray-100 rounded-lg border border-gray-200">
                {order.items.filter((i) => !edit || i.id in edit.qtys).map((i) => (
                  <li key={i.id} className="flex items-center gap-3 p-3">
                    <div className="h-12 w-12 shrink-0 overflow-hidden rounded-md bg-gray-100">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      {i.productImageUrl && <img src={i.productImageUrl} alt="" loading="lazy" className="h-full w-full object-cover" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-ink">{i.productName}</p>
                      {!!i.variantOptions?.length && <p className="text-xs text-gray-600">{i.variantOptions.map((v) => `${v.variantName}: ${v.optionValue}`).join(" · ")}</p>}
                      <p className="text-xs text-gray-600">{cop.format(i.unitPrice)} c/u</p>
                    </div>
                    {edit ? (
                      <div className="flex items-center gap-1.5">
                        <button type="button" aria-label="Menos" disabled={edit.qtys[i.id] <= 1} onClick={() => setEdit({ ...edit, qtys: { ...edit.qtys, [i.id]: edit.qtys[i.id] - 1 } })} className="rounded-md border border-gray-300 p-1.5 disabled:opacity-40"><LuMinus className="h-3.5 w-3.5" aria-hidden /></button>
                        <span className="w-8 text-center text-sm font-medium tabular-nums">{edit.qtys[i.id]}</span>
                        <button type="button" aria-label="Más" onClick={() => setEdit({ ...edit, qtys: { ...edit.qtys, [i.id]: edit.qtys[i.id] + 1 } })} className="rounded-md border border-gray-300 p-1.5"><LuPlus className="h-3.5 w-3.5" aria-hidden /></button>
                        <button type="button" aria-label={`Quitar ${i.productName}`} disabled={Object.keys(edit.qtys).length <= 1} onClick={() => { const { [i.id]: _, ...rest } = edit.qtys; setEdit({ ...edit, qtys: rest }); }} className="ml-1 rounded-md p-1.5 text-gray-500 hover:bg-red-50 hover:text-red-700 disabled:opacity-40"><LuX className="h-4 w-4" aria-hidden /></button>
                      </div>
                    ) : (
                      <div className="text-right text-sm"><p className="text-gray-600">x{i.quantity}</p><p className="font-semibold tabular-nums text-ink">{cop.format(i.totalPrice)}</p></div>
                    )}
                  </li>
                ))}
              </ul>
              <p className="mt-3 flex justify-between text-base font-semibold text-ink"><span>Total</span><span className="tabular-nums">{cop.format(edit ? order.items.filter((i) => i.id in edit.qtys).reduce((s, i) => s + i.unitPrice * edit.qtys[i.id], 0) : order.totalAmount)}</span></p>
              {edit && <p className="mt-1 text-xs text-gray-600">El precio de cada producto se mantiene; solo cambian las cantidades.</p>}
            </section>

            {edit ? (
              <div className="flex justify-end gap-3">
                <button type="button" disabled={busy} onClick={async () => { if (!dirty || await confirm({ title: "Descartar cambios", message: "Se perderán los cambios de la orden.", confirmText: "Descartar", cancelText: "Seguir editando", danger: true })) setEdit(null); }} className={small}>Cancelar</button>
                <button type="button" disabled={busy || !dirty} onClick={saveEdit} className="rounded-lg bg-brand-600 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50">{busy ? "Guardando…" : "Guardar cambios"}</button>
              </div>
            ) : (
              <section aria-label="Envío" className="border-t border-gray-200 pt-5">
                <label className="block text-sm font-medium text-gray-700">Número de guía
                  <div className="mt-1 flex gap-2">
                    <input className={`${inputClass} py-2 font-normal`} value={tracking} maxLength={100} placeholder="Opcional" onChange={(e) => setTracking(e.target.value)} />
                    <button type="button" disabled={busy || tracking.trim() === (order.trackingNumber ?? "")} onClick={() => run(() => patchOrder(order.id, { trackingNumber: tracking.trim() || null }), "Guía guardada")} className={small}>Guardar</button>
                  </div>
                </label>
              </section>
            )}
          </div>
        )}
    </Modal>
  );
}
