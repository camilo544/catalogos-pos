import { authFetch } from "./auth";

export type OrderStatus = "pending" | "confirmed" | "processing" | "shipped" | "delivered" | "canceled";

export const STATUS_ORDER: OrderStatus[] = ["pending", "confirmed", "processing", "shipped", "delivered", "canceled"];
export const STATUS_META: Record<OrderStatus, { label: string; plural: string; cls: string }> = {
  pending: { label: "Pendiente", plural: "Pendientes", cls: "bg-amber-50 text-amber-800 border-amber-200" },
  confirmed: { label: "Confirmado", plural: "Confirmados", cls: "bg-blue-50 text-blue-800 border-blue-200" },
  processing: { label: "En proceso", plural: "En proceso", cls: "bg-violet-50 text-violet-800 border-violet-200" },
  shipped: { label: "Enviado", plural: "Enviados", cls: "bg-indigo-50 text-indigo-800 border-indigo-200" },
  delivered: { label: "Entregado", plural: "Entregados", cls: "bg-green-50 text-green-800 border-green-200" },
  canceled: { label: "Cancelado", plural: "Cancelados", cls: "bg-red-50 text-red-800 border-red-200" },
};

export interface OrderLabel { id: string; name: string; color: string; sortOrder?: number }
export interface OrderItem {
  id: string; productId: string; combinationId?: string | null; productName: string; productImageUrl?: string | null;
  variantOptions?: { variantName: string; optionValue: string }[] | null;
  quantity: number; unitPrice: number; totalPrice: number; originalUnitPrice?: number | null;
}
export interface Order {
  id: string; orderNumber: number; status: OrderStatus; createdAt: string; totalAmount: number;
  customerName?: string | null; customerPhone?: string | null; customerEmail?: string | null; customerAddress?: string | null;
  customerNeighborhood?: string | null; customerCity?: string | null; customerDepartment?: string | null; notes?: string | null;
  trackingNumber?: string | null; labelId?: string | null; label?: OrderLabel | null;
  convertedToSaleId?: string | null;
  catalogId?: string | null; catalog?: { id: string; name: string; publicName?: string | null; isReseller?: boolean } | null;
  items: OrderItem[];
}
export interface OrderPage { data: Order[]; total: number; page: number; limit: number; totalPages: number }
export interface OrderFilters { status?: OrderStatus | ""; search?: string; dateFrom?: string; dateTo?: string; catalogId?: string; labelId?: string; page?: number; limit?: number }

async function check(res: Response, fallback: string) {
  if (res.ok) return res;
  const body = await res.json().catch(() => ({}));
  throw new Error((Array.isArray(body.message) ? body.message.join(", ") : body.message) || fallback);
}
const num = (o: Order): Order => ({
  ...o, totalAmount: Number(o.totalAmount),
  items: (o.items ?? []).map((i) => ({ ...i, unitPrice: Number(i.unitPrice), totalPrice: Number(i.totalPrice), quantity: Number(i.quantity) })),
});
const json = (method: string, body?: unknown): RequestInit => ({ method, body: body === undefined ? undefined : JSON.stringify(body) });

export async function listOrders(f: OrderFilters = {}): Promise<OrderPage> {
  const q = new URLSearchParams({ page: String(f.page ?? 1), limit: String(f.limit ?? 20) });
  for (const k of ["status", "search", "dateFrom", "dateTo", "catalogId", "labelId"] as const) if (f[k]) q.set(k, f[k]!);
  const body = await (await check(await authFetch(`/catalog-orders?${q}`), "No se pudieron cargar las órdenes")).json();
  return { ...body, data: (body.data ?? []).map(num) };
}
export async function getOrder(id: string): Promise<Order> {
  return num(await (await check(await authFetch(`/catalog-orders/${id}`), "No se pudo cargar la orden")).json());
}
export async function setOrderStatus(id: string, status: OrderStatus): Promise<Order> {
  return num(await (await check(await authFetch(`/catalog-orders/${id}/status`, json("PATCH", { status })), "No se pudo cambiar el estado")).json());
}
export type OrderPatch = Partial<{
  trackingNumber: string | null; labelId: string | null; customerName: string; customerPhone: string; customerAddress: string;
  customerNeighborhood: string; customerCity: string; customerDepartment: string; customerEmail: string; notes: string;
}>;
export async function patchOrder(id: string, patch: OrderPatch): Promise<Order> {
  return num(await (await check(await authFetch(`/catalog-orders/${id}`, json("PATCH", patch)), "No se pudo guardar la orden")).json());
}
export async function updateOrderItems(id: string, items: { id: string; quantity: number }[]): Promise<Order> {
  return num(await (await check(await authFetch(`/catalog-orders/${id}/items`, json("PUT", { items })), "No se pudieron guardar los productos")).json());
}

export interface NewOrderInput {
  catalogId?: string; customerName?: string; customerPhone?: string; customerAddress?: string; customerNeighborhood?: string;
  customerCity?: string; customerDepartment?: string; customerEmail?: string; notes?: string;
  items: { productId: string; combinationId?: string; productName: string; productImageUrl?: string; variantOptions?: { variantName: string; optionValue: string }[]; quantity: number; unitPrice: number; totalPrice: number }[];
}
export async function createOrder(input: NewOrderInput): Promise<Order> {
  return num(await (await check(await authFetch("/catalog-orders", json("POST", input)), "No se pudo crear la orden")).json());
}

export async function listLabels(): Promise<OrderLabel[]> {
  const data = await (await check(await authFetch("/order-labels"), "No se pudieron cargar las etiquetas")).json();
  return Array.isArray(data) ? data : [];
}
export const createLabel = async (name: string, color: string): Promise<OrderLabel> => (await check(await authFetch("/order-labels", json("POST", { name, color })), "No se pudo crear la etiqueta")).json();
export const updateLabel = async (id: string, patch: { name?: string; color?: string }): Promise<OrderLabel> => (await check(await authFetch(`/order-labels/${id}`, json("PATCH", patch)), "No se pudo guardar la etiqueta")).json();
export const deleteLabel = async (id: string) => { await check(await authFetch(`/order-labels/${id}`, json("DELETE")), "No se pudo eliminar la etiqueta"); };

/** Teléfono colombiano listo para wa.me (3001234567 → 573001234567). */
export function whatsappDigits(phone?: string | null): string {
  const d = (phone ?? "").replace(/\D/g, "");
  return d.length === 10 && d.startsWith("3") ? `57${d}` : d;
}
export const cop = new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });
export const originOf = (o: Order) => (o.catalog ? o.catalog.publicName && !o.catalog.isReseller ? o.catalog.publicName : o.catalog.name : "Sin catálogo");
