import { authFetch } from "./auth";
import type { Catalog } from "./catalogs";

export async function get<T>(path: string, fallback: string, init?: RequestInit): Promise<T> {
  const res = await authFetch(path, init);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const msg = Array.isArray(body.message) ? body.message.join(", ") : body.message;
    throw new Error(msg || fallback);
  }
  return res.json();
}

export interface Features { hasResellerChannels: boolean; hasPromotions: boolean }
export const getFeatures = () => get<Features>("/my-bodega/features", "No se pudo leer tu plan");

export interface DashboardStats {
  catalogs: { total: number; active: number };
  orders: { total: number; pending: number; confirmed: number; delivered: number; canceled: number };
  revenue: { total: number; last30Days: number };
  products: number;
}
export const getStats = () => get<DashboardStats>("/catalogs/dashboard/stats", "No se pudo cargar el resumen");

export interface DayStat { date: string; orders: number; revenue: number }
export const getOrdersByDay = (days = 14) => get<DayStat[]>(`/catalogs/dashboard/orders-by-day?days=${days}`, "No se pudo cargar los pedidos por día");

export interface TopCatalog { id: string; name: string; orderCount: number; revenue: number }
export const getTopCatalogs = () => get<TopCatalog[]>("/catalogs/dashboard/top-catalogs?limit=5", "No se pudo cargar el ranking");

export interface Channel { id: string; shortId: string; name: string; whatsappNumber: string; isActive: boolean; viewCount?: number }
export interface ChannelGroup { parentId: string; parentName: string; channels: Channel[] }
export const getChannelGroups = () => get<ChannelGroup[]>("/catalogs/sales-network/channels", "No se pudo cargar la red de ventas");

export interface Tier { minQty: number; value: number }
export interface Promotion {
  id: string; name: string; type: "quantity" | "season"; valueType: "fixed" | "percentage";
  value: number | null; tiers: Tier[] | null; scope: "all" | "category" | "product"; scopeIds: string[] | null;
  startDate: string | null; endDate: string | null; isActive: boolean;
}
export type PromotionInput = Partial<Omit<Promotion, "id" | "value" | "tiers" | "startDate" | "endDate" | "scopeIds">> & {
  value?: number; tiers?: Tier[]; startDate?: string; endDate?: string; scopeIds?: string[];
};
const json = (method: string, body?: unknown): RequestInit => ({ method, body: body === undefined ? undefined : JSON.stringify(body) });
export const createPromotion = (d: PromotionInput) => get<Promotion>("/promotions", "No se pudo crear la oferta", json("POST", d));
export const updatePromotion = (id: string, d: PromotionInput) => get<Promotion>(`/promotions/${id}`, "No se pudo guardar la oferta", json("PATCH", d));
export const deletePromotion = (id: string) => get(`/promotions/${id}`, "No se pudo eliminar la oferta", json("DELETE"));

export const getParents = () => get<Catalog[]>("/catalogs/sales-network/parents", "No se pudieron cargar los catálogos de la red");
export const addParent = (catalogId: string) => get(`/catalogs/sales-network/parents/${catalogId}`, "No se pudo agregar el catálogo a la red", json("POST"));
/** Borra el catálogo base y TODOS sus afiliados (el backend lo hace en cascada). */
export const removeParent = (catalogId: string) => get(`/catalogs/sales-network/parents/${catalogId}`, "No se pudo eliminar el catálogo de la red", json("DELETE"));
export const createChannel = (parentId: string, d: { name: string; whatsappNumber: string }) => get<Channel>(`/catalogs/${parentId}/channels`, "No se pudo crear el afiliado", json("POST", d));
export const updateChannel = (id: string, d: { name: string; whatsappNumber: string }) => get<Channel>(`/catalogs/channels/${id}`, "No se pudo guardar el afiliado", json("PATCH", d));
export const deleteChannel = (id: string) => get(`/catalogs/channels/${id}`, "No se pudo eliminar el afiliado", json("DELETE"));
export const listPromotions = () => get<Promotion[]>("/promotions", "No se pudieron cargar las ofertas");

export interface BodegaBrand { logoUrl?: string | null; bannerUrl?: string | null; name?: string; publicName?: string | null; phone?: string | null; description?: string | null }
export const getBrand = () => get<BodegaBrand>("/my-bodega", "No se pudo cargar tu marca");

export type PublicInfo = { publicName: string; phone: string; description: string };
/** Nombre público, WhatsApp general y descripción de la tienda (los que ven los clientes en el catálogo). */
export const savePublicInfo = (d: PublicInfo) => get("/my-bodega/public-info", "No se pudo guardar la información", { method: "PATCH", body: JSON.stringify(d) });

/** Sube logo o banner (el backend lo comprime) y guarda la URL en la bodega. */
export async function saveBrandImage(kind: "logo" | "banner", file: File): Promise<string> {
  if (file.size > 3 * 1024 * 1024) throw new Error("La imagen pesa más de 3MB");
  const form = new FormData();
  form.append("file", file);
  const { publicUrl } = await get<{ publicUrl: string }>(`/my-bodega/${kind}/upload`, "No se pudo subir la imagen", { method: "POST", body: form });
  await get(`/my-bodega/${kind}`, "No se pudo guardar la imagen", {
    method: "PATCH",
    body: JSON.stringify(kind === "logo" ? { logoUrl: publicUrl } : { bannerUrl: publicUrl }),
  });
  return publicUrl;
}

// ── Carga masiva de afiliados (Excel) ───────────────────────────────────────
export interface BulkRow { name: string; whatsappNumber: string; row: number }
export interface BulkValidation { valid: boolean; errors: { row: number; column: string; error: string }[]; validChannels: BulkRow[] }

export async function downloadChannelsTemplate(parentId: string) {
  const res = await authFetch(`/catalogs/${parentId}/channels/template`);
  if (!res.ok) throw new Error("No se pudo descargar la plantilla");
  const url = URL.createObjectURL(await res.blob());
  const a = document.createElement("a");
  a.href = url; a.download = "plantilla_afiliados.xlsx"; a.click();
  URL.revokeObjectURL(url);
}
export const validateChannelsExcel = (parentId: string, file: File) => {
  const form = new FormData();
  form.append("file", file);
  return get<BulkValidation>(`/catalogs/${parentId}/channels/bulk-validate`, "No se pudo validar el archivo", { method: "POST", body: form });
};
export const importChannels = (parentId: string, validChannels: BulkRow[]) =>
  get<{ created: number; failed: { row: number; name: string; error: string }[] }>(`/catalogs/${parentId}/channels/bulk-import`, "No se pudo importar", json("POST", { validChannels }));
