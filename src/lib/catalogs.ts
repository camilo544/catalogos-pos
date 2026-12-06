import { authFetch } from "./auth";

export type CatalogType = "all" | "category" | "custom";

export interface Catalog {
  id: string;
  shortId: string;
  name: string;
  publicName?: string | null;
  description?: string | null;
  bannerUrl?: string | null;
  whatsappNumber?: string | null;
  type: CatalogType;
  isActive: boolean;
  /** Visitantes únicos por día; no viene hasta que el backend con el contador esté desplegado. */
  viewCount?: number;
}

export type CatalogPatch = Partial<{ name: string; publicName: string; description: string; whatsappNumber: string; isActive: boolean }>;

export interface ProductOption {
  id: string;
  name: string;
}

export interface NewCatalogInput {
  name: string;
  type: CatalogType;
  categoryIds: string[];
  productIds: string[];
  whatsappNumber: string;
}

async function check(res: Response, fallback: string) {
  if (res.ok) return res;
  const body = await res.json().catch(() => ({}));
  const msg = Array.isArray(body.message) ? body.message.join(", ") : body.message;
  throw new Error(msg || fallback);
}

export async function listCatalogs(): Promise<Catalog[]> {
  const res = await check(await authFetch("/catalogs"), "No se pudieron cargar los catálogos");
  return res.json();
}

// shortcut: máx. 50 resultados sin paginar; la búsqueda cubre el resto. Paginar si hace falta.
export async function searchProducts(search: string): Promise<ProductOption[]> {
  const q = new URLSearchParams({ limit: "50", ...(search.trim() && { search: search.trim() }) });
  const res = await check(await authFetch(`/products?${q}`), "No se pudieron cargar los productos");
  return (await res.json()).data ?? [];
}

export async function createCatalog(input: NewCatalogInput): Promise<Catalog> {
  const res = await check(
    await authFetch("/catalogs", {
      method: "POST",
      body: JSON.stringify({
        name: input.name.trim(),
        type: input.type,
        requiresCheckout: true,
        whatsappNumber: input.whatsappNumber || undefined,
        categoryIds: input.type === "category" ? input.categoryIds : undefined,
        productIds: input.type === "custom" ? input.productIds : undefined,
      }),
    }),
    "No se pudo crear el catálogo",
  );
  return res.json();
}

export async function updateCatalog(id: string, patch: CatalogPatch): Promise<Catalog> {
  const res = await check(await authFetch(`/catalogs/${id}`, { method: "PUT", body: JSON.stringify(patch) }), "No se pudo guardar el catálogo");
  return res.json();
}

/** Eliminación definitiva en el backend (borra también sus enlaces y selección de productos). */
export async function deleteCatalog(id: string) {
  await check(await authFetch(`/catalogs/${id}`, { method: "DELETE" }), "No se pudo eliminar el catálogo");
}

/** Sube el banner (el backend lo comprime) y lo guarda en el catálogo. Devuelve la URL nueva. */
export async function uploadCatalogBanner(id: string, file: File): Promise<string> {
  const form = new FormData();
  form.append("file", file);
  const { publicUrl } = await (await check(await authFetch(`/catalogs/${id}/banner/upload`, { method: "POST", body: form }), "No se pudo subir el banner")).json();
  await check(await authFetch(`/catalogs/${id}/banner`, { method: "PATCH", body: JSON.stringify({ bannerUrl: publicUrl }) }), "No se pudo guardar el banner");
  return publicUrl;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://api.flystock.com.co/api";
const SHARE_CACHE = "flystock_share_ids";

/** Enlace compartible del catálogo (`<este dominio>/share/<id>`). El backend reutiliza el mismo id; se guarda en la sesión para no repetir la llamada. */
export async function getCatalogShareUrl(catalogId: string): Promise<string> {
  let cache: Record<string, string> = {};
  try { cache = JSON.parse(sessionStorage.getItem(SHARE_CACHE) ?? "{}"); } catch { /* sin caché */ }
  let id = cache[catalogId];
  if (!id) {
    const res = await check(await fetch(`${API_URL}/share/catalog/${catalogId}`, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ baseUrl: window.location.origin }),
    }), "No se pudo generar el enlace");
    id = (await res.json()).shareId as string;
    try { sessionStorage.setItem(SHARE_CACHE, JSON.stringify({ ...cache, [catalogId]: id })); } catch { /* sin caché */ }
  }
  return `${window.location.origin}/share/${id}`;
}
