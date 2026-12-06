import { CatalogIdsResponse, Product } from "@/types/catalog";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://api.flystock.com.co/api";

export async function getCatalogProductIds(
  shortId: string
): Promise<CatalogIdsResponse> {
  const res = await fetch(`${API_URL}/public/catalog/c/${shortId}/product-ids`, {
    next: { revalidate: 60 },
  });
  if (!res.ok) throw new Error("Catálogo no encontrado");
  return res.json();
}

// shortId es opcional: si el catálogo es un afiliado de Red de ventas, el
// backend lo usa para ocultar los precios (pone price/price2/price3 en 0).
export async function getProductPreviews(ids: string[], shortId?: string): Promise<Product[]> {
  if (!ids.length) return [];
  const res = await fetch(`${API_URL}/public/catalog/products/previews`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ids, shortId }),
    next: { revalidate: 60 },
  });
  if (!res.ok) throw new Error("Error al cargar productos");
  return res.json();
}

// Client-side fetches (no caching)
export async function getProductPreviewsClient(ids: string[], shortId?: string): Promise<Product[]> {
  if (!ids.length) return [];
  const res = await fetch(`${API_URL}/public/catalog/products/previews`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ids, shortId }),
  });
  if (!res.ok) throw new Error("Error al cargar productos");
  return res.json();
}

export async function getCatalogProductIdsClient(
  shortId: string,
  params?: { search?: string; categoryId?: string }
): Promise<CatalogIdsResponse> {
  const url = new URL(`${API_URL}/public/catalog/c/${shortId}/product-ids`);
  if (params?.search) url.searchParams.set("search", params.search);
  if (params?.categoryId) url.searchParams.set("categoryId", params.categoryId);
  const res = await fetch(url.toString());
  if (!res.ok) throw new Error("Catálogo no encontrado");
  return res.json();
}

// ─── Order endpoints ─────────────────────────────────────────────────────────

export interface CreateOrderPayload {
  catalogId: string;
  customerName?: string;
  customerPhone?: string;
  customerAddress?: string;
  customerNeighborhood?: string;
  customerDepartment?: string;
  customerCity?: string;
  notes?: string;
  totalAmount: number;
  items: {
    productId: string;
    combinationId?: string;
    productName: string;
    productImageUrl: string;
    variantOptions: { variantName: string; optionValue: string }[];
    quantity: number;
    unitPrice: number;
    totalPrice: number;
  }[];
}

export interface OrderResponse {
  id: string;
  orderNumber: string;
  status: string;
  totalAmount: number;
  customerName?: string;
  customerPhone?: string;
  customerAddress?: string;
  customerNeighborhood?: string;
  customerDepartment?: string;
  customerCity?: string;
  notes?: string;
  createdAt: string;
  items: {
    id: string;
    productId: string;
    productName: string;
    productImageUrl?: string;
    variantOptions?: { variantName: string; optionValue: string }[];
    quantity: number;
    unitPrice: number;
    totalPrice: number;
  }[];
  bodega?: { name: string; publicName?: string };
  catalog?: { publicName?: string };
}

export async function createPublicCatalogOrder(data: CreateOrderPayload, idempotencyKey?: string): Promise<OrderResponse> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (idempotencyKey) headers["Idempotency-Key"] = idempotencyKey;

  const res = await fetch(`${API_URL}/public/catalog-orders`, {
    method: "POST",
    headers,
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || "Error al crear la orden");
  }
  return res.json();
}

export async function generateOrderShareLink(
  orderId: string,
  orderNumber: string,
  imageUrl: string
): Promise<{ shareId: string }> {
  const posUrl = process.env.NEXT_PUBLIC_POS_URL || "https://pos.flystock.com.co";
  const res = await fetch(`${API_URL}/share/order/${orderId}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ orderNumber, imageUrl, baseUrl: posUrl }),
  });
  if (!res.ok) throw new Error("Error generando link");
  return res.json();
}



/** Link compartible de un producto dentro del catálogo (el servidor arma título/imagen/redirect). */
export async function generateProductShareLink(shortId: string, productId: string): Promise<string> {
  const res = await fetch(`${API_URL}/share/catalog-product`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ shortId, productId }),
  });
  if (!res.ok) throw new Error("Error generando link");
  const { shareId } = await res.json();
  return `${window.location.origin}/share/${shareId}`; // el rewrite de next.config lo reenvía al backend
}

/**
 * Cuenta una visita única por persona, catálogo y día. El navegador guarda un id aleatorio (sin datos personales)
 * y solo avisa al servidor la primera vez cada día, así recargar la página no suma. Nunca rompe el catálogo.
 */
export function trackCatalogView(shortId: string): void {
  try {
    if (new URLSearchParams(window.location.search).has("preview")) return;
    const today = new Date().toLocaleDateString("en-CA", { timeZone: "America/Bogota" });
    const seenKey = `flystock_view_${shortId}`;
    if (localStorage.getItem(seenKey) === today) return;
    let visitorId = localStorage.getItem("flystock_vid");
    if (!visitorId) { visitorId = crypto.randomUUID(); localStorage.setItem("flystock_vid", visitorId); }
    localStorage.setItem(seenKey, today);
    void fetch(`${API_URL}/public/catalog/c/${shortId}/view`, {
      method: "POST", headers: { "Content-Type": "application/json" }, keepalive: true, body: JSON.stringify({ visitorId }),
    }).catch(() => undefined);
  } catch { /* sin almacenamiento: no se cuenta */ }
}
