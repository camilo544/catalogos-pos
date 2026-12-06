import { cop } from "./orders";
import type { Promotion } from "./panel";

export type OfferStatus = "active" | "scheduled" | "expired" | "paused";
export const OFFER_STATUS: Record<OfferStatus, { label: string; cls: string }> = {
  active: { label: "Activa", cls: "bg-green-50 text-green-800 border-green-200" },
  scheduled: { label: "Programada", cls: "bg-blue-50 text-blue-800 border-blue-200" },
  expired: { label: "Vencida", cls: "bg-gray-100 text-gray-700 border-gray-200" },
  paused: { label: "Pausada", cls: "bg-amber-50 text-amber-800 border-amber-200" },
};

const day = (d: string | null) => (d ? d.slice(0, 10) : null);
/** Fecha de hoy en Colombia (YYYY-MM-DD), para comparar con las fechas de la oferta. */
const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "America/Bogota" });

export function offerStatus(p: Promotion): OfferStatus {
  if (!p.isActive) return "paused";
  const t = today(), s = day(p.startDate), e = day(p.endDate);
  if (s && s > t) return "scheduled";
  if (e && e < t) return "expired";
  return "active";
}

const fmtDay = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString("es-CO", { day: "numeric", month: "short", year: "numeric" });
export function offerDates(p: Pick<Promotion, "startDate" | "endDate">): string {
  const s = day(p.startDate), e = day(p.endDate);
  if (s && e) return `Del ${fmtDay(s)} al ${fmtDay(e)}`;
  if (s) return `Desde el ${fmtDay(s)}, sin fecha de fin`;
  if (e) return `Hasta el ${fmtDay(e)}`;
  return "Sin fecha de vencimiento";
}

export const amount = (valueType: Promotion["valueType"], v: number) => (valueType === "percentage" ? `${v}%` : cop.format(v));

/** Frase que resume el descuento, en lenguaje de tienda. */
export function offerHeadline(p: Pick<Promotion, "type" | "valueType" | "value" | "tiers">): string {
  if (p.type === "season") return `${amount(p.valueType, Number(p.value ?? 0))} de descuento`;
  const tiers = [...(p.tiers ?? [])].sort((a, b) => a.minQty - b.minQty);
  return tiers.map((t) => `Desde ${t.minQty} unidades: ${amount(p.valueType, Number(t.value))} de descuento`).join(" · ") || "Sin niveles";
}

/**
 * Descuento de una compra de `qty` unidades a `price` c/u, con las mismas reglas del servidor:
 * temporada = valor fijo; por cantidad = el nivel más alto alcanzado. Porcentaje sobre el subtotal elegible o valor
 * fijo sobre el total (no por unidad), y nunca más que el subtotal.
 */
export function simulate(p: Pick<Promotion, "type" | "valueType" | "value" | "tiers">, price: number, qty: number) {
  const subtotal = price * qty;
  let raw = 0;
  if (p.type === "season") raw = Number(p.value ?? 0);
  else raw = [...(p.tiers ?? [])].filter((t) => qty >= t.minQty).sort((a, b) => b.minQty - a.minQty)[0]?.value ?? 0;
  const discount = Math.max(0, Math.min(p.valueType === "percentage" ? subtotal * (Number(raw) / 100) : Number(raw), subtotal));
  return { subtotal, discount, total: subtotal - discount };
}
